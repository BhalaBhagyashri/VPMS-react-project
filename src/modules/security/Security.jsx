
import React, { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  CheckCircle,
  XCircle,
  Search,
  Download,
  Printer,
  Bell,
  AlertTriangle,
  Clock,
  UserCheck,
  RefreshCw,
  Ban,
  QrCode,
  Users,
} from 'lucide-react';

const INITIAL_APPLICATIONS = [
  {
    id: 'APP-4001',
    worker: 'Ramesh Patil',
    contractor: 'ABC Engineering',
    po: 'PO-2026-101',
    status: 'Pending Final Approval',
    validity: '31-12-2026',
    accessZone: 'Dry Dock - A',
  },
  {
    id: 'APP-4002',
    worker: 'Suresh Kumar',
    contractor: 'Marine Tech Services',
    po: 'PO-2026-115',
    status: 'Pending Final Approval',
    validity: '30-09-2026',
    accessZone: 'Workshop - B',
  },
];

const INITIAL_NOTIFICATIONS = [
  {
    id: 'N-1001',
    contractor: 'ABC Engineering',
    type: 'Email',
    status: 'Delivered',
    time: '30-07-2026 09:15',
  },
  {
    id: 'N-1002',
    contractor: 'Marine Tech Services',
    type: 'SMS',
    status: 'Failed',
    time: '30-07-2026 09:20',
  },
  {
    id: 'N-1003',
    contractor: 'XYZ Infra',
    type: 'Email',
    status: 'Waiting',
    time: '30-07-2026 09:30',
  },
];

const INITIAL_ACCESS_LOGS = [
  {
    worker: 'Ramesh Patil',
    passId: 'PASS-5001',
    gate: 'Main Gate',
    event: 'Time-In',
    time: '30-07-2026 08:02',
    status: 'Authorized',
  },
  {
    worker: 'Suresh Kumar',
    passId: 'PASS-5002',
    gate: 'Dock Gate',
    event: 'Entry Attempt',
    time: '30-07-2026 08:10',
    status: 'Unauthorized',
  },
];

const INITIAL_INCIDENTS = [
  {
    id: 'INC-01',
    worker: 'Suresh Kumar',
    type: 'Unauthorized Access Attempt',
    date: '30-07-2026',
    action: 'Blocked at Dock Gate',
  },
];

const INITIAL_MUSTER = [
  {
    worker: 'Ramesh Patil',
    contractor: 'ABC Engineering',
    zone: 'Dry Dock - A',
    inside: true,
  },
  {
    worker: 'Suresh Kumar',
    contractor: 'Marine Tech Services',
    zone: 'Workshop - B',
    inside: false,
  },
];

const PAGE_TAB_MAP = {
  approvals: 'Final Approval',
  passes: 'Pass Management',
  notifications: 'Notifications',
  access: 'Access Monitoring',
  incidents: 'Incidents',
  emergency: 'Emergency Muster Roll',
};

export default function Security({ page = 'approvals' }) {
  const [tab, setTab] = useState(PAGE_TAB_MAP[page] || 'Final Approval');
  const [searchText, setSearchText] = useState('');
  const [applications, setApplications] = useState(INITIAL_APPLICATIONS);
  const [notifications] = useState(INITIAL_NOTIFICATIONS);
  const [accessLogs] = useState(INITIAL_ACCESS_LOGS);
  const [incidents] = useState(INITIAL_INCIDENTS);
  const [muster] = useState(INITIAL_MUSTER);
  const [notifyMessage, setNotifyMessage] = useState('');
  useEffect(() => {
    setTab(PAGE_TAB_MAP[page] || 'Final Approval');
  }, [page]);

  const filteredApplications = useMemo(() => {
    return applications.filter((a) =>
      [a.id, a.worker, a.contractor, a.po]
        .join(' ')
        .toLowerCase()
        .includes(searchText.toLowerCase())
    );
  }, [applications, searchText]);

  const approveApplication = (id) => {
    setApplications((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: 'Approved' } : a
      )
    );
  };

  const rejectApplication = (id) => {
    setApplications((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: 'Rejected' } : a
      )
    );
  };

  const suspendPass = (id) => {
    setApplications((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: 'Suspended' } : a
      )
    );
  };

  const revokePass = (id) => {
    setApplications((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: 'Revoked' } : a
      )
    );
  };

  const renewPass = (id) => {
    setApplications((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: 'Renewed' } : a
      )
    );
  };

  const printPass = (app) => {
    const html = `
      <html>
      <head>
        <title>${app.worker} - ePass</title>
        <style>
          body { font-family: Arial; padding: 24px; }
          .card {
            border: 2px solid #162f6a;
            border-radius: 12px;
            padding: 20px;
            width: 420px;
          }
          .title {
            color: #162f6a;
            font-size: 22px;
            font-weight: bold;
            margin-bottom: 16px;
          }
          .photo {
            width: 90px;
            height: 90px;
            border: 1px solid #999;
            border-radius: 8px;
            display:flex;
            align-items:center;
            justify-content:center;
            margin-bottom: 12px;
            font-size: 12px;
            color: #666;
          }
          .row { margin-bottom: 8px; }
          .qr {
            width: 120px;
            height: 120px;
            border: 2px dashed #333;
            display:flex;
            align-items:center;
            justify-content:center;
            margin-top: 12px;
          }
        </style>
      </head>
      <body>
        <div class='card'>
          <div class='title'>Vendor e-Pass</div>
          <div class='photo'>PHOTO</div>
          <div class='row'><strong>Pass ID:</strong> PASS-${app.id.replace(
            'APP-',
            ''
          )}</div>
          <div class='row'><strong>Worker:</strong> ${app.worker}</div>
          <div class='row'><strong>Contractor:</strong> ${app.contractor}</div>
          <div class='row'><strong>PO:</strong> ${app.po}</div>
          <div class='row'><strong>Access Zone:</strong> ${app.accessZone}</div>
          <div class='row'><strong>Valid Till:</strong> ${app.validity}</div>
          <div class='row'><strong>Status:</strong> ${app.status}</div>
          <div class='qr'>QR CODE</div>
        </div>
        <script>window.print();</script>
      </body>
      </html>
    `;

    const w = window.open('', '_blank', 'width=700,height=700');
    w.document.write(html);
    w.document.close();
  };
const openApplicationForm = (app) => {
  const html = `
    <html>
    <head>
      <title>Application ${app.id}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          padding: 24px;
        }
        .card {
          border: 1px solid #ccc;
          border-radius: 12px;
          padding: 20px;
          max-width: 700px;
        }
        h2 {
          color: #162f6a;
          margin-bottom: 16px;
        }
        .row {
          margin-bottom: 10px;
        }
        .label {
          font-weight: bold;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <h2>Pass Application Form</h2>

        <div class="row"><span class="label">Application ID:</span> ${app.id}</div>
        <div class="row"><span class="label">Worker Name:</span> ${app.worker}</div>
        <div class="row"><span class="label">Contractor:</span> ${app.contractor}</div>
        <div class="row"><span class="label">PO Number:</span> ${app.po}</div>
        <div class="row"><span class="label">Access Zone:</span> ${app.accessZone}</div>
        <div class="row"><span class="label">Validity:</span> ${app.validity}</div>
        <div class="row"><span class="label">Current Status:</span> ${app.status}</div>

        <hr style="margin:20px 0;"/>

        <h3>Security Verification Checklist</h3>
        <ul>
          <li>Photo verification</li>
          <li>Watchlist check</li>
          <li>Background verification</li>
          <li>Access zone eligibility</li>
        </ul>

        <button onclick="window.print()"
          style="margin-top:20px;padding:10px 16px;background:#162f6a;color:white;border:none;border-radius:8px;cursor:pointer;">
          Print Form
        </button>
      </div>
    </body>
    </html>
  `;

  const newWindow = window.open('', '_blank', 'width=900,height=700');

  if (newWindow) {
    newWindow.document.write(html);
    newWindow.document.close();
  }
};
  return (
    <div className='space-y-6'>
      
      {/* Keep your Final Approval and Pass Management sections here */}
{tab === 'Final Approval' && (
  <div className='space-y-5'>
    <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-3'>
      <div>
        <h2 className='text-lg font-semibold text-gray-900'>
          Final Pass Approval & Disapproval
        </h2>
        <p className='text-sm text-gray-500 mt-1'>
          Applications are received only after successful recommendations from Contract Awarding, Safety, and HR-Contract Cell.
        </p>
      </div>

      <button className='inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-300 hover:bg-gray-50 text-sm'>
        <Download size={16} />
        Export Pending List
      </button>
    </div>

    <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
      <div className='rounded-2xl border border-blue-100 bg-blue-50 p-4'>
        <div className='flex items-center justify-between'>
          <span className='text-sm text-blue-700 font-medium'>Pending Review</span>
          <ShieldCheck className='text-blue-700' size={20} />
        </div>
        <div className='mt-2 text-2xl font-bold text-blue-900'>
          {applications.filter((a) => a.status === 'Pending Final Approval').length}
        </div>
      </div>

      <div className='rounded-2xl border border-green-100 bg-green-50 p-4'>
        <div className='flex items-center justify-between'>
          <span className='text-sm text-green-700 font-medium'>Approved</span>
          <CheckCircle className='text-green-700' size={20} />
        </div>
        <div className='mt-2 text-2xl font-bold text-green-900'>
          {applications.filter((a) => a.status === 'Approved').length}
        </div>
      </div>

      <div className='rounded-2xl border border-red-100 bg-red-50 p-4'>
        <div className='flex items-center justify-between'>
          <span className='text-sm text-red-700 font-medium'>Rejected</span>
          <XCircle className='text-red-700' size={20} />
        </div>
        <div className='mt-2 text-2xl font-bold text-red-900'>
          {applications.filter((a) => a.status === 'Rejected').length}
        </div>
      </div>
    </div>
 <div className='rounded-2xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3'>
      <AlertTriangle className='text-amber-700 mt-0.5' size={22} />
      <div className='text-sm text-amber-800'>
        <p className='font-semibold text-amber-900'>Mandatory Security Verification</p>
        <ul className='mt-2 list-disc pl-5 space-y-1'>
          <li>Photo verification</li>
          <li>Internal security watchlist check</li>
          <li>Criminal background verification (if applicable)</li>
          <li>Access zone eligibility verification</li>
        </ul>
      </div>
    </div>
    <div className='flex items-center gap-2 border border-gray-300 rounded-xl px-3 py-2 max-w-md bg-white'>
      <Search size={18} className='text-gray-400' />
      <input
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        placeholder='Search application, worker, contractor or PO'
        className='w-full outline-none text-sm'
      />
    </div>
    <div className='overflow-x-auto rounded-2xl border border-gray-200 bg-white'>
      <table className='min-w-full text-sm'>
        <thead className='bg-[#162f6a] text-white'>
          <tr>
            <th className='px-4 py-3 text-left font-semibold'>Application</th>
            <th className='px-4 py-3 text-left font-semibold'>Worker</th>
            <th className='px-4 py-3 text-left font-semibold'>Contractor</th>
            <th className='px-4 py-3 text-left font-semibold'>PO</th>
            <th className='px-4 py-3 text-left font-semibold'>Access Zone</th>
            <th className='px-4 py-3 text-left font-semibold'>Validity</th>
            <th className='px-4 py-3 text-left font-semibold'>Status</th>
            <th className='px-4 py-3 text-left font-semibold'>Actions</th>
          </tr>
        </thead>

        <tbody className='divide-y divide-gray-200'>
          {filteredApplications.map((app) => (
            <tr key={app.id} className='hover:bg-blue-50/40'>
              <td className='px-4 py-3 font-medium text-gray-900'>{app.id}</td>
              <td className='px-4 py-3'>{app.worker}</td>
              <td className='px-4 py-3'>{app.contractor}</td>
              <td className='px-4 py-3'>{app.po}</td>
              <td className='px-4 py-3'>{app.accessZone}</td>
              <td className='px-4 py-3'>{app.validity}</td>

              <td className='px-4 py-3'>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    app.status === 'Approved'
                      ? 'bg-green-100 text-green-700'
                      : app.status === 'Rejected'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}
                >
                  {app.status}
                </span>
              </td>

              <td className='px-4 py-3'>
                <div className='flex flex-wrap gap-2'>
                  <button
                    onClick={() => openApplicationForm(app)}
                    className='px-3 py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-xs'>
                    View Form
                  </button>

                  <button className='px-3 py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-xs'>
                    Verify
                  </button>

                  <button
                    onClick={() => approveApplication(app.id)}
                    className='inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-green-600 text-white hover:bg-green-700 text-xs'
                  >
                    <CheckCircle size={14} />
                    Approve
                  </button>

                  <button
                    onClick={() => rejectApplication(app.id)}
                    className='inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 text-xs'
                  >
                    <XCircle size={14} />
                    Reject
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <div className='rounded-2xl border border-green-200 bg-green-50 p-4 flex items-start gap-3'>
      <CheckCircle className='text-green-700 mt-0.5' size={22} />
      <div>
        <h3 className='font-semibold text-green-900'>Automatic e-Pass Generation</h3>
        <p className='text-sm text-green-800 mt-1'>
          Once an application is approved, the system generates a secure e-Pass with a unique QR code, validity period, worker details, and access-zone mapping. The pass becomes available immediately in the Pass Management section for printing and distribution.
        </p>
      </div>
    </div>
  </div>
)}
{tab === 'Pass Management' && (
  <div className='space-y-5'>

    {/* Header */}
    <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-3'>
      <div>
        <h2 className='text-lg font-semibold text-gray-900'>
          Pass Issuance & Management
        </h2>
        <p className='text-sm text-gray-500 mt-1'>
          Generate secure e-Passes with QR codes, validity, access zones, and access rights.
        </p>
      </div>

      <button className='inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#162f6a] text-white hover:bg-[#0f2556] text-sm'>
        <QrCode size={16} />
        Generate e-Pass
      </button>
    </div>

    {/* Information Card */}
    <div className='bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-start gap-3'>
      <ShieldCheck className='text-blue-700 mt-0.5' size={22} />
      <div>
        <h3 className='font-semibold text-blue-900'>Secure e-Pass System</h3>
        <p className='text-sm text-blue-800 mt-1'>
          Each approved worker receives a unique e-Pass containing a QR code/barcode,
          worker photo, validity period, designated work area, and access rights.
          The pass can be printed physically and verified at entry gates.
        </p>
      </div>
    </div>

    {/* Pass Table */}
    <div className='overflow-x-auto rounded-2xl border border-gray-200 bg-white'>
      <table className='min-w-full text-sm'>
        <thead className='bg-[#162f6a] text-white'>
          <tr>
            <th className='px-4 py-3 text-left font-semibold'>Photo</th>
            <th className='px-4 py-3 text-left font-semibold'>Worker</th>
            <th className='px-4 py-3 text-left font-semibold'>Pass ID</th>
            <th className='px-4 py-3 text-left font-semibold'>QR / Barcode</th>
            <th className='px-4 py-3 text-left font-semibold'>Access Zone</th>
            <th className='px-4 py-3 text-left font-semibold'>Access Rights</th>
            <th className='px-4 py-3 text-left font-semibold'>Valid Till</th>
            <th className='px-4 py-3 text-left font-semibold'>Status</th>
            <th className='px-4 py-3 text-left font-semibold'>Actions</th>
          </tr>
        </thead>

        <tbody className='divide-y divide-gray-200'>
          {applications.map((app) => (
            <tr key={app.id} className='hover:bg-blue-50/40'>

              {/* Photo */}
              <td className='px-4 py-3'>
                <div className='w-12 h-12 rounded-lg border border-gray-300 flex items-center justify-center text-[10px] text-gray-500 bg-gray-50'>
                  PHOTO
                </div>
              </td>

              {/* Worker */}
              <td className='px-4 py-3 font-medium text-gray-900'>
                {app.worker}
              </td>

              {/* Pass ID */}
              <td className='px-4 py-3'>
                PASS-{app.id.replace('APP-', '')}
              </td>

              {/* QR */}
              <td className='px-4 py-3'>
                <div className='w-14 h-14 rounded border border-gray-300 flex items-center justify-center bg-white'>
                  <QrCode size={28} className='text-gray-700' />
                </div>
              </td>

              {/* Zone */}
              <td className='px-4 py-3'>{app.accessZone}</td>

              {/* Rights */}
              <td className='px-4 py-3'>
                <div className='flex flex-wrap gap-1'>
                  <span className='px-2 py-1 rounded-full bg-blue-100 text-blue-700 text-xs'>
                    Entry
                  </span>
                  <span className='px-2 py-1 rounded-full bg-blue-100 text-blue-700 text-xs'>
                    Workshop
                  </span>
                </div>
              </td>

              {/* Validity */}
              <td className='px-4 py-3'>{app.validity}</td>

              {/* Status */}
              <td className='px-4 py-3'>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    app.status === 'Approved'
                      ? 'bg-green-100 text-green-700'
                      : app.status === 'Suspended'
                      ? 'bg-amber-100 text-amber-700'
                      : app.status === 'Revoked'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}
                >
                  {app.status}
                </span>
              </td>

              {/* Actions */}
              <td className='px-4 py-3'>
                <div className='flex flex-wrap gap-2'>

                  {/* Print */}
                  <button
                    onClick={() => printPass(app)}
                    className='inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-50 text-xs'
                  >
                    <Printer size={14} />
                    Print
                  </button>

                  {/* Suspend */}
                  <button
                    onClick={() => suspendPass(app.id)}
                    className='inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-amber-300 text-amber-700 hover:bg-amber-50 text-xs'
                  >
                    <Clock size={14} />
                    Suspend
                  </button>

                  {/* Revoke */}
                  <button
                    onClick={() => revokePass(app.id)}
                    className='inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-300 text-red-700 hover:bg-red-50 text-xs'
                  >
                    <Ban size={14} />
                    Revoke
                  </button>

                  {/* Renew */}
                  <button
                    onClick={() => renewPass(app.id)}
                    className='inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-green-300 text-green-700 hover:bg-green-50 text-xs'
                  >
                    <RefreshCw size={14} />
                    Renew
                  </button>

                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    {/* Compliance Note */}
    <div className='bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3'>
      <AlertTriangle className='text-amber-700 mt-0.5' size={22} />
      <div>
        <h3 className='font-semibold text-amber-900'>Validity & Access Control</h3>
        <p className='text-sm text-amber-800 mt-1'>
          Pass validity periods, designated work areas, and access rights are controlled by Security.
          Expired, suspended, or revoked passes are automatically blocked from entry at integrated access control points.
        </p>
      </div>
    </div>

  </div>
)}
      {/* Notifications */}
      {tab === 'Notifications' && (
  <div className='space-y-6'>

    {/* Header */}
    <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-3'>
      <div>
        <h2 className='text-lg font-semibold text-gray-900'>
          Customized Email / SMS Notification & Tracking
        </h2>
        <p className='text-sm text-gray-500 mt-1'>
          Send customized notifications to selected contractors and monitor delivery status.
        </p>
      </div>
    </div>
  {/* Status Summary */}
    <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>

      <div className='bg-yellow-50 border border-yellow-200 rounded-2xl p-4'>
        <div className='flex items-center justify-between'>
          <span className='text-sm font-medium text-yellow-700'>Waiting</span>
          <Clock className='text-yellow-700' size={20} />
        </div>
        <div className='mt-2 text-2xl font-bold text-yellow-900'>
          {notifications.filter((n) => n.status === 'Waiting').length}
        </div>
      </div>

      <div className='bg-green-50 border border-green-200 rounded-2xl p-4'>
        <div className='flex items-center justify-between'>
          <span className='text-sm font-medium text-green-700'>Delivered</span>
          <CheckCircle className='text-green-700' size={20} />
        </div>
        <div className='mt-2 text-2xl font-bold text-green-900'>
          {notifications.filter((n) => n.status === 'Delivered').length}
        </div>
      </div>

      <div className='bg-red-50 border border-red-200 rounded-2xl p-4'>
        <div className='flex items-center justify-between'>
          <span className='text-sm font-medium text-red-700'>Failed</span>
          <XCircle className='text-red-700' size={20} />
        </div>
        <div className='mt-2 text-2xl font-bold text-red-900'>
          {notifications.filter((n) => n.status === 'Failed').length}
        </div>
      </div>

    </div>
    {/* Notification Form */}
    <div className='bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4'>
      <h3 className='font-semibold text-gray-900'>Create Notification</h3>

      <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>

        {/* Contractor Selection */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-1'>
            Select Contractor
          </label>
          <select className='w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'>
            <option>ABC Engineering</option>
            <option>Marine Tech Services</option>
            <option>XYZ Infra</option>
          </select>
        </div>

        {/* Notification Type */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-1'>
            Notification Type
          </label>
          <select className='w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'>
            <option>Email</option>
            <option>SMS</option>
            <option>Email + SMS</option>
          </select>
        </div>

      </div>

      {/* Subject */}
      <div>
        <label className='block text-sm font-medium text-gray-700 mb-1'>
          Subject
        </label>
        <input
          type='text'
          placeholder='Enter notification subject'
          className='w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
        />
      </div>

      {/* Message */}
      <div>
        <label className='block text-sm font-medium text-gray-700 mb-1'>
          Message
        </label>
        <textarea
          rows={4}
          placeholder='Enter customized message for contractor'
          className='w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
        />
      </div>

      {/* Actions */}
      <div className='flex flex-wrap gap-3 pt-2'>
            <button onClick={() => { setNotifyMessage('Notification sent successfully!');
            setTimeout(() => setNotifyMessage(''), 3000);}}
            className='px-4 py-2 rounded-xl bg-[#162f6a] text-white text-sm hover:bg-[#0f2556]'>
            Send Notification
        </button>

        <button
        onClick={() => {
          setNotifyMessage('Draft saved successfully!');
          setTimeout(() => setNotifyMessage(''), 3000);
        }}
        className='px-4 py-2 rounded-xl border border-gray-300 text-sm hover:bg-gray-50'
      >
        Save Draft
      </button>
      </div>
 
    </div>
     {notifyMessage && (
         <div className='rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700'>
        {notifyMessage}
        </div>
      )}
      
 {/* Notification Tracking Table */}
    <div className='bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden'>

      <div className='flex items-center justify-between px-5 py-4 border-b border-gray-200'>
        <div>
          <h3 className='font-semibold text-gray-900'>Notification Tracking</h3>
          <p className='text-sm text-gray-500'>
            Track Waiting, Delivered, and Failed Email/SMS notifications.
          </p>
        </div>

        <button className='inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-300 hover:bg-gray-50 text-sm'>
          <Download size={16} />
          Export Log
        </button>
      </div>

      <div className='overflow-x-auto'>
        <table className='min-w-full text-sm'>

          <thead className='bg-[#162f6a] text-white'>
            <tr>
              <th className='px-4 py-3 text-left font-semibold'>Notification ID</th>
              <th className='px-4 py-3 text-left font-semibold'>Contractor</th>
              <th className='px-4 py-3 text-left font-semibold'>Type</th>
              <th className='px-4 py-3 text-left font-semibold'>Status</th>
              <th className='px-4 py-3 text-left font-semibold'>Submitted Time</th>
              <th className='px-4 py-3 text-left font-semibold'>Actions</th>
            </tr>
          </thead>

          <tbody className='divide-y divide-gray-200 bg-white'>
            {notifications.map((n) => (
              <tr key={n.id} className='hover:bg-blue-50/40'>

                <td className='px-4 py-3 font-medium text-gray-900'>
                  {n.id}
                </td>

                <td className='px-4 py-3'>{n.contractor}</td>

                <td className='px-4 py-3'>
                  <span className='inline-flex items-center gap-1'>
                    <Bell size={14} className='text-gray-500' />
                    {n.type}
                  </span>
                </td>

                <td className='px-4 py-3'>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      n.status === 'Delivered'
                        ? 'bg-green-100 text-green-700'
                        : n.status === 'Failed'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}
                  >
                    {n.status}
                  </span>
                </td>

                <td className='px-4 py-3'>{n.time}</td>

                <td className='px-4 py-3'>
                  <div className='flex flex-wrap gap-2'>
                    <button className='px-3 py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-xs'>
                      View
                    </button>

                    <button className='px-3 py-1.5 rounded-lg border border-blue-300 text-blue-700 hover:bg-blue-50 text-xs'>
                      Resend
                    </button>
                  </div>
                </td>

              </tr>
            ))}
          </tbody>

        </table>
      </div>
    </div>

    {/* Compliance Note */}
    <div className='bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3'>
      <AlertTriangle className='text-amber-700 mt-0.5' size={22} />
      <div>
        <h3 className='font-semibold text-amber-900'>Notification Audit Trail</h3>
        <p className='text-sm text-amber-800 mt-1'>
          All Email/SMS notifications submitted through the application are stored with
          contractor details, notification type, delivery status, submission time, and resend history
          for audit and compliance purposes.
        </p>
      </div>
    </div>

  </div>
)}

      {/* Access Monitoring */}
{tab === 'Access Monitoring' && (
  <div className='space-y-6'>

    {/* Header */}
    <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-3'>
      <div>
        <h2 className='text-lg font-semibold text-gray-900'>
          Access Control System Integration & Monitoring
        </h2>
        <p className='text-sm text-gray-500 mt-1'>
          Monitor turnstiles, biometric readers, and RFID scanners in real time.
        </p>
      </div>

      <div className='inline-flex items-center gap-2 rounded-xl bg-green-50 border border-green-200 px-3 py-2 text-sm text-green-700'>
        <UserCheck size={16} />
        Live Monitoring Active
      </div>
    </div>

    {/* System Integration Status */}
    <div className='bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4'>
      <div className='flex items-center justify-between'>
        <h3 className='font-semibold text-gray-900'>
          Access Control Integration Status
        </h3>
        <span className='px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium'>
          Connected
        </span>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>

        <div className='rounded-2xl border border-blue-100 bg-blue-50 p-4'>
          <div className='flex items-center justify-between'>
            <span className='text-sm font-medium text-blue-700'>Turnstiles</span>
            <ShieldCheck className='text-blue-700' size={20} />
          </div>
          <div className='mt-2 text-lg font-semibold text-blue-900'>Online</div>
          <p className='text-xs text-blue-700 mt-1'>
            Main Gate, Dock Gate
          </p>
        </div>

        <div className='rounded-2xl border border-blue-100 bg-blue-50 p-4'>
          <div className='flex items-center justify-between'>
            <span className='text-sm font-medium text-blue-700'>Biometric Readers</span>
            <UserCheck className='text-blue-700' size={20} />
          </div>
          <div className='mt-2 text-lg font-semibold text-blue-900'>Online</div>
          <p className='text-xs text-blue-700 mt-1'>
            Workshop, Admin Block
          </p>
        </div>

        <div className='rounded-2xl border border-blue-100 bg-blue-50 p-4'>
          <div className='flex items-center justify-between'>
            <span className='text-sm font-medium text-blue-700'>RFID Scanners</span>
            <QrCode className='text-blue-700' size={20} />
          </div>
          <div className='mt-2 text-lg font-semibold text-blue-900'>Online</div>
          <p className='text-xs text-blue-700 mt-1'>
            Yard Entry, Warehouse
          </p>
        </div>

      </div>

      <div className='rounded-xl bg-green-50 border border-green-200 p-3 text-sm text-green-800'>
        Seamless integration with the on-premise access control network is active.
        Real-time events are being received from connected devices.
      </div>
    </div>

    {/* Live Statistics */}
    <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>

      <div className='bg-white rounded-2xl border border-gray-200 shadow-sm p-4'>
        <div className='flex items-center justify-between'>
          <span className='text-sm text-gray-500'>Today Time-In</span>
          <Clock className='text-blue-600' size={20} />
        </div>
        <div className='mt-2 text-2xl font-bold text-gray-900'>
          {accessLogs.filter((l) => l.inTime !== '--').length}
        </div>
      </div>

      <div className='bg-white rounded-2xl border border-gray-200 shadow-sm p-4'>
        <div className='flex items-center justify-between'>
          <span className='text-sm text-gray-500'>Today Time-Out</span>
          <Clock className='text-green-600' size={20} />
        </div>
        <div className='mt-2 text-2xl font-bold text-gray-900'>
          {accessLogs.filter((l) => l.outTime !== '--').length}
        </div>
      </div>

      <div className='bg-white rounded-2xl border border-gray-200 shadow-sm p-4'>
        <div className='flex items-center justify-between'>
          <span className='text-sm text-gray-500'>Unauthorized Attempts</span>
          <AlertTriangle className='text-red-600' size={20} />
        </div>
        <div className='mt-2 text-2xl font-bold text-gray-900'>
          {accessLogs.filter((l) => l.status === 'Unauthorized').length}
        </div>
      </div>

    </div>

    {/* Real-Time Event Log */}
    <div className='bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden'>

      <div className='flex items-center justify-between px-5 py-4 border-b border-gray-200'>
        <div>
          <h3 className='font-semibold text-gray-900'>
            Real-Time Time-In / Time-Out Event Log
          </h3>
          <p className='text-sm text-gray-500'>
            Live capture of worker entry and exit transactions.
          </p>
        </div>

        <button className='inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-300 hover:bg-gray-50 text-sm'>
          <Download size={16} />
          Export Log
        </button>
      </div>

      <div className='overflow-x-auto'>
        <table className='min-w-full text-sm'>

          <thead className='bg-[#162f6a] text-white'>
            <tr>
              <th className='px-4 py-3 text-left font-semibold'>Worker</th>
              <th className='px-4 py-3 text-left font-semibold'>Pass ID</th>
              <th className='px-4 py-3 text-left font-semibold'>Gate</th>
              <th className='px-4 py-3 text-left font-semibold'>Device</th>
              <th className='px-4 py-3 text-left font-semibold'>In Time</th>
              <th className='px-4 py-3 text-left font-semibold'>Out Time</th>
              <th className='px-4 py-3 text-left font-semibold'>Status</th>
            </tr>
          </thead>

          <tbody className='divide-y divide-gray-200 bg-white'>
            {accessLogs.map((log, idx) => (
              <tr key={idx} className='hover:bg-blue-50/40'>

                <td className='px-4 py-3 font-medium text-gray-900'>
                  {log.worker}
                </td>

                <td className='px-4 py-3'>{log.passId}</td>

                <td className='px-4 py-3'>{log.gate}</td>

                <td className='px-4 py-3'>
                  <span className='text-gray-700'>{log.device}</span>
                </td>

                {/* In Time */}
                <td className='px-4 py-3'>
                  <div className='flex items-center gap-2 text-blue-700 font-medium'>
                    <Clock size={14} /> 08.00
                    {log.inTime}
                  </div>
                </td>

                {/* Out Time */}
                <td className='px-4 py-3'>
                  {log.outTime !== '--' ? (
                    <div className='flex items-center gap-2 text-green-700 font-medium'>
                      <Clock size={14} />05.30
                      {log.outTime}
                    </div>
                  ) : (
                    <span className='text-gray-400'>Inside Premises</span>
                  )}
                </td>

                {/* Status */}
                <td className='px-4 py-3'>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      log.status === 'Authorized'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {log.status}
                  </span>
                </td>

              </tr>
            ))}
          </tbody>

        </table>
      </div>
    </div>

    {/* Security Alerts */}
    <div className='bg-white rounded-2xl border border-red-200 shadow-sm p-5 space-y-4'>

      <div className='flex items-center gap-2'>
        <AlertTriangle className='text-red-700' size={22} />
        <h3 className='font-semibold text-red-900'>
          Active Security Alerts
        </h3>
      </div>

      <div className='space-y-3'>

        <div className='rounded-xl border border-red-200 bg-red-50 p-4'>
          <div className='flex items-start justify-between gap-3'>
            <div>
              <p className='font-medium text-red-900'>
                Unauthorized Entry Attempt
              </p>
              <p className='text-sm text-red-800 mt-1'>
                Worker <strong>Suresh Kumar</strong> attempted entry at
                <strong> Dock Gate</strong> with an invalid access permission.
              </p>
            </div>
            <span className='px-2 py-1 rounded-full bg-red-100 text-red-700 text-xs font-medium'>
              High
            </span>
          </div>
        </div>

        <div className='rounded-xl border border-amber-200 bg-amber-50 p-4'>
          <div className='flex items-start justify-between gap-3'>
            <div>
              <p className='font-medium text-amber-900'>
                Pass Violation
              </p>
              <p className='text-sm text-amber-800 mt-1'>
                Attempt to access <strong>Restricted Workshop Area</strong>
                using a pass issued only for Dry Dock operations.
              </p>
            </div>
            <span className='px-2 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-medium'>
              Medium
            </span>
          </div>
        </div>

      </div>

      <div className='rounded-xl bg-red-100 border border-red-200 p-3 text-sm text-red-900'>
        Security team has been notified automatically. Incident tickets have
        been created for investigation and audit tracking.
      </div>
    </div>

    {/* Compliance Note */}
    <div className='bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-start gap-3'>
      <ShieldCheck className='text-blue-700 mt-0.5' size={22} />
      <div>
        <h3 className='font-semibold text-blue-900'>
          Real-Time Monitoring Compliance
        </h3>
        <p className='text-sm text-blue-800 mt-1'>
          Time-In and Time-Out events are captured instantly from integrated
          turnstiles, biometric readers, and RFID scanners connected to the
          on-premise access control network. Unauthorized entry attempts,
          pass violations, and security breaches trigger immediate alerts to
          the Security Control Room.
        </p>
      </div>
    </div>

  </div>
)}


      {/* Incidents */}
{tab === 'Incidents' && (
  <div className='space-y-6'>

    {/* Header */}
    <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-3'>
      <div>
        <h2 className='text-lg font-semibold text-gray-900'>
          Attendance Oversight & Reporting
        </h2>
        <p className='text-sm text-gray-500 mt-1'>
          Attendance records and security incident reports for vendor access investigations.
        </p>
      </div>

      <button className='inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#162f6a] text-white hover:bg-[#0f2556] text-sm'>
        <Download size={16} />
        Generate Report
      </button>
    </div>

    {/* Summary Cards */}
    <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>

      <div className='bg-white rounded-2xl border border-gray-200 shadow-sm p-4'>
        <div className='flex items-center justify-between'>
          <span className='text-sm text-gray-500'>Attendance Records</span>
          <Users className='text-blue-600' size={20} />
        </div>
        <div className='mt-2 text-2xl font-bold text-gray-900'>
          {accessLogs.length}
        </div>
      </div>

      <div className='bg-white rounded-2xl border border-gray-200 shadow-sm p-4'>
        <div className='flex items-center justify-between'>
          <span className='text-sm text-gray-500'>Security Incidents</span>
          <AlertTriangle className='text-red-600' size={20} />
        </div>
        <div className='mt-2 text-2xl font-bold text-gray-900'>
          {incidents.length}
        </div>
      </div>

      <div className='bg-white rounded-2xl border border-gray-200 shadow-sm p-4'>
        <div className='flex items-center justify-between'>
          <span className='text-sm text-gray-500'>Investigations</span>
          <ShieldCheck className='text-amber-600' size={20} />
        </div>
        <div className='mt-2 text-2xl font-bold text-gray-900'>
          {incidents.length}
        </div>
      </div>

    </div>

    {/* Attendance Data Table */}
    <div className='bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden'>

      <div className='flex items-center justify-between px-5 py-4 border-b border-gray-200'>
        <div>
          <h3 className='font-semibold text-gray-900'>
            Attendance Data for Security Investigation
          </h3>
          <p className='text-sm text-gray-500'>
            Comprehensive attendance data linked with vendor access records.
          </p>
        </div>

        <button className='inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-300 hover:bg-gray-50 text-sm'>
          <Download size={16} />
          Export Attendance
        </button>
      </div>

      <div className='overflow-x-auto'>
        <table className='min-w-full text-sm'>

          <thead className='bg-[#162f6a] text-white'>
            <tr>
              <th className='px-4 py-3 text-left font-semibold'>Worker</th>
              <th className='px-4 py-3 text-left font-semibold'>Pass ID</th>
              <th className='px-4 py-3 text-left font-semibold'>Gate</th>
              <th className='px-4 py-3 text-left font-semibold'>In Time</th>
              <th className='px-4 py-3 text-left font-semibold'>Out Time</th>
              <th className='px-4 py-3 text-left font-semibold'>Access Status</th>
            </tr>
          </thead>

          <tbody className='divide-y divide-gray-200 bg-white'>
            {accessLogs.map((log, idx) => (
              <tr key={idx} className='hover:bg-blue-50/40'>

                <td className='px-4 py-3 font-medium text-gray-900'>
                  {log.worker}
                </td>

                <td className='px-4 py-3'>{log.passId}</td>

                <td className='px-4 py-3'>{log.gate}</td>

                <td className='px-4 py-3 text-blue-700 font-medium'>
                  {log.inTime} 08.00
                </td>

                <td className='px-4 py-3 text-green-700 font-medium'>
                  {log.outTime !== '--' ? log.outTime : 'Inside Premises'} 05.30
                </td>

                <td className='px-4 py-3'>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      log.status === 'Authorized'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {log.status}
                  </span>
                </td>

              </tr>
            ))}
          </tbody>

        </table>
      </div>
    </div>

    {/* Security Incident Report Table */}
    <div className='bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden'>

      <div className='flex items-center justify-between px-5 py-4 border-b border-gray-200'>
        <div>
          <h3 className='font-semibold text-gray-900'>
            Security Incident Reports
          </h3>
          <p className='text-sm text-gray-500'>
            Reports related to vendor access security incidents.
          </p>
        </div>

        <button className='inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-300 hover:bg-gray-50 text-sm'>
          <Download size={16} />
          Export Incidents
        </button>
      </div>

      <div className='overflow-x-auto'>
        <table className='min-w-full text-sm'>

          <thead className='bg-[#162f6a] text-white'>
            <tr>
              <th className='px-4 py-3 text-left font-semibold'>Incident ID</th>
              <th className='px-4 py-3 text-left font-semibold'>Worker</th>
              <th className='px-4 py-3 text-left font-semibold'>Incident Type</th>
              <th className='px-4 py-3 text-left font-semibold'>Date</th>
              <th className='px-4 py-3 text-left font-semibold'>Action Taken</th>
            </tr>
          </thead>

          <tbody className='divide-y divide-gray-200 bg-white'>
            {incidents.map((inc) => (
              <tr key={inc.id} className='hover:bg-red-50/30'>

                <td className='px-4 py-3 font-medium text-gray-900'>
                  {inc.id}
                </td>

                <td className='px-4 py-3'>{inc.worker}</td>

                <td className='px-4 py-3'>{inc.type}</td>

                <td className='px-4 py-3'>{inc.date}</td>

                <td className='px-4 py-3'>{inc.action}</td>

              </tr>
            ))}
          </tbody>

        </table>
      </div>
    </div>

    {/* Compliance Note */}
    <div className='bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-start gap-3'>
      <ShieldCheck className='text-blue-700 mt-0.5' size={22} />
      <div>
        <h3 className='font-semibold text-blue-900'>
          Investigation & Reporting Compliance
        </h3>
        <p className='text-sm text-blue-800 mt-1'>
          Attendance records, gate transactions, and vendor access incidents
          are retained for security investigations and audit purposes.
          Reports can be generated and exported for authorized security personnel.
        </p>
      </div>
    </div>

  </div>
)}

      {/* Emergency Muster Roll */}
{tab === 'Emergency Muster Roll' && (
  <div className='space-y-6'>

    {/* Header */}
    <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-3'>
      <div>
        <h2 className='text-lg font-semibold text-gray-900'>
          Emergency Muster Roll
        </h2>
        <p className='text-sm text-gray-500 mt-1'>
          Real-time list of active workers currently inside the premises for emergency evacuation management.
        </p>
      </div>

      <div className='inline-flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700'>
        <AlertTriangle size={16} />
        Emergency Mode Ready
      </div>
    </div>

    {/* Emergency Summary */}
    <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>

      <div className='bg-white rounded-2xl border border-gray-200 shadow-sm p-4'>
        <div className='flex items-center justify-between'>
          <span className='text-sm text-gray-500'>Workers Inside</span>
          <Users className='text-blue-600' size={20} />
        </div>
        <div className='mt-2 text-2xl font-bold text-gray-900'>
          {muster.filter((m) => m.inside).length}
        </div>
      </div>

      <div className='bg-white rounded-2xl border border-gray-200 shadow-sm p-4'>
        <div className='flex items-center justify-between'>
          <span className='text-sm text-gray-500'>Evacuation Assembly Points</span>
          <ShieldCheck className='text-green-600' size={20} />
        </div>
        <div className='mt-2 text-2xl font-bold text-gray-900'>3</div>
      </div>

      <div className='bg-white rounded-2xl border border-gray-200 shadow-sm p-4'>
        <div className='flex items-center justify-between'>
          <span className='text-sm text-gray-500'>Emergency Status</span>
          <AlertTriangle className='text-red-600' size={20} />
        </div>
        <div className='mt-2 text-lg font-bold text-red-700'>
          Standby
        </div>
      </div>

    </div>

    {/* Emergency Alert */}
    <div className='bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3'>
      <AlertTriangle className='text-red-700 mt-0.5' size={24} />
      <div>
        <h3 className='font-semibold text-red-900'>
          Emergency Evacuation Muster Roll
        </h3>
        <p className='text-sm text-red-800 mt-1'>
          This list is generated in real time from integrated access control systems.
          It shows all workers currently inside the premises and is used for evacuation headcount verification during emergencies.
        </p>
      </div>
    </div>

    {/* Muster Roll Table */}
    <div className='bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden'>

      <div className='flex items-center justify-between px-5 py-4 border-b border-gray-200'>
        <div>
          <h3 className='font-semibold text-gray-900'>
            Active Workers Inside Premises
          </h3>
          <p className='text-sm text-gray-500'>
            Real-time evacuation muster roll generated from access control data.
          </p>
        </div>

        <button className='inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-300 hover:bg-gray-50 text-sm'>
          <Download size={16} />
          Export Muster Roll
        </button>
      </div>

      <div className='overflow-x-auto'>
        <table className='min-w-full text-sm'>

          <thead className='bg-[#162f6a] text-white'>
            <tr>
              <th className='px-4 py-3 text-left font-semibold'>Worker</th>
              <th className='px-4 py-3 text-left font-semibold'>Contractor</th>
              <th className='px-4 py-3 text-left font-semibold'>Current Zone</th>
              <th className='px-4 py-3 text-left font-semibold'>Last Entry Time</th>
              <th className='px-4 py-3 text-left font-semibold'>Assembly Point</th>
              <th className='px-4 py-3 text-left font-semibold'>Status</th>
            </tr>
          </thead>

          <tbody className='divide-y divide-gray-200 bg-white'>
            {muster
              .filter((m) => m.inside)
              .map((m, idx) => (
                <tr key={idx} className='hover:bg-blue-50/40'>

                  <td className='px-4 py-3 font-medium text-gray-900'>
                    {m.worker}
                  </td>

                  <td className='px-4 py-3'>{m.contractor}</td>

                  <td className='px-4 py-3'>{m.zone}</td>

                  <td className='px-4 py-3 text-blue-700 font-medium'>
                    08:02 AM
                  </td>

                  <td className='px-4 py-3'>
                    Assembly Point - A
                  </td>

                  <td className='px-4 py-3'>
                    <span className='px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium'>
                      Inside Premises
                    </span>
                  </td>

                </tr>
              ))}
          </tbody>

        </table>
      </div>
    </div>

    {/* Evacuation Action Panel */}
    <div className='bg-white rounded-2xl border border-gray-200 shadow-sm p-5'>

      <div className='flex items-center gap-2 mb-4'>
        <ShieldCheck className='text-blue-700' size={22} />
        <h3 className='font-semibold text-gray-900'>
          Emergency Evacuation Actions
        </h3>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-3 gap-3'>

        <button className='w-full rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700 hover:bg-blue-100'>
          Start Evacuation
        </button>

        <button className='w-full rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700 hover:bg-amber-100'>
          Mark Assembly Attendance
        </button>

        <button className='w-full rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700 hover:bg-green-100'>
          Close Emergency
        </button>

      </div>
    </div>

    {/* Compliance Note */}
    <div className='bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-start gap-3'>
      <ShieldCheck className='text-blue-700 mt-0.5' size={22} />
      <div>
        <h3 className='font-semibold text-blue-900'>
          Emergency Management Compliance
        </h3>
        <p className='text-sm text-blue-800 mt-1'>
          The muster roll is updated continuously from integrated access control systems.
          It provides an accurate list of active workers inside the premises and supports emergency evacuation headcount verification and incident response coordination.
        </p>
      </div>
    </div>

  </div>
)}
    </div>
  );
}

