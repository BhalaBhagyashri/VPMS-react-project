# VPMS Backend (Node.js + Express + PostgreSQL)

REST API for the VPMS React frontend. PostgreSQL is managed with **pgAdmin 4**
(pgAdmin is only the GUI; the API talks to PostgreSQL directly through the `pg` driver).

## 1. Create the database in pgAdmin 4

1. Open pgAdmin 4 → connect to your server (usually `localhost:5432`, user `postgres`).
2. Right-click **Databases → Create → Database…** → name it `vpms` → Save.
3. Right-click the new `vpms` database → **Query Tool** → open `sql/schema.sql` (folder icon) → press **F5**.
   You should see 19 tables under `vpms → Schemas → public → Tables` (right-click Tables → Refresh).

   *(Alternative: skip step 3 and run `npm run db:migrate`, which applies the same file.)*

## 2. Configure and run the API

```bash
cd vpms-backend
npm install
npm run setup -- --db-password=YOUR_POSTGRES_PASSWORD
```

`npm run setup` creates `.env` for you with freshly generated `JWT_SECRET`, `DATA_ENC_KEY` and `ARS_API_KEY`
(works on Windows, macOS and Linux). If you omit `--db-password`, open `.env` and fill in `DB_PASSWORD` yourself.
The server refuses to start, and says exactly what is wrong, if `.env` is missing or still has placeholders.

**Back up `DATA_ENC_KEY`**: losing it makes stored Aadhaar numbers unreadable. Other keys: `DB_NAME` (`vpms`);
`SMTP_*` can stay empty in development (emails and OTPs print in the terminal).

```bash
npm run db:seed     # creates the 10 role users + demo contractor + compliance masters
npm run dev         # API on http://localhost:5000/api
node scripts/smoke-test.mjs   # optional: 39 end-to-end checks
```

Seeded logins (all use `SEED_PASSWORD`, default `Vpms@12345`; sign in with name or email):

| Role (Login as) | Username |
|---|---|
| Commercial Admin / Executive | `R. Kulkarni` / `S. Iyer` |
| Dept Admin / Executive | `A. Desai` / `P. Nair` |
| Safety Admin / Executive | `M. Rao` / `K. Bhosale` |
| HR Admin / Executive | `S. Menon` / `T. Pillai` |
| Security | `Insp. D. Chavan` |
| Contractor | `vishwakarma@example.com` |

**Change these passwords before any real use.**

## 3. Connect the frontend

`src/client.js` already points at `http://localhost:5000/api` and sends `Authorization: Bearer <vpms_token>`.
Copy the three files from `frontend-patch/src/` over the same paths in your frontend:

- `context/AuthContext.jsx` – real session (token saved, restored on refresh)
- `components/layout/Layout.jsx` – waits for session restore
- `pages/Login.jsx` – password → OTP → JWT against the API (in development the OTP is shown on screen and in the API terminal)

Then run the frontend (`npm run dev`). Sign in as any seeded user.

## 4. API reference (what each frontend screen should call)

All routes are under `/api`, JSON in/out, errors as `{ "message": "..." }`. Auth = `Authorization: Bearer <token>`.

| Frontend screen | Endpoint | Who |
|---|---|---|
| Login | `POST /auth/login` → `POST /auth/verify-otp`; `GET /auth/me`; `POST /auth/change-password` | all |
| Executive Login Manager (all 4 depts) | `GET/POST /exec-logins/:group` (`commercial`,`dept`,`safety`,`hr`), `POST /exec-logins/:group/bulk`, `PATCH /exec-logins/:group/:id/toggle-status` | that dept's Admin |
| Commercial: PO list / manual entry / edit | `GET /purchase-orders`, `POST /purchase-orders` (multipart, file field `document`), `PUT /purchase-orders/:id` | Commercial |
| Commercial: bulk import | `POST /purchase-orders/bulk` `{rows:[…]}` (parse the Excel on the client with `xlsx`) | Commercial Exec |
| Commercial: approve / block | `POST /purchase-orders/:id/approve` (creates contractor login + emails credentials), `POST /purchase-orders/:id/block` | Commercial |
| Contractor: firm documents (versioned) | `GET/POST /contractor/documents`, `GET /contractor/documents/history?type=` | Contractor |
| Contractor: worker onboarding | `GET /workers`, `GET /workers/:code`, `POST /workers` (multipart: same field names as `workerForm`; files `photo, localAddressProof, ageProof, esicPolicyCopy, pccReceipt, medicalCertificate`) | Contractor |
| Contractor: pass application | `POST /pass-applications` `{workerId, passType, po, remarks}`, `POST /pass-applications/:id/payment`, `GET /pass-applications`, `GET /pass-applications/:id/history` | Contractor |
| Statutory compliance | `GET /contractor/compliance/heads`, `GET/POST /contractor/compliance` (multipart: `head, period, po, validTill, file`) | Contractor |
| Dept / Safety / HR recommendation queues | `GET /pass-applications?stage=0|1|2`, `POST /pass-applications/:id/decision` `{decision:'proceed'|'reject', remarks}`, `POST /pass-applications/bulk-decision` `{ids, decision, remarks}` | Dept / Safety / HR Exec |
| Security final approval | same `decision` route at stage 3 → issues the e-Pass | Security |
| e-Pass print / security passes | `GET /passes`, `GET /passes/:passNo`, `PATCH /passes/:passNo/revoke` | Contractor / Security |
| Attendance (contractor, dept, HR) | `GET /attendance?workerId=&date=&month=YYYY-MM&po=` | scoped by role |
| Security: muster roll / access log | `GET /attendance/muster`, `GET /security/access-log` | Security, HR, Safety |
| Security: incidents / emergency | `GET/POST /security/incidents`, `PATCH /security/incidents/:id`, `GET/POST /security/emergency`, `PATCH /security/emergency/:id/resolve` | Security |
| Safety: training | `GET/POST /safety/training` (multipart, file field `document`) | Safety Exec |
| Safety Admin: compliance masters | `GET/POST /safety/compliance-masters`, `PATCH /safety/compliance-masters/:id/toggle` | Safety Admin |
| HR: notifications | `GET /notifications`, `POST /notifications` | HR / Security |
| Home dashboard | `GET /dashboard/summary` | all |
| File download | `GET /files/:name` (needs the token – use `fetch` + blob, not a bare `<a href>`) | owner / internal |
| Gate controller / ARS | `POST /attendance/punch` with header `X-ARS-KEY` – denies unless the e-Pass is Active and unexpired | machine |

### Pass workflow (enforced server-side)

`stage`: `-1` Rejected · `0` Submitted · `1` Dept recommended · `2` Safety recommended · `3` HR recommended · `4` Security approved · `5` e-Pass issued.
Each role can act only on its own stage, fee must be `Paid`, reject needs remarks, every move is stored in `pass_history`, and the contractor is notified.

## 5. What is and isn't done

Done and tested (39 checks, real PostgreSQL 16): OTP 2FA login with lockout, role-based access, PO → contractor-credential flow, executive login management, worker onboarding with AES-256-GCM encrypted Aadhaar, the full pass workflow with e-Pass issuance, gate punch/attendance/access log, versioned documents, compliance, training, notifications, incidents/emergency, audit log.

**Still needs your decision or input:**

- **Frontend screens other than Login still use `mockData.js`.** The API is ready for each one (table above); replacing each `useState(MOCK)` with `api('/…')` calls is the next step, one module at a time.
- **Payment:** `/payment` just records what the client says. Before going live, verify the real gateway's signed callback there. Pass fees in `passApplications.js` (`FEE`) are placeholders.
- **SMS:** no gateway is wired; SMS notifications are saved as `Queued`. Email works once `SMTP_*` is set.
- **Department scoping:** a Dept Executive currently sees all applications; restricting to their own department needs a department field on the application/PO mapping from MDL.
- **Aadhaar authentication service, face/RFID hardware:** only the `/attendance/punch` contract exists; the integrations are MDL-side.
- **Production:** set `NODE_ENV=production` (stops returning the OTP in the login response), serve over HTTPS, set a real `CORS_ORIGIN`, configure SMTP, and move uploads to controlled storage.
- The original frontend README mentions MSSQL; this backend uses PostgreSQL as you requested.
