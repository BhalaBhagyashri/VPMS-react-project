// End-to-end smoke test:  npm start (in one terminal)  then  node scripts/smoke-test.mjs
// Requires NODE_ENV != production (uses the devOtp returned by /auth/login).
const BASE = process.env.API || 'http://localhost:5000/api';
const PW = process.env.SEED_PASSWORD || 'Vpms@12345';
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? '  PASS' : '  FAIL'}  ${m}`); };

async function call(path, { token, method = 'GET', json, form, headers = {} } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(json && { 'Content-Type': 'application/json' }), ...headers },
    body: json ? JSON.stringify(json) : form,
  });
  return { status: res.status, data: await res.json().catch(() => ({})) };
}
async function login(roleKey, username) {
  const a = await call('/auth/login', { method: 'POST', json: { roleKey, username, password: PW } });
  if (a.status !== 200) throw new Error(`login ${roleKey}: ${a.data.message}`);
  const b = await call('/auth/verify-otp', { method: 'POST', json: { otpToken: a.data.otpToken, otp: a.data.devOtp } });
  return b.data.token;
}

console.log('Auth');
const bad = await call('/auth/login', { method: 'POST', json: { roleKey: 'contractor', username: 'x@y.z', password: 'nope' } });
ok(bad.status === 401, 'wrong credentials rejected (401)');
const noTok = await call('/workers');
ok(noTok.status === 401, 'protected route without token rejected (401)');
const T = {};
for (const [r, u] of [['contractor', 'vishwakarma@example.com'], ['commercialAdmin', 'R. Kulkarni'], ['commercialExecutive', 'S. Iyer'],
  ['deptExecutive', 'P. Nair'], ['safetyExecutive', 'K. Bhosale'], ['hrExecutive', 'T. Pillai'], ['security', 'Insp. D. Chavan'], ['hrAdmin', 'S. Menon']])
  T[r] = await login(r, u);
ok(Object.keys(T).length === 8, 'OTP login works for 8 roles');

console.log('Purchase order');
const fd = new FormData();
Object.entries({ poNo: 'PO-T-' + Date.now(), department: 'OTS', contractor: 'Test Firm', email: `t${Date.now()}@firm.com`, start: '2026-07-01', end: '2027-06-30', qty: 10, validity: '2027-06-30' }).forEach(([k, v]) => fd.append(k, v));
fd.append('document', new Blob(['%PDF-1.4 test'], { type: 'application/pdf' }), 'po.pdf');
const po = await call('/purchase-orders', { token: T.commercialExecutive, method: 'POST', form: fd });
ok(po.status === 201 && po.data.status === 'Pending Approval', 'executive creates PO (with PDF)');
const poForbid = await call('/purchase-orders', { token: T.contractor });
ok(poForbid.status === 403, 'contractor cannot read POs (403)');
const ap = await call(`/purchase-orders/${po.data.id}/approve`, { token: T.commercialAdmin, method: 'POST' });
ok(ap.status === 200 && ap.data.status === 'Approved' && ap.data.mail === 'Credentials Sent', 'admin approves PO -> contractor login created + mail sent');

console.log('Executive logins');
const ex = await call('/exec-logins/hr', { token: T.hrAdmin, method: 'POST', json: { name: 'Test Exec', email: `e${Date.now()}@mazagondock.in`, dept: 'HR-Contract Cell', validTill: '2027-12-31' } });
ok(ex.status === 201, 'HR admin creates executive login');
const exBad = await call('/exec-logins/hr', { token: T.commercialAdmin, method: 'GET' });
ok(exBad.status === 403, 'commercial admin cannot manage HR logins (403)');
const tog = await call(`/exec-logins/hr/${ex.data.id}/toggle-status`, { token: T.hrAdmin, method: 'PATCH' });
ok(tog.data.status === 'Blocked', 'block executive login');

console.log('Worker onboarding');
const wf = new FormData();
Object.entries({ name: 'Test Worker', aadhaar: '123412341234', mobile: '9876543210', designation: 'Welder', dob: '1995-05-05', panNo: 'ABCDE1234F', sex: 'Male',
  actualWage: '650', sameAsLocal: 'true', localCity: 'Mumbai', isEsicCovered: 'true', po: 'PO/MDL/2025/411 | Hull Fabrication Work Phase 2' }).forEach(([k, v]) => wf.append(k, v));
wf.append('photo', new Blob(['jpgdata'], { type: 'image/jpeg' }), 'p.jpg');
const w = await call('/workers', { token: T.contractor, method: 'POST', form: wf });
ok(w.status === 201 && /^W-\d+$/.test(w.data.id), `worker created (${w.data.id})`);
const wd = await call(`/workers/${w.data.id}`, { token: T.contractor });
ok(wd.data.aadhaar === 'XXXX-XXXX-1234' && !('aadhaar_enc' in wd.data), 'Aadhaar masked in API, ciphertext not exposed');
ok(wd.data.permanent_city === 'Mumbai' && wd.data.age_years >= 30, 'same-as-local address copied; age computed');
const badW = new FormData(); badW.append('name', 'x'); badW.append('aadhaar', '123'); badW.append('mobile', '1'); badW.append('designation', 'y');
ok((await call('/workers', { token: T.contractor, method: 'POST', form: badW })).status === 400, 'invalid Aadhaar rejected (400)');

console.log('Pass workflow');
const app = await call('/pass-applications', { token: T.contractor, method: 'POST', json: { workerId: w.data.id, passType: 'Permanent', po: 'PO/MDL/2025/411 | x' } });
ok(app.status === 201 && app.data.stage === 0, `application ${app.data.id} submitted`);
ok((await call('/pass-applications', { token: T.contractor, method: 'POST', json: { workerId: w.data.id, passType: 'Permanent' } })).status === 409, 'duplicate in-progress application blocked (409)');
const early = await call(`/pass-applications/${app.data.id}/decision`, { token: T.deptExecutive, method: 'POST', json: { decision: 'proceed', remarks: 'ok' } });
ok(early.status === 409, 'cannot act before fee payment (409)');
ok((await call(`/pass-applications/${app.data.id}/payment`, { token: T.contractor, method: 'POST', json: { method: 'UPI', reference: 'TXN123' } })).status === 200, 'payment recorded');
const skip = await call(`/pass-applications/${app.data.id}/decision`, { token: T.hrExecutive, method: 'POST', json: { decision: 'proceed', remarks: 'skip' } });
ok(skip.status === 409, 'HR cannot skip ahead of Dept/Safety (409)');
const wrongRole = await call(`/pass-applications/${app.data.id}/decision`, { token: T.contractor, method: 'POST', json: { decision: 'proceed' } });
ok(wrongRole.status === 403, 'contractor cannot approve own application (403)');
for (const [role, expect] of [['deptExecutive', 1], ['safetyExecutive', 2], ['hrExecutive', 3]]) {
  const r = await call(`/pass-applications/${app.data.id}/decision`, { token: T[role], method: 'POST', json: { decision: 'proceed', remarks: 'Cleared' } });
  ok(r.status === 200 && r.data.stage === expect, `${role} recommends -> stage ${expect}`);
}
const fin = await call(`/pass-applications/${app.data.id}/decision`, { token: T.security, method: 'POST', json: { decision: 'proceed', remarks: 'Approved' } });
ok(fin.status === 200 && fin.data.stage === 5 && /^PASS-WK-/.test(fin.data.passNo), `security approves -> e-Pass issued (${fin.data.passNo})`);
const hist = await call(`/pass-applications/${app.data.id}/history`, { token: T.contractor });
ok(hist.data.length === 6, 'full audit trail recorded (6 history rows)');

// reject path needs remarks
const w2f = new FormData(); Object.entries({ name: 'Rej Worker', aadhaar: '999988887777', mobile: '9123456780', designation: 'Fitter' }).forEach(([k, v]) => w2f.append(k, v));
const w2 = await call('/workers', { token: T.contractor, method: 'POST', form: w2f });
const a2 = await call('/pass-applications', { token: T.contractor, method: 'POST', json: { workerId: w2.data.id, passType: 'Temporary' } });
await call(`/pass-applications/${a2.data.id}/payment`, { token: T.contractor, method: 'POST', json: { method: 'CARD', reference: 'T2' } });
ok((await call(`/pass-applications/${a2.data.id}/decision`, { token: T.deptExecutive, method: 'POST', json: { decision: 'reject' } })).status === 400, 'reject without remarks refused (400)');
const rej = await call(`/pass-applications/${a2.data.id}/decision`, { token: T.deptExecutive, method: 'POST', json: { decision: 'reject', remarks: 'Hold - docs missing' } });
ok(rej.data.stage === -1, 'reject -> stage -1');

console.log('Gate / attendance');
const ARS = { 'x-ars-key': process.env.ARS_API_KEY || 'change_me_ars_key' };
ok((await call('/attendance/punch', { method: 'POST', json: { passNo: fin.data.passNo, gate: 'Gate 3', event: 'IN' } })).status === 401, 'punch without ARS key rejected (401)');
const pin = await call('/attendance/punch', { method: 'POST', headers: ARS, json: { passNo: fin.data.passNo, gate: 'Gate 3 - Turnstile B', event: 'IN', mode: 'Facial Recognition', zone: 'Dry Dock 2' } });
ok(pin.status === 200 && pin.data.allowed, 'valid pass allowed IN');
const den = await call('/attendance/punch', { method: 'POST', headers: ARS, json: { passNo: 'PASS-WK-99999', gate: 'Gate 1', event: 'IN' } });
ok(den.status === 403 && !den.data.allowed, 'unknown card DENIED + flagged');
const musterIn = await call('/attendance/muster', { token: T.security });
ok(musterIn.data.count >= 1, 'muster roll shows worker inside');
await call('/attendance/punch', { method: 'POST', headers: ARS, json: { passNo: fin.data.passNo, gate: 'Gate 3', event: 'OUT' } });
const att = await call(`/attendance?workerId=${w.data.id}`, { token: T.contractor });
ok(att.data.length === 1 && att.data[0].timeOut !== '—', 'attendance has IN and OUT');
const al = await call('/security/access-log?flagged=true', { token: T.security });
ok(al.data.some((r) => r.event === 'DENIED' && r.flag), 'denied attempt visible in access log');
await call(`/passes/${fin.data.passNo}/revoke`, { token: T.security, method: 'PATCH' });
const after = await call('/attendance/punch', { method: 'POST', headers: ARS, json: { passNo: fin.data.passNo, gate: 'Gate 3', event: 'IN' } });
ok(after.status === 403, 'revoked pass is denied at the gate');

console.log('Safety / compliance / notifications / dashboard');
const tf = new FormData(); Object.entries({ workerId: w.data.id, course: 'Safety Induction', date: '2026-07-18', validity: '2027-07-17' }).forEach(([k, v]) => tf.append(k, v));
const tr = await call('/safety/training', { token: T.safetyExecutive, method: 'POST', form: tf });
ok(tr.status === 201 && /^TR-/.test(tr.data.id), 'training record added');
const cf = new FormData(); cf.append('head', 'Workmen Compensation (WC) Policy'); cf.append('period', 'May 2026'); cf.append('file', new Blob(['%PDF'], { type: 'application/pdf' }), 'wc.pdf');
const cs = await call('/contractor/compliance', { token: T.contractor, method: 'POST', form: cf });
ok(cs.status === 201, 'contractor uploads compliance doc');
const df = new FormData(); df.append('type', 'PAN_GST'); df.append('file', new Blob(['%PDF'], { type: 'application/pdf' }), 'a.pdf');
const d1 = await call('/contractor/documents', { token: T.contractor, method: 'POST', form: df });
const df2 = new FormData(); df2.append('type', 'PAN_GST'); df2.append('file', new Blob(['%PDF2'], { type: 'application/pdf' }), 'b.pdf');
const d2 = await call('/contractor/documents', { token: T.contractor, method: 'POST', form: df2 });
ok(d1.data.version === 'v1' && d2.data.version === 'v2', 'firm document versioning (v1 -> v2)');
const nt = await call('/notifications', { token: T.hrExecutive, method: 'POST', json: { contractorId: 'all', subject: 'Test', body: 'Hello', channel: 'Email' } });
ok(nt.status === 201 && nt.data.length >= 1, 'HR sends custom notification');
const file = await fetch(BASE + `/files/${(await call(`/workers/${w.data.id}`, { token: T.contractor })).data.documents[0].url.split('/').pop()}`, { headers: { Authorization: `Bearer ${T.contractor}` } });
ok(file.status === 200, 'owner can download own uploaded file');
const dash = await call('/dashboard/summary', { token: T.hrExecutive });
ok(dash.status === 200 && dash.data.byStage !== undefined, 'dashboard summary');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
