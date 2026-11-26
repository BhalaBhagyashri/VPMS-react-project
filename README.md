# VPMS — Vendor e-Pass Management System (Frontend Scaffold)

A React front-end scaffold implementing the role-based modules described in the
Technical Specification & Scope of Work (Doc No. 2026/01, 19 Jan 2026) for
Mazagon Dock Shipbuilders Limited.

## Getting started

```bash
npm install
npm run dev
```

Open the printed local URL. You'll land on `/login`. Pick any role from the
**Login as** dropdown — authentication is fully mocked (any username, any
password, any OTP of 4+ digits works) so you can explore every module without
a backend.

## What's implemented

This is a **frontend-only scaffold** — matching the `src/` structure you
specified — with realistic mock data and working UI interactions (add/edit
forms, workflow actions, CSV export, print). There is no backend yet; wiring
these screens to the Node/Express + MSSQL services described in the SOW
(Section 200.10) is the next phase.

| Module | Role(s) | Key screens |
|---|---|---|
| `modules/commercial` | Commercial (HOD) Admin, Commercial Executive | Executive login management; PO manual entry, bulk import, approval |
| `modules/contractor` | Contractor | Firm profile & docs, contract labour onboarding, new/renewal/proprietor pass applications & tracking, statutory compliance, attendance, e-Pass printing |
| `modules/deptAwarding` | Dept (HOD) Admin, Dept Executive | Executive login management; pass recommendation queue, attendance tracking |
| `modules/safety` | Safety Admin, Safety Executive | Executive login management + compliance document masters; safety review queue, training records |
| `modules/hr` | HR Admin, HR Executive | Executive login management; HR recommendation queue, org-wide attendance, custom notifications |
| `modules/security` | Security | Final approval queue (triggers e-Pass issuance), real-time access control log, muster roll |

The pass application workflow (`STAGES` in `src/data/mockData.js`) models the
sign-off chain from the SOW: **Submitted → Dept. Recommendation → Safety
Recommendation → HR Recommendation → Security Approval → e-Pass Issued**,
with a hold/reject branch at every stage.

## Design system

- **Palette** — deep navy (institutional/security), steel gray (structure),
  a gate-amber accent for pending/in-progress states, an access-teal for
  approved states, and a muted gold used only for the e-Pass credential
  motif (QR block, pass ID, card foil stripe) — the recurring signature
  element tying the login hero, security approval, and contractor's printed
  pass together.
- **Type** — IBM Plex Sans for display/headings, Inter for body text, IBM
  Plex Mono for all identifiers (PO numbers, worker IDs, pass IDs) to read
  like the credential numbers they represent.
- All colors/fonts are tokenized in `tailwind.config.js`.

## Next steps (not yet built)

- Real authentication (2FA via email/mobile OTP), RBAC enforcement, and
  session handling against the MDL identity store.
- Node.js/Express API layer + MSSQL 2022 persistence.
- Aadhaar authentication service integration.
- Real integration with the on-prem Attendance Record Server (ARS) and
  physical access control system (facial recognition / RFID).
- Payment gateway integration for pass fee collection.
- AES-256 at rest / TLS in transit, rate limiting, and the other CERT-In
  application security controls called out in Section 200.10(I).
