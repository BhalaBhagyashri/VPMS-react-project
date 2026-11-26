import React, { useMemo, useState } from 'react';
import {
  Search,
  FileText,
  CheckCircle,
  XCircle,
  Download,
  ArrowLeft,
  Upload,
} from 'lucide-react';

export default function SafetyExecutive({ page = 'recommendations' }) {
  const [searchText, setSearchText] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedApplication, setSelectedApplication] = useState(null);

  const [applications, setApplications] = useState([
    {
      id: 'APP-2001',
      worker: 'Ramesh Patil',
      contractor: 'ABC Engineering',
      po: 'PO/MDL/2026/882',
      project: 'Dockyard Expansion',
      skill: 'Welder',
      status: 'Submitted',
      remarks: '',
      workerId: 'W-1001',
      trainingCourse: 'Safety Induction',
      trainingDate: '18-07-2026',
      validity: '17-07-2027',
      documents: ['Aadhaar.pdf', 'Medical.pdf', 'Photo.jpg'],
      trainingDocuments: ['safety-induction-ramesh.pdf'],
    },
    {
      id: 'APP-2002',
      worker: 'Sanjay More',
      contractor: 'XYZ Fabricators',
      po: 'PO/MDL/2026/901',
      project: 'Pipe Installation',
      skill: 'Fitter',
      status: 'Submitted',
      remarks: '',
      workerId: 'W-1002',
      trainingCourse: 'Hot Work Safety',
      trainingDate: '21-07-2026',
      validity: '20-07-2027',
      documents: ['Aadhaar.pdf', 'PoliceVerification.pdf'],
      trainingDocuments: ['hotwork-sanjay.pdf'],
    },
  ]);

  const [trainingRecords, setTrainingRecords] = useState([
    {
      id: 'TR-1001',
      worker: 'Ramesh Patil',
      workerId: 'W-1001',
      contractor: 'ABC Engineering',
      course: 'Safety Induction',
      date: '18-07-2026',
      validity: '17-07-2027',
      status: 'Completed',
      document: 'safety-induction-ramesh.pdf',
    },
  ]);

  const [uploadForm, setUploadForm] = useState({
    worker: '',
    workerId: '',
    contractor: '',
    course: 'Safety Induction',
    date: '',
    validity: '',
    document: '',
  });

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

  const recommendedApplications = useMemo(
    () => applications.filter((a) => a.status === 'Recommended'),
    [applications]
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
                  ? 'Safety verified and recommended'
                  : 'Held by Safety Executive',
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
              remarks:
                a.remarks || 'Bulk recommended by Safety Executive',
            }
          : a
      )
    );

    showToast('Selected applications recommended successfully');
    setSelectedIds([]);
  };

  const saveTrainingRecord = (e) => {
    e.preventDefault();

    setTrainingRecords([
      {
        id: `TR-${1000 + trainingRecords.length + 1}`,
        worker: uploadForm.worker,
        workerId: uploadForm.workerId,
        contractor: uploadForm.contractor,
        course: uploadForm.course,
        date: uploadForm.date || '29-07-2026',
        validity: uploadForm.validity || '28-07-2027',
        status: 'Completed',
        document: uploadForm.document || 'uploaded-training-record.pdf',
      },
      ...trainingRecords,
    ]);

    showToast('Training record uploaded successfully');

    setUploadForm({
      worker: '',
      workerId: '',
      contractor: '',
      course: 'Safety Induction',
      date: '',
      validity: '',
      document: '',
    });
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
                Safety Verification Form
              </h1>
              <p className="text-slate-500 mt-1">
                Detailed safety verification and training review.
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
                <label className="text-sm text-slate-500">Training Course</label>
                <div className="font-semibold text-slate-800 mt-1">
                  {selectedApplication.trainingCourse}
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-500">Training Date</label>
                <div className="font-semibold text-slate-800 mt-1">
                  {selectedApplication.trainingDate}
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-500">Training Validity</label>
                <div className="font-semibold text-slate-800 mt-1">
                  {selectedApplication.validity}
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-500">Current Status</label>
                <div className="font-semibold text-slate-800 mt-1">
                  {selectedApplication.status}
                </div>
              </div>
            </div>

            {/* Safety Remarks */}
            <div>
              <label className="text-sm text-slate-500">Safety Remarks</label>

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
                placeholder="Enter safety remarks"
              />
            </div>

            {/* Application Documents */}
            <div>
              <label className="text-sm text-slate-500">Application Documents</label>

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

            {/* Training Documents */}
            <div>
              <label className="text-sm text-slate-500">Training Documents</label>

              <div className="mt-3 grid sm:grid-cols-2 gap-3">
                {selectedApplication.trainingDocuments.map((doc) => (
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
                  showToast('Safety recommendation completed successfully');
                  setSelectedApplication(null);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-white font-semibold hover:bg-green-700"
              >
                <CheckCircle size={18} />
                Recommend for Pass Processing
              </button>

              <button
                onClick={() => {
                  updateStatus(selectedApplication.id, 'Rejected');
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
          DASHBOARD
      ====================================================== */}
      {page === 'dashboard' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl text-navy-900">
              <b>Safety Dashboard</b>
            </h1>
            <p className="text-steel-500 mt-1">
              Contract labour safety verification and training summary.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            <div className="card p-5">
              <p className="text-steel-500">Total Applications</p>
              <h2 className="text-3xl font-bold text-indigo-600 mt-2">
                {applications.length}
              </h2>
            </div>

            <div className="card p-5">
              <p className="text-steel-500">Recommended</p>
              <h2 className="text-3xl font-bold text-green-600 mt-2">
                {recommendedApplications.length}
              </h2>
            </div>

            <div className="card p-5">
              <p className="text-steel-500">Training Records</p>
              <h2 className="text-3xl font-bold text-blue-600 mt-2">
                {trainingRecords.length}
              </h2>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================
          SAFETY RECOMMENDATIONS
      ====================================================== */}
      {page === 'recommendations' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="section-label">Safety Executive</p>
              <h1 className="font-display text-2xl text-navy-900">
                <b>Safety Training Recommendations</b>
              </h1>
              <p className="text-steel-500 mt-1">
                Verify safety documents and recommend workers for pass
                processing after safety compliance review.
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
                      Training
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

                      <td className="px-6 py-5">
                        <div className="font-medium text-slate-800">
                          {app.trainingCourse}
                        </div>

                        <div className="text-xs text-slate-500 mt-1">
                          Valid till: {app.validity}
                        </div>
                      </td>

                      <td className="px-6 py-5 min-w-[220px]">
                        <textarea
                          rows={2}
                          value={app.remarks}
                          onChange={(e) =>
                            updateRemarks(app.id, e.target.value)
                          }
                          placeholder="Enter safety remarks"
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
                                'Safety recommendation completed'
                              );
                            }}
                            className="bg-green-500 rounded-lg inline-flex items-center gap-2 text-white text-xs px-3 py-2 hover:bg-green-600 transition-colors"
                          >
                            <CheckCircle size={14} />
                            Recommend
                          </button>

                          <button
                            onClick={() => {
                              updateStatus(app.id, 'Rejected');
                              showToast(
                                'Application kept on hold',
                                'danger'
                              );
                            }}
                            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-white text-xs font-semibold hover:bg-red-700 transition-colors"
                          >
                            <XCircle size={14} />
                            Hold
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
          TRAINING RECORDS
      ====================================================== */}
      {page === 'training' && (
        <div className="card p-6 space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="section-label">Safety Executive</p>
              <h1 className="font-display text-2xl text-navy-900">
                <b>Training Records</b>
              </h1>
              <p className="text-steel-500 mt-1">
                Upload and maintain safety training records for contract
                labour workers.
              </p>
            </div>
          </div>

          {/* Upload Form */}
          <form
            onSubmit={saveTrainingRecord}
            className="border border-slate-200 rounded-2xl p-5 bg-slate-50 space-y-4"
          >
            <div className="grid md:grid-cols-2 gap-4">
              <input
                className="input-field"
                placeholder="Worker Name"
                value={uploadForm.worker}
                onChange={(e) =>
                  setUploadForm({
                    ...uploadForm,
                    worker: e.target.value,
                  })
                }
              />

              <input
                className="input-field"
                placeholder="Worker ID"
                value={uploadForm.workerId}
                onChange={(e) =>
                  setUploadForm({
                    ...uploadForm,
                    workerId: e.target.value,
                  })
                }
              />

              <input
                className="input-field"
                placeholder="Contractor"
                value={uploadForm.contractor}
                onChange={(e) =>
                  setUploadForm({
                    ...uploadForm,
                    contractor: e.target.value,
                  })
                }
              />

              <input
                className="input-field"
                placeholder="Training Course"
                value={uploadForm.course}
                onChange={(e) =>
                  setUploadForm({
                    ...uploadForm,
                    course: e.target.value,
                  })
                }
              />

              <input
                type="date"
                className="input-field"
                value={uploadForm.date}
                onChange={(e) =>
                  setUploadForm({
                    ...uploadForm,
                    date: e.target.value,
                  })
                }
              />

              <input
                type="date"
                className="input-field"
                value={uploadForm.validity}
                onChange={(e) =>
                  setUploadForm({
                    ...uploadForm,
                    validity: e.target.value,
                  })
                }
              />
            </div>

            <input
              className="input-field"
              placeholder="Training document file name"
              value={uploadForm.document}
              onChange={(e) =>
                setUploadForm({
                  ...uploadForm,
                  document: e.target.value,
                })
              }
            />

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#162f6a] px-5 py-3 text-white font-semibold hover:bg-[#1b3c84]"
            >
              <Upload size={18} />
              Upload Training Record
            </button>
          </form>

          {/* Training Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-[#162f6a] text-white uppercase text-xs">
                <tr>
                  <th className="text-left px-4 py-3">Record ID</th>
                  <th className="text-left px-4 py-3">Worker</th>
                  <th className="text-left px-4 py-3">Worker ID</th>
                  <th className="text-left px-4 py-3">Course</th>
                  <th className="text-left px-4 py-3">Date</th>
                  <th className="text-left px-4 py-3">Valid Till</th>
                  <th className="text-left px-4 py-3">Document</th>
                  <th className="text-left px-4 py-3">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {trainingRecords.map((row) => (
                  <tr key={row.id} className="hover:bg-blue-50">
                    <td className="px-4 py-3 font-medium">{row.id}</td>
                    <td className="px-4 py-3">{row.worker}</td>
                    <td className="px-4 py-3">{row.workerId}</td>
                    <td className="px-4 py-3">{row.course}</td>
                    <td className="px-4 py-3">{row.date}</td>
                    <td className="px-4 py-3">{row.validity}</td>

                    <td className="px-4 py-3">
                      <button className="text-[#162f6a] text-xs font-semibold hover:underline">
                        {row.document}
                      </button>
                    </td>

                    <td className="px-4 py-3">
                      <span className="rounded-full bg-green-100 text-green-700 px-2 py-1 text-xs font-semibold">
                        {row.status}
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
          RECOMMENDED APPLICATIONS
      ====================================================== */}
      {page === 'recommended' && (
        <div className="card p-6 space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="section-label">Safety Executive</p>
              <h1 className="font-display text-2xl text-navy-900">
                <b>Recommended Applications</b>
              </h1>
              <p className="text-steel-500 mt-1">
                View and download safety-recommended applications.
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
                  <th className="text-left px-4 py-3">Safety Remarks</th>
                  <th className="text-left px-4 py-3">Documents</th>
                  <th className="text-left px-4 py-3">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {recommendedApplications.map((app) => (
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