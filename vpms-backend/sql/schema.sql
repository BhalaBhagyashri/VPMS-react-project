-- =====================================================================
-- VPMS schema for PostgreSQL (run in pgAdmin 4 > Query Tool, or via
-- `npm run db:migrate`). Safe to re-run: uses IF NOT EXISTS.
-- Pass workflow stage: -1 Rejected | 0 Submitted | 1 Dept Recommended |
-- 2 Safety Recommended | 3 HR Recommended | 4 Security Approved | 5 e-Pass Issued
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------- Users (all 10 roles) ----------
CREATE TABLE IF NOT EXISTS contractors (
  id            SERIAL PRIMARY KEY,
  firm_name     TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  mobile        TEXT,
  status        TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active','Blocked')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS users (
  id                 SERIAL PRIMARY KEY,
  role_key           TEXT NOT NULL CHECK (role_key IN (
                       'commercialAdmin','commercialExecutive','contractor',
                       'deptAdmin','deptExecutive','safetyAdmin','safetyExecutive',
                       'hrAdmin','hrExecutive','security')),
  name               TEXT NOT NULL,
  email              TEXT NOT NULL UNIQUE,
  mobile             TEXT,
  department         TEXT,
  password_hash      TEXT NOT NULL,
  must_change_pw     BOOLEAN NOT NULL DEFAULT FALSE,
  valid_till         DATE,
  status             TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active','Blocked')),
  contractor_id      INT REFERENCES contractors(id),
  created_by         INT REFERENCES users(id),
  failed_attempts    INT NOT NULL DEFAULT 0,
  locked_until       TIMESTAMPTZ,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role_key);

CREATE TABLE IF NOT EXISTS otp_challenges (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  otp_hash    TEXT NOT NULL,
  attempts    INT NOT NULL DEFAULT 0,
  consumed    BOOLEAN NOT NULL DEFAULT FALSE,
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- Purchase orders ----------
CREATE TABLE IF NOT EXISTS purchase_orders (
  id              SERIAL PRIMARY KEY,
  po_no           TEXT NOT NULL UNIQUE,
  department      TEXT NOT NULL,
  contractor_id   INT REFERENCES contractors(id),
  contractor_name TEXT NOT NULL,
  email           TEXT NOT NULL,
  start_date      DATE,
  end_date        DATE,
  qty             INT,
  validity        DATE,
  document_path   TEXT,
  status          TEXT NOT NULL DEFAULT 'Pending Approval'
                  CHECK (status IN ('Pending Approval','Approved','Blocked')),
  mail_status     TEXT NOT NULL DEFAULT 'Pending',
  created_by      INT REFERENCES users(id),
  approved_by     INT REFERENCES users(id),
  approved_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- Contractor firm documents (versioned) ----------
CREATE TABLE IF NOT EXISTS contractor_documents (
  id             SERIAL PRIMARY KEY,
  contractor_id  INT NOT NULL REFERENCES contractors(id),
  doc_type       TEXT NOT NULL,
  version        INT NOT NULL DEFAULT 1,
  file_name      TEXT NOT NULL,
  file_path      TEXT NOT NULL,
  uploaded_by    INT REFERENCES users(id),
  uploaded_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (contractor_id, doc_type, version)
);

-- ---------- Statutory compliance ----------
CREATE TABLE IF NOT EXISTS compliance_masters (
  id          SERIAL PRIMARY KEY,
  head_name   TEXT NOT NULL UNIQUE,
  frequency   TEXT NOT NULL DEFAULT 'Monthly',
  active      BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS compliance_submissions (
  id             SERIAL PRIMARY KEY,
  contractor_id  INT NOT NULL REFERENCES contractors(id),
  head_name      TEXT NOT NULL,
  po_no          TEXT,
  period         TEXT,
  valid_till     DATE,
  file_name      TEXT NOT NULL,
  file_path      TEXT NOT NULL,
  status         TEXT NOT NULL DEFAULT 'Under Review'
                 CHECK (status IN ('Under Review','Verified','Rejected','Expiring Soon')),
  reviewed_by    INT REFERENCES users(id),
  uploaded_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- Workers ----------
CREATE SEQUENCE IF NOT EXISTS worker_code_seq START 10300;

CREATE TABLE IF NOT EXISTS workers (
  id                   SERIAL PRIMARY KEY,
  worker_code          TEXT NOT NULL UNIQUE DEFAULT ('W-' || nextval('worker_code_seq')),
  contractor_id        INT NOT NULL REFERENCES contractors(id),
  name                 TEXT NOT NULL,
  father_name          TEXT,
  mother_name          TEXT,
  sex                  TEXT,
  marital_status       TEXT,
  husband_name         TEXT,
  dob                  DATE,
  age_years            INT,
  aadhaar_enc          TEXT,            -- AES-256-GCM ciphertext
  aadhaar_last4        TEXT,
  pan_no               TEXT,
  mobile               TEXT,
  domicile_state       TEXT,
  designation          TEXT,
  category             TEXT,
  actual_wage          NUMERIC(10,2),
  edu_qualification    TEXT,
  edu_details          TEXT,
  po_ref               TEXT,
  local_flat_no TEXT, local_area TEXT, local_city TEXT, local_district TEXT, local_state TEXT, local_pin TEXT,
  same_as_local        BOOLEAN DEFAULT FALSE,
  permanent_flat_no TEXT, permanent_area TEXT, permanent_city TEXT, permanent_district TEXT, permanent_state TEXT, permanent_pin TEXT,
  blood_group          TEXT,
  height               NUMERIC(5,1),
  weight               NUMERIC(5,1),
  medical_exam_date    DATE,
  is_esic_covered      BOOLEAN,
  esic_no TEXT, uhid TEXT, employer_code TEXT,
  wc_policy_number TEXT, policy_issuer TEXT, employees_covered INT,
  pcc_status TEXT, police_station TEXT, pcc_application_date DATE,
  previous_company TEXT, previous_post TEXT, previous_nature TEXT, previous_from DATE, previous_to DATE,
  local_owner_contact TEXT, native_nok_contact TEXT, mumbai_contact_person TEXT,
  status               TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending','Active','Blocked')),
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_workers_contractor ON workers(contractor_id);

CREATE TABLE IF NOT EXISTS worker_documents (
  id          SERIAL PRIMARY KEY,
  worker_id   INT NOT NULL REFERENCES workers(id) ON DELETE CASCADE,
  doc_kind    TEXT NOT NULL,   -- photo, localAddressProof, ageProof, esicPolicyCopy, pccReceipt, medicalCertificate
  file_name   TEXT NOT NULL,
  file_path   TEXT NOT NULL,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- Pass applications & workflow ----------
CREATE SEQUENCE IF NOT EXISTS app_no_seq START 58100;

CREATE TABLE IF NOT EXISTS pass_applications (
  id              SERIAL PRIMARY KEY,
  app_no          TEXT NOT NULL UNIQUE DEFAULT ('APP-' || nextval('app_no_seq')),
  worker_id       INT NOT NULL REFERENCES workers(id),
  contractor_id   INT NOT NULL REFERENCES contractors(id),
  po_ref          TEXT,
  pass_type       TEXT NOT NULL CHECK (pass_type IN ('Temporary','Permanent','Renewal','Proprietor')),
  stage           INT NOT NULL DEFAULT 0 CHECK (stage BETWEEN -1 AND 5),
  remarks         TEXT,
  payment_status  TEXT NOT NULL DEFAULT 'Pending' CHECK (payment_status IN ('Pending','Paid','Failed')),
  payment_method  TEXT,
  payment_ref     TEXT,
  payment_amount  NUMERIC(10,2),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_apps_stage ON pass_applications(stage);

CREATE TABLE IF NOT EXISTS pass_history (
  id              SERIAL PRIMARY KEY,
  application_id  INT NOT NULL REFERENCES pass_applications(id) ON DELETE CASCADE,
  from_stage      INT,
  to_stage        INT NOT NULL,
  decision        TEXT NOT NULL,
  remarks         TEXT,
  actor_id        INT REFERENCES users(id),
  actor_role      TEXT,
  at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS e_passes (
  id              SERIAL PRIMARY KEY,
  pass_no         TEXT NOT NULL UNIQUE,
  application_id  INT NOT NULL REFERENCES pass_applications(id),
  worker_id       INT NOT NULL REFERENCES workers(id),
  issued_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  valid_till      DATE NOT NULL,
  status          TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active','Expired','Revoked')),
  qr_payload      TEXT NOT NULL
);

-- ---------- Attendance, access control ----------
CREATE TABLE IF NOT EXISTS attendance (
  id          SERIAL PRIMARY KEY,
  worker_id   INT NOT NULL REFERENCES workers(id),
  work_date   DATE NOT NULL,
  time_in     TIME,
  time_out    TIME,
  zone        TEXT,
  mode        TEXT
);
CREATE INDEX IF NOT EXISTS idx_att_worker_date ON attendance(worker_id, work_date);

CREATE TABLE IF NOT EXISTS access_log (
  id             SERIAL PRIMARY KEY,
  worker_id      INT REFERENCES workers(id),
  subject_label  TEXT NOT NULL,
  gate           TEXT NOT NULL,
  event          TEXT NOT NULL CHECK (event IN ('IN','OUT','DENIED')),
  flag           TEXT,
  event_time     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_access_time ON access_log(event_time DESC);

CREATE TABLE IF NOT EXISTS incidents (
  id           SERIAL PRIMARY KEY,
  title        TEXT NOT NULL,
  description  TEXT,
  severity     TEXT NOT NULL DEFAULT 'Medium' CHECK (severity IN ('Low','Medium','High','Critical')),
  status       TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open','Investigating','Closed')),
  reported_by  INT REFERENCES users(id),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS emergency_events (
  id            SERIAL PRIMARY KEY,
  kind          TEXT NOT NULL,
  message       TEXT,
  triggered_by  INT REFERENCES users(id),
  triggered_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at   TIMESTAMPTZ
);

-- ---------- Safety training ----------
CREATE SEQUENCE IF NOT EXISTS training_no_seq START 1100;
CREATE TABLE IF NOT EXISTS training_records (
  id             SERIAL PRIMARY KEY,
  record_no      TEXT NOT NULL UNIQUE DEFAULT ('TR-' || nextval('training_no_seq')),
  worker_id      INT NOT NULL REFERENCES workers(id),
  course         TEXT NOT NULL,
  training_date  DATE NOT NULL,
  validity       DATE,
  status         TEXT NOT NULL DEFAULT 'Completed',
  document_path  TEXT,
  recorded_by    INT REFERENCES users(id),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- Notifications & audit ----------
CREATE TABLE IF NOT EXISTS notifications (
  id             SERIAL PRIMARY KEY,
  contractor_id  INT REFERENCES contractors(id),
  to_label       TEXT NOT NULL,
  channel        TEXT NOT NULL DEFAULT 'Email',
  subject        TEXT NOT NULL,
  body           TEXT,
  status         TEXT NOT NULL DEFAULT 'Delivered' CHECK (status IN ('Delivered','Failed','Queued')),
  sent_by        INT REFERENCES users(id),
  sent_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_log (
  id         BIGSERIAL PRIMARY KEY,
  user_id    INT,
  role_key   TEXT,
  action     TEXT NOT NULL,
  entity     TEXT,
  entity_id  TEXT,
  ip         TEXT,
  at         TIMESTAMPTZ NOT NULL DEFAULT now()
);
