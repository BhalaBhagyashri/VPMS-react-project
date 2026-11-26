import '../config/env.js';
import bcrypt from 'bcryptjs';
import 'dotenv/config';
import { pool } from '../config/db.js';

const pw = process.env.SEED_PASSWORD || 'Vpms@12345';
const hash = await bcrypt.hash(pw, 12);

// Matches ROLES.sampleUser in the frontend's mockData.js
const users = [
  ['commercialAdmin', 'R. Kulkarni', 'r.kulkarni@mazagondock.in', 'SB-Commercial'],
  ['commercialExecutive', 'S. Iyer', 's.iyer@mazagondock.in', 'SB-Project Management'],
  ['deptAdmin', 'A. Desai', 'a.desai@mazagondock.in', 'Ship Building'],
  ['deptExecutive', 'P. Nair', 'p.nair@mazagondock.in', 'Ship Building'],
  ['safetyAdmin', 'M. Rao', 'm.rao@mazagondock.in', 'Safety'],
  ['safetyExecutive', 'K. Bhosale', 'k.bhosale@mazagondock.in', 'Safety'],
  ['hrAdmin', 'S. Menon', 's.menon@mazagondock.in', 'HR-Contract Cell'],
  ['hrExecutive', 'T. Pillai', 't.pillai@mazagondock.in', 'HR-Contract Cell'],
  ['security', 'Insp. D. Chavan', 'd.chavan@mazagondock.in', 'Security'],
];

const client = await pool.connect();
try {
  await client.query('BEGIN');

  for (const [role, name, email, dept] of users) {
    await client.query(
      `INSERT INTO users (role_key, name, email, department, password_hash, valid_till)
       VALUES ($1,$2,$3,$4,$5,'2027-12-31') ON CONFLICT (email) DO NOTHING`,
      [role, name, email, dept, hash]
    );
  }

  // Demo contractor + login
  const c = await client.query(
    `INSERT INTO contractors (firm_name, email) VALUES ('Vishwakarma Engg. Services','vishwakarma@example.com')
     ON CONFLICT (email) DO UPDATE SET firm_name = EXCLUDED.firm_name RETURNING id`
  );
  await client.query(
    `INSERT INTO users (role_key, name, email, password_hash, contractor_id, valid_till)
     VALUES ('contractor','Vishwakarma Engg. Services','vishwakarma@example.com',$1,$2,'2027-12-31')
     ON CONFLICT (email) DO NOTHING`,
    [hash, c.rows[0].id]
  );

  // Safety compliance masters (from the contractor "compliance" dropdown)
  const heads = [
    'Minimum Wages Declaration', 'Workmen Compensation (WC) Policy', 'Labour License (>20 Manpower)',
    'Provident Fund Exemption (Form-11)', 'CLRA Form XXVI - Muster Roll', 'CLRA Form XXVII - Register of Wages',
    'EPF Act - Monthly PF Challan & ECR',
  ];
  for (const h of heads) {
    await client.query('INSERT INTO compliance_masters (head_name) VALUES ($1) ON CONFLICT DO NOTHING', [h]);
  }

  await client.query('COMMIT');
  console.log(`Seeded ${users.length + 1} users. Default password for all: ${pw}`);
} catch (e) {
  await client.query('ROLLBACK');
  console.error('Seed failed:', e.message);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
