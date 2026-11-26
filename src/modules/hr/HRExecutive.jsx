import React, { useMemo, useState } from 'react';
import {
  Search,
  CheckCircle,
  XCircle,
  Download,
  FileText,
  Mail,
  MessageSquare,
  ArrowLeft,
} from 'lucide-react';

export default function HRExecutive({ page = 'recommendations' }) {
  const [searchText, setSearchText] = useState('');
  const [attendanceSearch, setAttendanceSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedApplication, setSelectedApplication] = useState(null);

  const [applications, setApplications] = useState([
    {
      id: 'APP-8001',
      worker: 'Ramesh Patil',
      contractor: 'ABC Engineering',
      po: 'PO/MDL/2026/882',
      project: 'Dockyard Expansion',
      skill: 'Welder',
      workerId: 'W-1001',
      status: 'Pending HR Review',
      remarks: '',
      date: '29-07-2026',
      timeIn: '08:00 AM',
      timeOut: '05:00 PM',
      zone: 'SB-Project',
      documents: ['Aadhaar.pdf', 'Medical.pdf', 'Photo.jpg'],
    },
    {
      id: 'APP-8002',
      worker: 'Sanjay More',
      contractor: 'XYZ Fabricators',
      po: 'PO/MDL/2026/901',
      project: 'Pipe Installation',
      skill: 'Fitter',
      workerId: 'W-1002',
      status: 'Pending HR Review',
      remarks: '',
      date: '29-07-2026',
      timeIn: '09:15 AM',
      timeOut: '03:00 PM',
      zone: 'SB-Maintenance',
      documents: ['Aadhaar.pdf', 'PoliceVerification.pdf'],
    },
  ]);

  const [notifications, setNotifications] = useState([
    {
      contractor: 'ABC Engineering',
      channel: 'Email + SMS',
      subject: 'Pass Approved',
      status: 'Delivered',
      sent: '29-07-2026 10:30',
    },
  ]);

  const [toast, setToast] = useState({
    show: false,
    message: '',
    type: 'success',
  });

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });

    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' });
    }, 3000);
  };

  const filteredApplications = useMemo(
    () =>
      applications.filter((a) =>
        [a.worker, a.contractor, a.po]
          .join(' ')
          .toLowerCase()
          .includes(searchText.toLowerCase())
      ),
    [applications, searchText]
  );

  const recommendedRows = useMemo(
    () => applications.filter((a) => a.status === 'Recommended'),
    [applications]
  );

  const filteredAttendance = useMemo(
    () =>
      applications.filter((a) =>
        [a.worker, a.contractor, a.zone]
          .join(' ')
          .toLowerCase()
          .includes(attendanceSearch.toLowerCase())
      ),
    [applications, attendanceSearch]
  );

  const updateStatus = (id, status) => {
    setApplications((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              status,
              remarks:
                status === 'Recommended'
                  ? 'Verified and recommended by HR'
                  : 'Held / rejected by HR',
            }
          : a
      )
    );
  };

  const updateRemarks = (id, value) => {
    setApplications((prev) =>
      prev.map((a) => (a.id === id ? { ...a, remarks: value } : a))
    );
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id]
    );
  };

  const recommendSelected = () => {
    setApplications((prev) =>
      prev.map((a) =>
        selectedIds.includes(a.id)
          ? {
              ...a,
              status: 'Recommended',
              remarks: a.remarks || 'Bulk recommended by HR Executive',
            }
          : a
      )
    );

    showToast('Selected applications recommended successfully');
    setSelectedIds([]);
  };

  const sendNotification = () => {
    setNotifications((prev) => [
      {
        contractor: 'XYZ Fabricators',
        channel: 'Email + SMS',
        subject: 'Attendance Exception Alert',
        status: 'Waiting',
        sent: 'Just now',
      },
      ...prev,
    ]);

    showToast('Notification triggered successfully');
  };

  /* =========================================================
     FULL APPLICATION FORM VIEW
  ========================================================= */
  if (selectedApplication) {
    return (
      <div className="min-h-screen bg-slate-50 p-4 md:p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-bold text-[#162f6a]">
                HR Pass Application Form
              </h1>
              <p className="text-slate-500 mt-1">
                Detailed application submitted by contractor.
              </p>
            </div>

            <button
              onClick={() => setSelectedApplication(null)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-medium"
            >
              <ArrowLeft size={18} />
              Back
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className="text-sm text-slate-500">Application ID</label>
                <div className="font-semibold text-slate-800 mt-1">
                  {selectedApplication.id}
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-500">Worker Name</label>
                <div className="font-semibold text-slate-800 mt-1">
                  {selectedApplication.worker}
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-500">Contractor</label>
                <div className="font-semibold text-slate-800 mt-1">
                  {selectedApplication.contractor}
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-500">PO Number</label>
                <div className="font-semibold text-slate-800 mt-1">
                  {selectedApplication.po}
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-500">Project</label>
                <div className="font-semibold text-slate-800 mt-1">
                  {selectedApplication.project}
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-500">Skill</label>
                <div className="font-semibold text-slate-800 mt-1">
                  {selectedApplication.skill}
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-500">Worker ID</label>
                <div className="font-semibold text-slate-800 mt-1">
                  {selectedApplication.workerId}
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-500">Attendance Date</label>
                <div className="font-semibold text-slate-800 mt-1">
                  {selectedApplication.date}
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-500">Time In</label>
                <div className="font-semibold text-slate-800 mt-1">
                  {selectedApplication.timeIn}
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-500">Time Out</label>
                <div className="font-semibold text-slate-800 mt-1">
                  {selectedApplication.timeOut}
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-500">Zone</label>
                <div className="font-semibold text-slate-800 mt-1">
                  {selectedApplication.zone}
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-500">Current Status</label>
                <div className="font-semibold text-slate-800 mt-1">
                  {selectedApplication.status}
                </div>
              </div>
            </div>

            {/* HR Remarks */}
            <div>
              <label className="text-sm text-slate-500">HR Remarks</label>

              <textarea
                rows={4}
                value={selectedApplication.remarks}
                onChange={(e) => {
                  const value = e.target.value;
                  setSelectedApplication((prev) => ({
                    ...prev,
                    remarks: value,
                  }));
                  updateRemarks(selectedApplication.id, value);
                }}
                className="mt-2 w-full rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-[#162f6a]"
                placeholder="Enter HR remarks"
              />
            </div>

            {/* Documents */}
            <div>
              <label className="text-sm text-slate-500">Uploaded Documents</label>

              <div className="mt-3 grid sm:grid-cols-2 gap-3">
                {selectedApplication.documents.map((doc) => (
                  <div
                    key={doc}
                    className="flex items-center justify-between rounded-xl border border-slate-200 p-3 bg-white"
                  >
                    <div className="flex items-center gap-2 text-slate-700">
                      <FileText size={18} />
                      <span className="text-sm font-medium">{doc}</span>
                    </div>

                    <button className="text-[#162f6a] text-sm font-semibold hover:underline">
                      Open
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => {
                  updateStatus(selectedApplication.id, 'Recommended');
                  showToast('Application recommended successfully');
                  setSelectedApplication(null);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-white font-semibold hover:bg-green-700"
              >
                <CheckCircle size={18} />
                Recommend Application
              </button>

              <button
                onClick={() => {
                  updateStatus(selectedApplication.id, 'Hold / Reject');
                  showToast('Application kept on hold', 'danger');
                  setSelectedApplication(null);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-white font-semibold hover:bg-red-700"
              >
                <XCircle size={18} />
                Hold / Reject
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================
     MAIN PAGES
  ========================================================= */
  return (
    <div className="space-y-6">
      {/* ======================================================
          RECOMMENDATIONS
      ====================================================== */}
      {page === 'recommendations' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="section-label">HR - Contract Cell Executive</p>

              <h1 className="font-display text-2xl text-navy-900">
                Recommendation of Pass Applications
              </h1>

              <p className="text-steel-500 mt-1">
                Application forms and linked documents are accessible to the HR
                executive for compliance review and recommendation.
              </p>
            </div>

            <button
              onClick={recommendSelected}
              disabled={!selectedIds.length}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <CheckCircle size={16} />
              Recommend Selected ({selectedIds.length})
            </button>
          </div>

          {/* Search */}
          <div className="card p-5">
            <div className="relative max-w-xl">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-steel-400"
                size={18}
              />

              <input
                className="input-field pl-10"
                placeholder="Search by worker, contractor or PO number..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
          </div>

          {/* Table */}
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-[#162f6a] text-white uppercase text-xs tracking-wide">
                  <tr>
                    <th className="text-left px-4 py-4 font-semibold">
                      Select
                    </th>
                    <th className="text-left px-6 py-4 font-semibold">
                      Application ID
                    </th>
                    <th className="text-left px-6 py-4 font-semibold">
                      Worker Details
                    </th>
                    <th className="text-left px-6 py-4 font-semibold">
                      Project / PO
                    </th>
                    <th className="text-left px-6 py-4 font-semibold">
                      Remarks
                    </th>
                    <th className="text-left px-6 py-4 font-semibold">
                      Documents
                    </th>
                    <th className="text-left px-6 py-4 font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredApplications.map((app) => (
                    <tr
                      key={app.id}
                      className="hover:bg-blue-50 transition-colors"
                    >
                      <td className="px-4 py-5">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(app.id)}
                          onChange={() => toggleSelect(app.id)}
                        />
                      </td>

                      <td className="px-6 py-5 font-medium text-slate-800">
                        {app.id}
                      </td>

                      <td className="px-6 py-5">
                        <div className="font-semibold text-slate-900">
                          {app.worker}
                        </div>

                        <div className="text-steel-500 text-xs mt-1">
                          {app.contractor}
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <div className="font-semibold text-indigo-700">
                          {app.po}
                        </div>

                        <div className="text-steel-500 text-xs mt-1">
                          {app.project}
                        </div>
                      </td>

                      <td className="px-6 py-5 min-w-[220px]">
                        <textarea
                          rows={2}
                          value={app.remarks}
                          onChange={(e) =>
                            updateRemarks(app.id, e.target.value)
                          }
                          placeholder="Enter HR remarks"
                          className="input-field text-sm"
                        />
                      </td>

                      <td className="px-6 py-5">
                        <button
                          onClick={() => setSelectedApplication(app)}
                          className="inline-flex items-center gap-2 rounded-lg bg-[#162f6a] px-3 py-2 text-white text-xs font-semibold hover:bg-[#1b3c84]"
                        >
                          <FileText size={14} />
                          View Full Form
                        </button>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex gap-2 flex-wrap">
                          <button
                            onClick={() => {
                              updateStatus(app.id, 'Recommended');
                              showToast(
                                'Application recommended successfully'
                              );
                            }}
                            className="bg-green-500 rounded-lg inline-flex items-center gap-2 text-white text-xs px-3 py-2 hover:bg-green-600 transition-colors"
                          >
                            <CheckCircle size={14} />
                            Recommend
                          </button>

                          <button
                            onClick={() => {
                              updateStatus(app.id, 'Hold / Reject');
                              showToast(
                                'Application kept on hold',
                                'danger'
                              );
                            }}
                            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-white text-xs font-semibold hover:bg-red-700 transition-colors"
                          >
                            <XCircle size={14} />
                            Hold / Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================
          RECOMMENDED APPLICATIONS
      ====================================================== */}
      {page === 'recommended' && (
        <div className="card p-6 space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="section-label">HR - Contract Cell Executive</p>

              <h1 className="font-display text-2xl text-navy-900">
                Recommended Pass Applications
              </h1>

              <p className="text-steel-500 mt-1">
                View and download recommended pass applications with linked
                documents.
              </p>
            </div>

            <div className="flex gap-3">
              <button className="btn-primary flex items-center gap-2">
                <Download size={16} />
                Excel / CSV
              </button>

              <button className="btn-secondary flex items-center gap-2">
                <FileText size={16} />
                PDF
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-[#162f6a] text-white uppercase text-xs">
                <tr>
                  <th className="text-left px-4 py-3">Application ID</th>
                  <th className="text-left px-4 py-3">Worker</th>
                  <th className="text-left px-4 py-3">PO</th>
                  <th className="text-left px-4 py-3">Remarks</th>
                  <th className="text-left px-4 py-3">Documents</th>
                  <th className="text-left px-4 py-3">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {recommendedRows.map((app) => (
                  <tr key={app.id} className="hover:bg-blue-50">
                    <td className="px-4 py-3">{app.id}</td>
                    <td className="px-4 py-3">{app.worker}</td>
                    <td className="px-4 py-3">{app.po}</td>
                    <td className="px-4 py-3">{app.remarks}</td>

                    <td className="px-4 py-3">
                      <button
                        onClick={() => setSelectedApplication(app)}
                        className="text-[#162f6a] text-xs font-semibold hover:underline"
                      >
                        View
                      </button>
                    </td>

                    <td className="px-4 py-3">
                      <span className="rounded-full bg-green-100 text-green-700 px-2 py-1 text-xs font-semibold">
                        Recommended
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ======================================================
          ATTENDANCE PAGE
      ====================================================== */}
      {page === 'attendance' && (
        <div className="card p-6 space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="section-label">HR - Contract Cell Executive</p>

              <h1 className="font-display text-2xl text-navy-900">
                Track Attendance Record
              </h1>

              <p className="text-steel-500 mt-1">
                View all contract labour attendance records across projects.
              </p>
            </div>

            <div className="flex gap-3">
              <button className="btn-primary flex items-center gap-2">
                <Download size={16} />
                Excel / CSV
              </button>

              <button className="btn-secondary flex items-center gap-2">
                <FileText size={16} />
                PDF
              </button>
            </div>
          </div>

          <div className="card p-5">
            <div className="relative max-w-xl">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-steel-400"
                size={18}
              />

              <input
                className="input-field pl-10"
                placeholder="Search by worker, contractor or zone..."
                value={attendanceSearch}
                onChange={(e) => setAttendanceSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-[#162f6a] text-white uppercase text-xs">
                <tr>
                  <th className="text-left px-4 py-3">Worker</th>
                  <th className="text-left px-4 py-3">Worker ID</th>
                  <th className="text-left px-4 py-3">Contractor</th>
                  <th className="text-left px-4 py-3">Date</th>
                  <th className="text-left px-4 py-3">Time In</th>
                  <th className="text-left px-4 py-3">Time Out</th>
                  <th className="text-left px-4 py-3">Zone</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredAttendance.map((row) => (
                  <tr key={row.workerId} className="hover:bg-blue-50">
                    <td className="px-4 py-3">{row.worker}</td>
                    <td className="px-4 py-3">{row.workerId}</td>
                    <td className="px-4 py-3">{row.contractor}</td>
                    <td className="px-4 py-3">{row.date}</td>
                    <td className="px-4 py-3">{row.timeIn}</td>
                    <td className="px-4 py-3">{row.timeOut}</td>
                    <td className="px-4 py-3">{row.zone}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ======================================================
          NOTIFICATIONS PAGE
      ====================================================== */}
      {page === 'notifications' && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-steel-100 bg-white p-4 text-center shadow-sm">
              <Mail className="mx-auto mb-2 text-blue-600" size={28} />

              <p className="text-sm text-steel-500">
                Email Notifications
              </p>

              <p className="text-2xl font-bold text-navy-900 mt-1">
                24
              </p>
            </div>

            <div className="rounded-xl border border-steel-100 bg-white p-4 text-center shadow-sm">
              <MessageSquare
                className="mx-auto mb-2 text-green-600"
                size={28}
              />

              <p className="text-sm text-steel-500">
                SMS Notifications
              </p>

              <p className="text-2xl font-bold text-navy-900 mt-1">
                24
              </p>
            </div>

            <div className="rounded-xl border border-steel-100 bg-white p-4 text-center shadow-sm">
              <CheckCircle
                className="mx-auto mb-2 text-emerald-600"
                size={28}
              />

              <p className="text-sm text-steel-500">Delivered</p>

              <p className="text-2xl font-bold text-navy-900 mt-1">
                {notifications.filter((n) => n.status === 'Delivered').length}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-steel-100 shadow-sm p-6 space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h1 className="font-display text-2xl text-navy-900">
                  Customized Email / SMS Notifications
                </h1>

                <p className="text-steel-500 mt-1">
                  Trigger notifications to selected contractors and track
                  delivery status.
                </p>
              </div>

              <button
                className="btn-primary flex items-center gap-2"
                onClick={sendNotification}
              >
                <Mail size={16} />
                Send Notification
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-[#162f6a] text-white uppercase text-xs">
                  <tr>
                    <th className="text-left px-4 py-3">Contractor</th>
                    <th className="text-left px-4 py-3">Channel</th>
                    <th className="text-left px-4 py-3">Subject</th>
                    <th className="text-left px-4 py-3">Status</th>
                    <th className="text-left px-4 py-3">Sent At</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {notifications.map((row, index) => (
                    <tr key={index} className="hover:bg-blue-50">
                      <td className="px-4 py-3 font-medium">
                        {row.contractor}
                      </td>

                      <td className="px-4 py-3">{row.channel}</td>

                      <td className="px-4 py-3">{row.subject}</td>

                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-semibold ${
                            row.status === 'Delivered'
                              ? 'bg-green-100 text-green-700'
                              : row.status === 'Waiting'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>

                      <td className="px-4 py-3">{row.sent}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================
          TOAST
      ====================================================== */}
      {toast.show && (
        <div className="fixed bottom-6 right-6 z-50">
          <div
            className={`flex items-center gap-3 rounded-xl px-5 py-4 shadow-2xl text-white min-w-[280px] ${
              toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle size={20} />
            ) : (
              <XCircle size={20} />
            )}

            <p className="text-sm font-semibold">{toast.message}</p>
          </div>
        </div>
      )}
    </div>
  );
}