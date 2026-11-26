// Central mock data & role registry for the VPMS frontend scaffold.
// In production, these would be replaced by API calls to the Node/Express backend.

export const ROLES = {
  commercialAdmin: {
    key: 'commercialAdmin',
    label: 'Commercial (HOD) Admin',
    group: 'Commercial',
    sampleUser: 'R. Kulkarni',
    path: '/app/commercial/admin',
  },
  commercialExecutive: {
    key: 'commercialExecutive',
    label: 'Commercial Executive',
    group: 'Commercial',
    sampleUser: 'S. Iyer',
    path: '/app/commercial/executive',
   

  },
  
  contractor: {
    key: 'contractor',
    label: 'Contractor',
    group: 'Contractor ',
    sampleUser: 'Vishwakarma Engg. Services',
    path: '/app/contractor',
  },
  deptAdmin: {
    key: 'deptAdmin',
    label: 'Contract Awarding Dept (HOD) Admin',
    group: 'Ship Building',
    sampleUser: 'A. Desai',
    path: '/app/dept/admin',
  },
  deptExecutive: {
    key: 'deptExecutive',
    label: 'Contract Awarding Dept Executive',
    group: 'Ship Building',
    sampleUser: 'P. Nair',
    path: '/app/dept/executive',
  },
  safetyAdmin: {
    key: 'safetyAdmin',
    label: 'Safety Admin (HOD)',
    group: 'Safety',
    sampleUser: 'M. Rao',
    path: '/app/safety/admin',
  },
  safetyExecutive: {
    key: 'safetyExecutive',
    label: 'Safety Executive',
    group: 'Safety',
    sampleUser: 'K. Bhosale',
    path: '/app/safety/executive',
  },
  hrAdmin: {
    key: 'hrAdmin',
    label: 'HR Admin (HOD)',
    group: 'HR-Contract Cell',
    sampleUser: 'S. Menon',
    path: '/app/hr/admin',
  },
  hrExecutive: {
    key: 'hrExecutive',
    label: 'HR-Contract Cell Executive',
    group: 'HR-Contract Cell',
    sampleUser: 'T. Pillai',
    path: '/app/hr/executive',
  },
  security: {
    key: 'security',
    label: 'Security',
    group: 'Security',
    sampleUser: 'Insp. D. Chavan',
    path: '/app/security',
  },
};

export const ROLE_LIST = Object.values(ROLES);

// ---- Purchase Orders ----
export const PURCHASE_ORDERS = [
  {
    poNo: "PO-2026-001",department: "SB-Commercial",contractor: "ABC Pvt Ltd",email: "abc@gmail.com",start: "2026-07-20",end: "2027-07-20",qty: 120,validity: "2027-07-20",
    status: "Pending Approval",
    mail: "Pending",
    document: "PO-2026-001.pdf" },
];

// ---- Contract labour / workers ----
export const WORKERS = [
  { id: 'W-10231', name: 'Ramesh Yadav', firm: 'Vishwakarma Engg. Services', designation: 'Welder', po: 'PO-2026-00114', passType: 'Permanent', status: 'Active' },
  { id: 'W-10232', name: 'Suresh Pawar', firm: 'Vishwakarma Engg. Services', designation: 'Fitter', po: 'PO-2026-00114', passType: 'Permanent', status: 'Active' },
  { id: 'W-10245', name: 'Anil Kamble', firm: 'Konkan Fabricators Pvt Ltd', designation: 'Rigger', po: 'PO-2026-00098', passType: 'Temporary', status: 'Pending' },
  { id: 'W-10250', name: 'Sunil Ghadge', firm: 'Vishwakarma Engg. Services', designation: 'Electrician', po: 'PO-2026-00114', passType: 'Permanent', status: 'Active' },
  { id: 'W-10261', name: 'Prakash More', firm: 'Sagar Electricals', designation: 'Helper', po: 'PO-2025-00762', passType: 'Temporary', status: 'Blocked' },
];

// ---- Pass applications with workflow stage tracking ----
// stage index: 0 Submitted, 1 Dept Recommended, 2 Safety Recommended, 3 HR Recommended, 4 Security Approved, -1 Rejected
export const STAGES = ['Submitted', 'Dept. Recommendation', 'Safety Recommendation', 'HR Recommendation', 'Security Approval', 'e-Pass Issued'];

export const PASS_APPLICATIONS = [
  { id: 'APP-58012', worker: 'Ramesh Yadav', workerId: 'W-10231', firm: 'Vishwakarma Engg. Services', type: 'New - Permanent', stage: 4, remarks: 'Cleared all checks', updated: '12-Jul-2026' },
  { id: 'APP-58019', worker: 'Anil Kamble', workerId: 'W-10245', firm: 'Konkan Fabricators Pvt Ltd', type: 'New - Temporary', stage: 1, remarks: 'Awaiting safety training record', updated: '14-Jul-2026' },
  { id: 'APP-58022', worker: 'Suresh Pawar', workerId: 'W-10232', firm: 'Vishwakarma Engg. Services', type: 'Renewal - Permanent', stage: 3, remarks: 'HR verifying ESIC document', updated: '15-Jul-2026' },
  { id: 'APP-58030', worker: 'Prakash More', workerId: 'W-10261', firm: 'Sagar Electricals', type: 'New - Temporary', stage: -1, remarks: 'Rejected — background verification pending resolution', updated: '10-Jul-2026' },
  { id: 'APP-58034', worker: 'Sunil Ghadge', workerId: 'W-10250', firm: 'Vishwakarma Engg. Services', type: 'Renewal - Permanent', stage: 2, remarks: 'Dept recommendation cleared, safety review in progress', updated: '16-Jul-2026' },
];

// ---- Attendance records ----
export const ATTENDANCE = [
  { worker: 'Ramesh Yadav', workerId: 'W-10231', date: '15-Jul-2026', timeIn: '08:02', timeOut: '17:31', zone: 'Dry Dock 2', mode: 'Facial Recognition' },
  { worker: 'Suresh Pawar', workerId: 'W-10232', date: '15-Jul-2026', timeIn: '08:11', timeOut: '17:40', zone: 'Fabrication Shed', mode: 'RFID' },
  { worker: 'Sunil Ghadge', workerId: 'W-10250', date: '15-Jul-2026', timeIn: '07:58', timeOut: '—', zone: 'Electrical Bay', mode: 'Facial Recognition' },
  { worker: 'Ramesh Yadav', workerId: 'W-10231', date: '14-Jul-2026', timeIn: '08:05', timeOut: '17:28', zone: 'Dry Dock 2', mode: 'Facial Recognition' },
  { worker: 'Anil Kamble', workerId: 'W-10245', date: '14-Jul-2026', timeIn: '—', timeOut: '—', zone: '—', mode: '—' },
];

// ---- Statutory compliance documents ----
export const STATUTORY_DOCS = [
  { doc: 'PF Registration Certificate', firm: 'Vishwakarma Engg. Services', validTill: '31-Mar-2027', status: 'Verified' },
  { doc: 'ESIC Registration', firm: 'Vishwakarma Engg. Services', validTill: '31-Mar-2027', status: 'Verified' },
  { doc: 'Labour License', firm: 'Konkan Fabricators Pvt Ltd', validTill: '30-Sep-2026', status: 'Under AI Review' },
  { doc: 'Contract Labour Welfare Cess Receipt', firm: 'Sagar Electricals', validTill: '31-Dec-2026', status: 'Expiring Soon' },
];

// ---- Executive login registers, per department ----
export const EXEC_LOGINS = {
  commercial: [
    { name: 'S. Iyer', email: 's.iyer@mazagondock.in', dept: 'SB-Project Management', validTill: '31-Dec-2026', status: 'Active' },
    { name: 'V. Joshi', email: 'v.joshi@mazagondock.in', dept: 'SB-Material Purchase', validTill: '31-Dec-2026', status: 'Active' },
  ],
  dept: [
    { name: 'P. Nair', email: 'p.nair@mazagondock.in', dept: 'Ship Building', validTill: '31-Dec-2026', status: 'Active' },
    { name: 'R. Shetty', email: 'r.shetty@mazagondock.in', dept: 'EY-Commercials', validTill: '30-Jun-2026', status: 'Active' },
  ],
  safety: [
    { name: 'K. Bhosale', email: 'k.bhosale@mazagondock.in', dept: 'Safety', validTill: '31-Dec-2026', status: 'Active' },
  ],
  hr: [
    { name: 'T. Pillai', email: 't.pillai@mazagondock.in', dept: 'HR-Contract Cell', validTill: '31-Dec-2026', status: 'Active' },
    { name: 'N. Kadam', email: 'n.kadam@mazagondock.in', dept: 'HR-Contract Cell', validTill: '31-Dec-2026', status: 'Active' },
  ],
};

// ---- Notifications log (HR / Security triggered) ----
export const NOTIFICATIONS = [
  { to: 'Vishwakarma Engg. Services', channel: 'Email + SMS', subject: 'Pass application APP-58012 approved', status: 'Delivered', sent: '12-Jul-2026 18:04' },
  { to: 'Konkan Fabricators Pvt Ltd', channel: 'Email', subject: 'Safety training document required for APP-58019', status: 'Delivered', sent: '13-Jul-2026 10:22' },
  { to: 'Sagar Electricals', channel: 'SMS', subject: 'Pass application APP-58030 rejected — see remarks', status: 'Failed', sent: '10-Jul-2026 09:15' },
];

// ---- Security access log ----
export const ACCESS_LOG = [
  { worker: 'Ramesh Yadav', gate: 'Gate 3 — Turnstile B', event: 'IN', time: '15-Jul-2026 08:02', flag: null },
  { worker: 'Suresh Pawar', gate: 'Gate 3 — Turnstile A', event: 'IN', time: '15-Jul-2026 08:11', flag: null },
  { worker: 'Unregistered Card #4471', gate: 'Gate 1 — Turnstile C', event: 'DENIED', time: '15-Jul-2026 08:14', flag: 'Unauthorized access attempt' },
  { worker: 'Sunil Ghadge', gate: 'Gate 2 — Turnstile A', event: 'IN', time: '15-Jul-2026 07:58', flag: null },
];

export function exportToCSV(filename, rows) {
  if (!rows || !rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
