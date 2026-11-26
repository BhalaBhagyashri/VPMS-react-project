import { Router } from 'express';
import { query, tx } from '../config/db.js';
import { asyncHandler, HttpError, requireFields, emptyToNull, toBool, toInt, toNum } from '../utils/http.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { encrypt } from '../utils/crypto.js';
import { audit } from '../utils/audit.js';

const router = Router();
router.use(authenticate);

// [frontend field, db column, type]
const FIELDS = [
  ['name', 'name', 's'], ['fatherName', 'father_name', 's'], ['motherName', 'mother_name', 's'],
  ['sex', 'sex', 's'], ['maritalStatus', 'marital_status', 's'], ['husbandName', 'husband_name', 's'],
  ['dob', 'dob', 'd'], ['panNo', 'pan_no', 's'], ['mobile', 'mobile', 's'], ['domicileState', 'domicile_state', 's'],
  ['designation', 'designation', 's'], ['category', 'category', 's'], ['actualWage', 'actual_wage', 'n'],
  ['eduQualification', 'edu_qualification', 's'], ['eduDetails', 'edu_details', 's'], ['po', 'po_ref', 's'],
  ['localFlatNo', 'local_flat_no', 's'], ['localArea', 'local_area', 's'], ['localCity', 'local_city', 's'],
  ['localDistrict', 'local_district', 's'], ['localState', 'local_state', 's'], ['localPin', 'local_pin', 's'],
  ['sameAsLocal', 'same_as_local', 'b'],
  ['permanentFlatNo', 'permanent_flat_no', 's'], ['permanentArea', 'permanent_area', 's'], ['permanentCity', 'permanent_city', 's'],
  ['permanentDistrict', 'permanent_district', 's'], ['permanentState', 'permanent_state', 's'], ['permanentPin', 'permanent_pin', 's'],
  ['bloodGroup', 'blood_group', 's'], ['height', 'height', 'n'], ['weight', 'weight', 'n'],
  ['medicalExamDate', 'medical_exam_date', 'd'], ['isEsicCovered', 'is_esic_covered', 'b'],
  ['esicNo', 'esic_no', 's'], ['uhid', 'uhid', 's'], ['employerCode', 'employer_code', 's'],
  ['wcPolicyNumber', 'wc_policy_number', 's'], ['policyIssuer', 'policy_issuer', 's'], ['employeesCovered', 'employees_covered', 'i'],
  ['pccStatus', 'pcc_status', 's'], ['policeStation', 'police_station', 's'], ['pccApplicationDate', 'pcc_application_date', 'd'],
  ['previousCompany', 'previous_company', 's'], ['previousPost', 'previous_post', 's'], ['previousNature', 'previous_nature', 's'],
  ['previousFrom', 'previous_from', 'd'], ['previousTo', 'previous_to', 'd'],
  ['localOwnerContact', 'local_owner_contact', 's'], ['nativeNokContact', 'native_nok_contact', 's'], ['mumbaiContactPerson', 'mumbai_contact_person', 's'],
];
const DOC_KINDS = ['photo', 'localAddressProof', 'ageProof', 'esicPolicyCopy', 'pccReceipt', 'medicalCertificate'];

const conv = { s: emptyToNull, d: emptyToNull, n: toNum, i: toInt, b: toBool };
const calcAge = (dob) => {
  if (!dob) return null;
  const d = new Date(dob), t = new Date();
  let a = t.getFullYear() - d.getFullYear();
  if (t.getMonth() < d.getMonth() || (t.getMonth() === d.getMonth() && t.getDate() < d.getDate())) a--;
  return a;
};

const shape = (r) => ({
  dbId: r.id, id: r.worker_code, name: r.name, firm: r.firm_name, designation: r.designation, po: r.po_ref,
  passType: r.latest_pass_type ?? null, status: r.status, category: r.category, mobile: r.mobile,
  aadhaar: r.aadhaar_last4 ? `XXXX-XXXX-${r.aadhaar_last4}` : null, createdAt: r.created_at,
});

const listSql = `
  SELECT w.*, c.firm_name,
    (SELECT pass_type FROM pass_applications a WHERE a.worker_id = w.id ORDER BY a.id DESC LIMIT 1) AS latest_pass_type
  FROM workers w JOIN contractors c ON c.id = w.contractor_id`;

router.get('/', asyncHandler(async (req, res) => {
  const scoped = req.user.roleKey === 'contractor';
  const { rows } = await query(`${listSql} ${scoped ? 'WHERE w.contractor_id = $1' : ''} ORDER BY w.created_at DESC`, scoped ? [req.user.contractorId] : []);
  res.json(rows.map(shape));
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const { rows } = await query(`${listSql} WHERE w.worker_code = $1`, [req.params.id]);
  const w = rows[0];
  if (!w || (req.user.roleKey === 'contractor' && w.contractor_id !== req.user.contractorId)) throw new HttpError(404, 'Worker not found');
  const docs = (await query('SELECT doc_kind, file_name, file_path FROM worker_documents WHERE worker_id = $1', [w.id])).rows;
  const { aadhaar_enc, ...safe } = w; // never return ciphertext
  res.json({ ...safe, aadhaar: shape(w).aadhaar, documents: docs.map((d) => ({ kind: d.doc_kind, name: d.file_name, url: `/api/files/${d.file_path}` })) });
}));

// multipart/form-data: text fields named as in the frontend's workerForm + file fields (photo, localAddressProof, ...)
router.post('/', authorize('contractor'), upload.fields(DOC_KINDS.map((n) => ({ name: n, maxCount: 1 }))), asyncHandler(async (req, res) => {
  const b = req.body;
  requireFields(b, ['name', 'aadhaar', 'mobile', 'designation']);
  const aadhaar = String(b.aadhaar).replace(/\D/g, '');
  if (aadhaar.length !== 12) throw new HttpError(400, 'Aadhaar number must be 12 digits');
  if (!/^\d{10}$/.test(String(b.mobile))) throw new HttpError(400, 'Mobile number must be 10 digits');
  if (b.panNo && !/^[A-Z]{5}[0-9]{4}[A-Z]$/i.test(b.panNo)) throw new HttpError(400, 'Invalid PAN format');
  const age = calcAge(b.dob);
  if (age !== null && (age < 18 || age > 65)) throw new HttpError(400, 'Worker age must be between 18 and 65');

  const cols = ['contractor_id', 'aadhaar_enc', 'aadhaar_last4', 'age_years'];
  const params = [req.user.contractorId, encrypt(aadhaar), aadhaar.slice(-4), age];
  for (const [f, col, t] of FIELDS) {
    cols.push(col);
    params.push(conv[t](b[f]));
  }
  // same-as-local convenience: copy local address to permanent if flagged
  const sameIdx = FIELDS.findIndex(([f]) => f === 'sameAsLocal') + 4;
  if (params[sameIdx]) {
    for (const part of ['FlatNo', 'Area', 'City', 'District', 'State', 'Pin']) {
      const li = FIELDS.findIndex(([f]) => f === `local${part}`) + 4;
      const pi = FIELDS.findIndex(([f]) => f === `permanent${part}`) + 4;
      params[pi] = params[li];
    }
  }

  const worker = await tx(async (c) => {
    const ins = await c.query(
      `INSERT INTO workers (${cols.join(',')}) VALUES (${cols.map((_, i) => `$${i + 1}`).join(',')}) RETURNING *`, params);
    const w = ins.rows[0];
    for (const kind of DOC_KINDS) {
      const f = req.files?.[kind]?.[0];
      if (f) await c.query('INSERT INTO worker_documents (worker_id, doc_kind, file_name, file_path) VALUES ($1,$2,$3,$4)', [w.id, kind, f.originalname, f.filename]);
    }
    return w;
  });
  audit(req, 'CREATE_WORKER', 'worker', worker.worker_code);
  res.status(201).json({ id: worker.worker_code, dbId: worker.id, name: worker.name, status: worker.status });
}));

export default router;
