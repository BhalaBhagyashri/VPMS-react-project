import React, { useEffect, useMemo, useState } from "react";
import DataTable from "../../components/common/DataTable";
import StatusBadge from "../../components/common/StatusBadge";
import QRCode from "react-qr-code";
import { WORKERS, PASS_APPLICATIONS } from "../../data/mockData";

export default function Contractor({ page }) {
  /* =========================================================
     COMMON STATE
  ========================================================= */

  const [workers, setWorkers] = useState(WORKERS || []);
  const [applications, setApplications] = useState(
    PASS_APPLICATIONS || []
  );

  /* =========================================================
     DOCUMENT STATE
  ========================================================= */

  const [uploadedDocuments, setUploadedDocuments] = useState([]);
  const [generatedForms, setGeneratedForms] = useState([]);
  const [supportingDocuments, setSupportingDocuments] = useState([]);

  /* =========================================================
     COMPANY PROFILE DOCUMENT VERSION CONTROL STATE
  ========================================================= */
  const [companyDocumentType, setCompanyDocumentType] = useState(
    "Company Registration Certificate"
  );
  const [companyDocumentFile, setCompanyDocumentFile] = useState(null);
  const [companyDocumentFileName, setCompanyDocumentFileName] = useState("");
  const [companyDocumentArchives, setCompanyDocumentArchives] = useState([
    {
      id: 1,
      name: "Company_Registration.pdf",
      version: "v3.2",
      modified: "12-Mar-2026",
      historyCount: 3,
    },
    {
      id: 2,
      name: "PAN_GST_Registration.pdf",
      version: "v2.1",
      modified: "05-Feb-2026",
      historyCount: 2,
    },
    {
      id: 3,
      name: "P&A_Capability_Dossier.pdf",
      version: "v1.0",
      modified: "20-Jan-2026",
      historyCount: 1,
    },
  ]);

  /* =========================================================
     WORKER ONBOARDING STATE
  ========================================================= */

  const [showWorkerForm, setShowWorkerForm] = useState(false);

  const emptyWorkerForm = {
    name: "",
    fatherName: "",
    motherName: "",
    sex: "",
    maritalStatus: "",
    husbandName: "",
    dob: "",
    ageYears: "",
    aadhaar: "",
    panNo: "",
    mobile: "",
    domicileState: "",

    designation: "",
    category: "",
    actualWage: "",
    eduQualification: "",
    eduDetails: "",
    po: "",

    localFlatNo: "",
    localArea: "",
    localCity: "",
    localDistrict: "",
    localState: "",
    localPin: "",

    sameAsLocal: false,

    permanentFlatNo: "",
    permanentArea: "",
    permanentCity: "",
    permanentDistrict: "",
    permanentState: "",
    permanentPin: "",

    bloodGroup: "",
    height: "",
    weight: "",
    medicalExamDate: "",
    isEsicCovered: null,

    esicNo: "",
    uhid: "",
    employerCode: "",

    wcPolicyNumber: "",
    policyIssuer: "",
    employeesCovered: "",

    pccStatus: "",
    policeStation: "",
    pccApplicationDate: "",

    previousCompany: "",
    previousPost: "",
    previousNature: "",
    previousFrom: "",
    previousTo: "",

    localOwnerContact: "",
    nativeNokContact: "",
    mumbaiContactPerson: "",

    photo: null,
    localAddressProof: null,
    ageProof: null,
    esicPolicyCopy: null,
    pccReceipt: null,
    medicalCertificate: null,
  };

  const [workerForm, setWorkerForm] = useState(emptyWorkerForm);

  /* =========================================================
     PASS APPLICATION STATE
  ========================================================= */

  const [showPassForm, setShowPassForm] = useState(false);
  const [passType, setPassType] = useState("");

  const [appForm, setAppForm] = useState({
    worker: "",
    po: "",
    remarks: "",
  });

  /* =========================================================
     PREVIEW / PAYMENT STATE
  ========================================================= */

  const [showPreview, setShowPreview] = useState(false);
  const [previewTab, setPreviewTab] = useState("appForm");
  const [previewViewed, setPreviewViewed] = useState(false);

  const [showPayment, setShowPayment] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  /* =========================================================
     OTHER STATE
  ========================================================= */

  const [showGeneratedPreview, setShowGeneratedPreview] = useState(false);

  /* =========================================================
     AGE CALCULATION
  ========================================================= */

  useEffect(() => {
    if (!workerForm.dob) {
      setWorkerForm((prev) => ({
        ...prev,
        ageYears: "",
      }));
      return;
    }

    const dob = new Date(workerForm.dob);
    const today = new Date();

    let age = today.getFullYear() - dob.getFullYear();

    const monthDifference = today.getMonth() - dob.getMonth();

    if (
      monthDifference < 0 ||
      (monthDifference === 0 &&
        today.getDate() < dob.getDate())
    ) {
      age--;
    }

    setWorkerForm((prev) => ({
      ...prev,
      ageYears: age >= 0 ? age : "",
    }));
  }, [workerForm.dob]);

  /* =========================================================
     SAME ADDRESS
  ========================================================= */

  useEffect(() => {
    if (!workerForm.sameAsLocal) return;

    setWorkerForm((prev) => ({
      ...prev,
      permanentFlatNo: prev.localFlatNo,
      permanentArea: prev.localArea,
      permanentCity: prev.localCity,
      permanentDistrict: prev.localDistrict,
      permanentState: prev.localState,
      permanentPin: prev.localPin,
    }));
  }, [
    workerForm.sameAsLocal,
    workerForm.localFlatNo,
    workerForm.localArea,
    workerForm.localCity,
    workerForm.localDistrict,
    workerForm.localState,
    workerForm.localPin,
  ]);

  /* =========================================================
     WORKER FORM HANDLER
  ========================================================= */

  const updateWorker = (field, value) => {
    setWorkerForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  /* =========================================================
     ADD WORKER
  ========================================================= */

  const addWorker = (e) => {
    e.preventDefault();

    if (
      !workerForm.name ||
      !workerForm.designation ||
      !workerForm.po ||
      !workerForm.aadhaar ||
      !workerForm.mobile
    ) {
      alert("Please complete all mandatory worker information.");
      return;
    }

    const newWorker = {
      id: `W-${10000 + workers.length + 1}`,
      name: workerForm.name,
      designation: workerForm.designation,
      po: workerForm.po,
      firm: "Vishwakarma Engg. Services",
      passType: "Temporary",
      status: "Pending",

      fatherName: workerForm.fatherName,
      motherName: workerForm.motherName,
      sex: workerForm.sex,
      maritalStatus: workerForm.maritalStatus,
      dob: workerForm.dob,
      aadhaar: workerForm.aadhaar,
      mobile: workerForm.mobile,
      category: workerForm.category,
      bloodGroup: workerForm.bloodGroup,
    };

    setWorkers((prev) => [newWorker, ...prev]);

    setWorkerForm(emptyWorkerForm);
    setShowWorkerForm(false);

    alert(
      `Labourer ${newWorker.name} registered successfully.\nWorker ID: ${newWorker.id}`
    );
  };

  /* =========================================================
     DOCUMENT UPLOAD
  ========================================================= */

  const handleDocumentUpload = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const newFile = {
      id: Date.now(),
      name: file.name,
      size: file.size,
      type: file.type,
      url: URL.createObjectURL(file),
    };

    setUploadedDocuments((prev) => [
      ...prev,
      newFile,
    ]);

    e.target.value = "";
  };

  const deleteDocument = (id) => {
    setUploadedDocuments((prev) =>
      prev.filter((file) => file.id !== id)
    );
  };

  /* =========================================================
     COMPANY DOCUMENT VERSION HANDLERS
  ========================================================= */
  const handleCompanyDocumentChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setCompanyDocumentFile(file);
    setCompanyDocumentFileName(file.name);
    e.target.value = "";
  };

  const uploadCompanyDocumentVersion = () => {
    if (!companyDocumentFile) {
      alert("Please choose a document file first.");
      return;
    }

    const extension =
      companyDocumentFile.name.includes(".")
        ? companyDocumentFile.name.substring(
            companyDocumentFile.name.lastIndexOf(".")
          )
        : "";

    const baseName = companyDocumentType
      .replace(/&/g, "and")
      .replace(/[^a-zA-Z0-9]+/g, "_")
      .replace(/^_|_$/g, "");

    setCompanyDocumentArchives((prev) => {
      const existing = prev.find(
        (item) => item.documentType === companyDocumentType
      );

      if (existing) {
        const currentVersion = parseFloat(
          String(existing.version).replace("v", "")
        ) || 1;
        const nextVersion = (currentVersion + 0.1).toFixed(1);

        return prev.map((item) =>
          item.id === existing.id
            ? {
                ...item,
                name: `${baseName}${extension || ".pdf"}`,
                version: `v${nextVersion}`,
                modified: new Date().toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                }),
                historyCount: item.historyCount + 1,
              }
            : item
        );
      }

      return [
        ...prev,
        {
          id: Date.now(),
          documentType: companyDocumentType,
          name: `${baseName}${extension || ".pdf"}`,
          version: "v1.0",
          modified: new Date().toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
          historyCount: 1,
        },
      ];
    });

    setCompanyDocumentFile(null);
    setCompanyDocumentFileName("");

    alert("Document Version Updated Successfully");
  };

  /* =========================================================
     GENERATED FORM UPLOAD
  ========================================================= */

  const handleFormUpload = (formName, e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const newFile = {
      id: Date.now(),
      type: formName,
      name: file.name,
      url: URL.createObjectURL(file),
    };

    setGeneratedForms((prev) => [
      ...prev,
      newFile,
    ]);

    e.target.value = "";
  };

  const deleteGeneratedForm = (id) => {
    setGeneratedForms((prev) =>
      prev.filter((file) => file.id !== id)
    );
  };

  /* =========================================================
     SUPPORTING DOCUMENTS
  ========================================================= */

  const handleSupportingDocuments = (e) => {
    const files = Array.from(e.target.files || []);

    if (!files.length) return;

    const newFiles = files.map((file) => ({
      id: `${file.name}-${file.lastModified}-${Math.random()}`,
      name: file.name,
      size: file.size,
      type: file.type,
      file,
      url: URL.createObjectURL(file),
    }));

    setSupportingDocuments((prev) => [
      ...prev,
      ...newFiles,
    ]);

    e.target.value = "";
  };

  const removeSupportingDocument = (id) => {
    setSupportingDocuments((prev) =>
      prev.filter((file) => file.id !== id)
    );
  };

  /* =========================================================
     PASS TYPE
  ========================================================= */

  const getPassTypeLabel = (type = passType) => {
    switch (type) {
      case "Temporary":
        return "New Temporary Pass";

      case "Permanent":
        return "New Permanent Pass";

      case "Renewal":
        return "Temporary Renewal Pass";

      case "Proprietor":
        return "Permanent Renewal Pass";

      default:
        return "Pass Application";
    }
  };

  /* =========================================================
     PASS FORM VALIDATION
  ========================================================= */

  const isPassFormComplete = useMemo(() => {
    return Boolean(
      passType &&
        appForm.po.trim() !== "" &&
        appForm.worker.trim() !== "" &&
        supportingDocuments.length > 0
    );
  }, [
    passType,
    appForm.po,
    appForm.worker,
    supportingDocuments,
  ]);

  /* =========================================================
     PREVIEW HELPERS
  ========================================================= */
  const getPreviewWorker = () =>
    workers.find((w) => w.name === appForm.worker) || {};

  const getPreviewPoDetails = () => {
    const [po, ...description] = (appForm.po || "").split(" | ");
    return {
      po: po || appForm.po || "PO/MDL/2026/882",
      description: description.join(" | ") || "Supply & Fabrication Works",
      validity: "30-Sep-2026",
    };
  };

  const openPreview = () => {
    if (!passType) {
      alert("Please select a Pass Workflow Stream.");
      return;
    }

    if (!appForm.po.trim()) {
      alert("Please enter the Purchase Order.");
      return;
    }

    if (!appForm.worker.trim()) {
      alert("Please select an onboarded labourer.");
      return;
    }

    if (supportingDocuments.length === 0) {
      alert("Please upload at least one supporting document.");
      return;
    }

    // New passes open the Application Form first; renewal passes open Labour Challan.
    setPreviewTab(passType === "Renewal" || passType === "Proprietor" ? "labourChallan" : "appForm");
    setPreviewViewed(true);
    setShowPreview(true);
  };


  /* =========================================================
     SUBMIT APPLICATION
  ========================================================= */

  const submitApplication = (e) => {
    e.preventDefault();

    if (!isPassFormComplete) {
      alert(
        "Please complete all required information before continuing."
      );
      return;
    }

    if (!previewViewed) {
      alert(
        "Please preview the generated application before submission."
      );
      return;
    }

    setShowPayment(true);
  };
const [complianceFile, setComplianceFile] = useState(null);
const [selectedComplianceHead, setSelectedComplianceHead] = useState("");

const [attendancePO, setAttendancePO] = useState("");
const [attendanceMonth, setAttendanceMonth] = useState("May 2026");

const purchaseOrders = [
  { id: "PO-2026-001" },
  { id: "PO-2026-002" },
  { id: "PO-2026-003" },
];

const statutoryCompliance = [
  {
    head: "Minimum Wages",
    mandate: "Skill-wise Rate Declaration",
    status: "Verified",
  },
  {
    head: "WC Policy",
    mandate: "Non-ESIC Covered Workforce",
    status: "Active",
  },
  {
    head: "Labour License",
    mandate: "Mandatory (>20 Workers deployed)",
    status: "License Uploaded",
  },
  {
    head: "PF Exemption Tab",
    mandate: "Form-11 Exemption Declarations",
    status: "01 Pending Form-11",
  },
  {
    head: "Contract Labour (R&A) Act",
    mandate: "Muster Roll - Form XXVI",
    status: "Verified",
  },
];

const handleComplianceUpload = () => {
  if (!selectedComplianceHead) {
    alert("Please select a statutory compliance head.");
    return;
  }

  if (!complianceFile) {
    alert("Please choose a compliance file.");
    return;
  }

  alert("Compliance Head Document Uploaded Successfully.");

  setComplianceFile(null);
  setSelectedComplianceHead("");
};

const downloadAttendanceExcel = () => {
  const csv = [
    [
      "Roster Worker",
      "Timestamp In",
      "Timestamp Out",
      "Total Duty Hours",
    ],
    [
      "Ramesh Kumar",
      "19-May-2026 08:02:11 AM",
      "19-May-2026 05:14:22 PM",
      "09 Hrs 12 Min",
    ],
  ]
    .map((row) => row.join(","))
    .join("\n");

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "attendance.xlsx.csv";
  link.click();

  URL.revokeObjectURL(url);
};
const attendanceRecords = [
  {
    worker: "Rajesh Kumar",
    po: "PO-2026-001",
    date: "22-07-2026",
    month: "May 2026",
    shift: "General",
    inTime: "08:00 AM",
    outTime: "05:00 PM",
    hours: "9:00",
    status: "Present",
  },
  {
    worker: "Suresh Patil",
    po: "PO-2026-002",
    date: "22-07-2026",
    month: "May 2026",
    shift: "General",
    inTime: "--",
    outTime: "--",
    hours: "0",
    status: "Absent",
  },
  {
    worker: "Vijay Singh",
    po: "PO-2026-003",
    date: "22-07-2026",
    month: "May 2026",
    shift: "Morning",
    inTime: "09:05 AM",
    outTime: "05:15 PM",
    hours: "8:10",
    status: "Late",
  },
];
const filteredAttendance = attendanceRecords.filter((record) => {
  const matchesPO =
    !attendancePO || record.po === attendancePO;

  const matchesMonth =
    !attendanceMonth || record.month === attendanceMonth;

  return matchesPO && matchesMonth;
});
  /* =========================================================
     PAYMENT
  ========================================================= */

  const processPayment = () => {
    setPaymentProcessing(true);

    setTimeout(() => {
      const newApplication = {
        id: `APP-${58000 + applications.length + 1}`,
        worker: appForm.worker,
        po: appForm.po,
        type: getPassTypeLabel(),
        remarks: appForm.remarks || "No remarks",
        updated: new Date().toLocaleString("en-IN"),
        status: "Submitted",
      };

      setApplications((prev) => [
        newApplication,
        ...prev,
      ]);

      setPaymentProcessing(false);
      setPaymentSuccess(true);

      setTimeout(() => {
        setShowPayment(false);
        setPaymentSuccess(false);
        setShowPassForm(false);
        setShowPreview(false);
        setPreviewViewed(false);

        setPassType("");

        setAppForm({
          worker: "",
          po: "",
          remarks: "",
        });

        setSupportingDocuments([]);

        alert(
          `Application ${newApplication.id} submitted successfully.\n\nPayment completed successfully.`
        );
      }, 1800);
    }, 1800);
  };

  /* =========================================================
     PRINT PASS
  ========================================================= */

  const printPass = () => {
    const passElement =
      document.getElementById("pass-001");

    if (!passElement) return;

    const pass = passElement.outerHTML;

    const styles = Array.from(
      document.querySelectorAll(
        'link[rel="stylesheet"], style'
      )
    )
      .map((node) => node.outerHTML)
      .join("");

    const printWindow = window.open(
      "",
      "_blank",
      "width=900,height=850"
    );

    if (!printWindow) {
      alert(
        "Please allow pop-ups in your browser to print the pass."
      );
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Vendor e-Pass</title>

          ${styles}

          <style>
            @page {
              margin: 10mm;
            }

            html,
            body {
              margin: 0;
              padding: 20px;
              display: flex;
              justify-content: center;
              align-items: flex-start;
              background: #ffffff !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }

            #pass-001 {
              width: 18rem !important;
              overflow: hidden;
              border-radius: 12px !important;
              box-shadow: none !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }

            #pass-001 * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }

            .bg-blue-900 {
              background: #1e3a8a !important;
              color: #ffffff !important;
            }

            .text-white {
              color: #ffffff !important;
            }

            .text-green-600 {
              color: #16a34a !important;
            }

            .border {
              border: 1px solid #d1d5db !important;
            }

            .shadow-md {
              box-shadow: none !important;
            }
          </style>
        </head>

        <body>

          ${pass}

          <script>
            window.onload = function () {
              window.focus();

              setTimeout(function () {
                window.print();
              }, 300);

              window.onafterprint = function () {
                window.close();
              };
            };
          </script>

        </body>
      </html>
    `);

    printWindow.document.close();
  };

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="space-y-6">

      {/* =====================================================
          CONTRACT LABOUR ONBOARDING
      ===================================================== */}

      {page === "labour" && (
        showWorkerForm ? (

          <div className="card p-8 bg-white rounded-2xl shadow-xl border border-slate-200">

            {/* HEADER */}

            <div className="flex justify-between items-center border-b pb-6 mb-8">

              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
                  Contractor
                </p>

                <h1 className="font-display text-3xl text-slate-800 mt-2">
                  Labour Onboarding Profile Form
                </h1>

                <p className="text-slate-500 mt-2">
                  Register a new contract labour worker with statutory details.
                </p>
              </div>

              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setShowWorkerForm(false);
                  setWorkerForm(emptyWorkerForm);
                }}
              >
                ← Back
              </button>

            </div>

            <form
              onSubmit={addWorker}
              className="space-y-10"
            >

              {/* =================================================
                  SECTION A
              ================================================= */}

              <div>

                <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest border-b pb-2 mb-6">
                  A. Basic Employee Bio-Data Information
                </h3>

                <div className="grid md:grid-cols-3 gap-6">

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Name of Labour
                      <span className="text-red-500">*</span>
                    </label>

                    <input
                      className="input-field"
                      value={workerForm.name}
                      onChange={(e) =>
                        updateWorker(
                          "name",
                          e.target.value
                        )
                      }
                      placeholder="Enter Full Name"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Father's Name
                      <span className="text-red-500">*</span>
                    </label>

                    <input
                      className="input-field"
                      value={workerForm.fatherName}
                      onChange={(e) =>
                        updateWorker(
                          "fatherName",
                          e.target.value
                        )
                      }
                      placeholder="Father Name"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Mother's Name
                      <span className="text-red-500">*</span>
                    </label>

                    <input
                      className="input-field"
                      value={workerForm.motherName}
                      onChange={(e) =>
                        updateWorker(
                          "motherName",
                          e.target.value
                        )
                      }
                      placeholder="Mother Name"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Sex
                      <span className="text-red-500">*</span>
                    </label>

                    <select
                      className="input-field"
                      value={workerForm.sex}
                      onChange={(e) =>
                        updateWorker(
                          "sex",
                          e.target.value
                        )
                      }
                      required
                    >
                      <option value="">
                        Select
                      </option>
                      <option>Male</option>
                      <option>Female</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Marital Status
                      <span className="text-red-500">*</span>
                    </label>

                    <select
                      className="input-field"
                      value={workerForm.maritalStatus}
                      onChange={(e) =>
                        updateWorker(
                          "maritalStatus",
                          e.target.value
                        )
                      }
                      required
                    >
                      <option value="">
                        Select
                      </option>
                      <option>Married</option>
                      <option>Unmarried</option>
                      <option>Divorcee</option>
                      <option>Widower</option>
                    </select>
                  </div>

                  {workerForm.sex === "Female" &&
                    workerForm.maritalStatus ===
                      "Married" && (

                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Husband's Name
                        </label>

                        <input
                          className="input-field"
                          value={workerForm.husbandName}
                          onChange={(e) =>
                            updateWorker(
                              "husbandName",
                              e.target.value
                            )
                          }
                          placeholder="Husband Name"
                        />
                      </div>
                    )}

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Date of Birth
                      <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="date"
                      className="input-field"
                      value={workerForm.dob}
                      onChange={(e) =>
                        updateWorker(
                          "dob",
                          e.target.value
                        )
                      }
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Age (Years)
                    </label>

                    <input
                      className="input-field bg-slate-100"
                      value={workerForm.ageYears}
                      readOnly
                      placeholder="Auto Calculated"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Aadhaar Number
                      <span className="text-red-500">*</span>
                    </label>

                    <input
                      className="input-field"
                      value={workerForm.aadhaar}
                      maxLength={12}
                      inputMode="numeric"
                      pattern="[0-9]{12}"
                      onChange={(e) =>
                        updateWorker(
                          "aadhaar",
                          e.target.value.replace(
                            /\D/g,
                            ""
                          )
                        )
                      }
                      placeholder="12 Digit Aadhaar"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      PAN Number
                    </label>

                    <input
                      className="input-field uppercase"
                      value={workerForm.panNo}
                      maxLength={10}
                      onChange={(e) =>
                        updateWorker(
                          "panNo",
                          e.target.value.toUpperCase()
                        )
                      }
                      placeholder="ABCDE1234F"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Mobile Number
                      <span className="text-red-500">*</span>
                    </label>

                    <input
                      className="input-field"
                      value={workerForm.mobile}
                      maxLength={10}
                      inputMode="numeric"
                      pattern="[0-9]{10}"
                      onChange={(e) =>
                        updateWorker(
                          "mobile",
                          e.target.value.replace(
                            /\D/g,
                            ""
                          )
                        )
                      }
                      placeholder="9876543210"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Domicile State
                      <span className="text-red-500">*</span>
                    </label>

                    <select
                      className="input-field"
                      value={workerForm.domicileState}
                      onChange={(e) =>
                        updateWorker(
                          "domicileState",
                          e.target.value
                        )
                      }
                      required
                    >
                      <option value="">
                        Select State
                      </option>
                      <option>Maharashtra</option>
                      <option>Karnataka</option>
                      <option>Tamil Nadu</option>
                      <option>Gujarat</option>
                      <option>Andhra Pradesh</option>
                      <option>Other</option>
                    </select>
                  </div>

                </div>
              </div>

              {/* =================================================
                  SECTION B
              ================================================= */}

              <div>

                <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest border-b pb-2 mb-6">
                  B. Skill Classification & PO Mapping
                </h3>

                <div className="grid md:grid-cols-3 gap-6">

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Designation
                      <span className="text-red-500">*</span>
                    </label>

                    <input
                      className="input-field"
                      value={workerForm.designation}
                      onChange={(e) =>
                        updateWorker(
                          "designation",
                          e.target.value
                        )
                      }
                      placeholder="Welder / Fitter"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Category of Worker
                      <span className="text-red-500">*</span>
                    </label>

                    <select
                      className="input-field"
                      value={workerForm.category}
                      onChange={(e) =>
                        updateWorker(
                          "category",
                          e.target.value
                        )
                      }
                      required
                    >
                      <option value="">
                        Select Category
                      </option>
                      <option>Unskilled</option>
                      <option>Semi Skilled</option>
                      <option>Skilled</option>
                      <option>Highly Skilled</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Applicable Minimum Wage (₹/Day)
                    </label>

                    <input
                      type="number"
                      className="input-field"
                      value={workerForm.actualWage}
                      onChange={(e) =>
                        updateWorker(
                          "actualWage",
                          e.target.value
                        )
                      }
                      placeholder="Enter Wage"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Educational Qualification
                      <span className="text-red-500">*</span>
                    </label>

                    <select
                      className="input-field"
                      value={workerForm.eduQualification}
                      onChange={(e) =>
                        updateWorker(
                          "eduQualification",
                          e.target.value
                        )
                      }
                      required
                    >
                      <option value="">
                        Select
                      </option>
                      <option>Xth</option>
                      <option>XIIth</option>
                      <option>ITI</option>
                      <option>Diploma</option>
                      <option>Graduation</option>
                      <option>Post Graduation</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-2">
                      Education Details / Trade
                    </label>

                    <input
                      className="input-field"
                      value={workerForm.eduDetails}
                      onChange={(e) =>
                        updateWorker(
                          "eduDetails",
                          e.target.value
                        )
                      }
                      placeholder="ITI Fitter / Diploma Mechanical etc."
                    />
                  </div>

                  <div className="md:col-span-3">
                    <label className="block text-sm font-medium mb-2">
                      Purchase Order
                      <span className="text-red-500">*</span>
                    </label>

                    <input
                      className="input-field"
                      value={workerForm.po}
                      onChange={(e) =>
                        updateWorker(
                          "po",
                          e.target.value
                        )
                      }
                      placeholder="PO-2026-00114"
                      required
                    />
                  </div>

                </div>
              </div>

              {/* =================================================
                  SECTION C
              ================================================= */}

              <div>

                <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest border-b pb-2 mb-6">
                  C. Local Address Details
                </h3>

                <div className="grid md:grid-cols-3 gap-6">

                  {[
                    ["localFlatNo", "Flat / House No."],
                    ["localArea", "Area / Street"],
                    ["localCity", "City"],
                    ["localDistrict", "District"],
                    ["localState", "State"],
                    ["localPin", "PIN Code"],
                  ].map(([field, label]) => (

                    <div key={field}>

                      <label className="block text-sm font-medium mb-2">
                        {label}
                      </label>

                      <input
                        className="input-field"
                        value={workerForm[field]}
                        maxLength={
                          field === "localPin"
                            ? 6
                            : undefined
                        }
                        onChange={(e) =>
                          updateWorker(
                            field,
                            e.target.value
                          )
                        }
                        placeholder={label}
                      />

                    </div>

                  ))}

                </div>
              </div>

              {/* =================================================
                  PERMANENT ADDRESS
              ================================================= */}

              <div className="space-y-5">

                <div className="flex items-center gap-3">

                  <input
                    type="checkbox"
                    checked={
                      workerForm.sameAsLocal
                    }
                    onChange={(e) =>
                      updateWorker(
                        "sameAsLocal",
                        e.target.checked
                      )
                    }
                    className="h-4 w-4"
                  />

                  <label className="text-sm font-medium">
                    Permanent address same as local address
                  </label>

                </div>

                <div className="grid md:grid-cols-3 gap-6">

                  {[
                    [
                      "permanentFlatNo",
                      "Permanent Flat / House No.",
                    ],
                    [
                      "permanentArea",
                      "Permanent Area",
                    ],
                    [
                      "permanentCity",
                      "Permanent City",
                    ],
                    [
                      "permanentDistrict",
                      "Permanent District",
                    ],
                    [
                      "permanentState",
                      "Permanent State",
                    ],
                    [
                      "permanentPin",
                      "Permanent PIN",
                    ],
                  ].map(([field, label]) => (

                    <div key={field}>

                      <label className="block text-sm font-medium mb-2">
                        {label}
                      </label>

                      <input
                        className={`input-field ${
                          workerForm.sameAsLocal
                            ? "bg-slate-100"
                            : ""
                        }`}
                        value={workerForm[field]}
                        readOnly={
                          workerForm.sameAsLocal
                        }
                        onChange={(e) =>
                          updateWorker(
                            field,
                            e.target.value
                          )
                        }
                        placeholder={label}
                      />

                    </div>

                  ))}

                </div>
              </div>

              {/* =================================================
                  SECTION D
              ================================================= */}

              <div>

                <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest border-b pb-2 mb-6">
                  D. Medical & Statutory Information
                </h3>

                <div className="grid md:grid-cols-4 gap-6">

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Blood Group
                      <span className="text-red-500">*</span>
                    </label>

                    <select
                      className="input-field"
                      value={workerForm.bloodGroup}
                      onChange={(e) =>
                        updateWorker(
                          "bloodGroup",
                          e.target.value
                        )
                      }
                      required
                    >
                      <option value="">
                        Select
                      </option>
                      <option>A+</option>
                      <option>A-</option>
                      <option>B+</option>
                      <option>B-</option>
                      <option>O+</option>
                      <option>O-</option>
                      <option>AB+</option>
                      <option>AB-</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Height (cm)
                    </label>

                    <input
                      type="number"
                      className="input-field"
                      value={workerForm.height}
                      onChange={(e) =>
                        updateWorker(
                          "height",
                          e.target.value
                        )
                      }
                      placeholder="172"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Weight (kg)
                    </label>

                    <input
                      type="number"
                      className="input-field"
                      value={workerForm.weight}
                      onChange={(e) =>
                        updateWorker(
                          "weight",
                          e.target.value
                        )
                      }
                      placeholder="68"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Medical Exam Date
                    </label>

                    <input
                      type="date"
                      className="input-field"
                      value={
                        workerForm.medicalExamDate
                      }
                      onChange={(e) =>
                        updateWorker(
                          "medicalExamDate",
                          e.target.value
                        )
                      }
                    />
                  </div>

                </div>

                <div className="mt-6 p-4 border rounded-xl bg-slate-50">

                  <label className="block text-sm font-medium mb-3">
                    ESIC Covered?
                  </label>

                  <div className="flex gap-6 text-sm">

                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={
                          workerForm.isEsicCovered ===
                          true
                        }
                        onChange={() =>
                          updateWorker(
                            "isEsicCovered",
                            true
                          )
                        }
                      />
                      Yes
                    </label>

                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={
                          workerForm.isEsicCovered ===
                          false
                        }
                        onChange={() =>
                          updateWorker(
                            "isEsicCovered",
                            false
                          )
                        }
                      />
                      No
                    </label>

                  </div>

                  {workerForm.isEsicCovered ===
                  true ? (

                    <div className="grid md:grid-cols-3 gap-4 mt-4">

                      <input
                        className="input-field"
                        placeholder="ESIC No."
                        value={workerForm.esicNo}
                        onChange={(e) =>
                          updateWorker(
                            "esicNo",
                            e.target.value
                          )
                        }
                      />

                      <input
                        className="input-field"
                        placeholder="UHID"
                        value={workerForm.uhid}
                        onChange={(e) =>
                          updateWorker(
                            "uhid",
                            e.target.value
                          )
                        }
                      />

                      <input
                        className="input-field"
                        placeholder="Employer Code"
                        value={
                          workerForm.employerCode
                        }
                        onChange={(e) =>
                          updateWorker(
                            "employerCode",
                            e.target.value
                          )
                        }
                      />

                    </div>

                  ) : workerForm.isEsicCovered ===
                    false ? (

                    <div className="grid md:grid-cols-3 gap-4 mt-4">

                      <input
                        className="input-field"
                        placeholder="WC Policy Number"
                        value={
                          workerForm.wcPolicyNumber
                        }
                        onChange={(e) =>
                          updateWorker(
                            "wcPolicyNumber",
                            e.target.value
                          )
                        }
                      />

                      <input
                        className="input-field"
                        placeholder="Policy Issuer"
                        value={
                          workerForm.policyIssuer
                        }
                        onChange={(e) =>
                          updateWorker(
                            "policyIssuer",
                            e.target.value
                          )
                        }
                      />

                      <input
                        className="input-field"
                        placeholder="Employees Covered"
                        value={
                          workerForm.employeesCovered
                        }
                        onChange={(e) =>
                          updateWorker(
                            "employeesCovered",
                            e.target.value
                          )
                        }
                      />

                    </div>

                  ) : null}

                </div>
              </div>

              {/* =================================================
                  SECTION E
              ================================================= */}

              <div>

                <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest border-b pb-2 mb-6">
                  E. Police Verification Details
                </h3>

                <div className="grid md:grid-cols-3 gap-6">

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      PCC Status
                    </label>

                    <select
                      className="input-field"
                      value={workerForm.pccStatus}
                      onChange={(e) =>
                        updateWorker(
                          "pccStatus",
                          e.target.value
                        )
                      }
                    >
                      <option value="">
                        Select
                      </option>
                      <option>Valid PCC</option>
                      <option>
                        Application Submitted
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Police Station
                    </label>

                    <input
                      className="input-field"
                      value={
                        workerForm.policeStation
                      }
                      onChange={(e) =>
                        updateWorker(
                          "policeStation",
                          e.target.value
                        )
                      }
                      placeholder="Police Station Name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Application Date
                    </label>

                    <input
                      type="date"
                      className="input-field"
                      value={
                        workerForm.pccApplicationDate
                      }
                      onChange={(e) =>
                        updateWorker(
                          "pccApplicationDate",
                          e.target.value
                        )
                      }
                    />
                  </div>

                </div>
              </div>

              {/* =================================================
                  SECTION F
              ================================================= */}

              <div>

                <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest border-b pb-2 mb-6">
                  F. Previous Employment History
                </h3>

                <div className="grid md:grid-cols-5 gap-4 p-4 border rounded-xl bg-slate-50">

                  <input
                    className="input-field"
                    placeholder="Company Name"
                    value={
                      workerForm.previousCompany
                    }
                    onChange={(e) =>
                      updateWorker(
                        "previousCompany",
                        e.target.value
                      )
                    }
                  />

                  <input
                    className="input-field"
                    placeholder="Post / Role"
                    value={
                      workerForm.previousPost
                    }
                    onChange={(e) =>
                      updateWorker(
                        "previousPost",
                        e.target.value
                      )
                    }
                  />

                  <input
                    className="input-field"
                    placeholder="Nature of Job"
                    value={
                      workerForm.previousNature
                    }
                    onChange={(e) =>
                      updateWorker(
                        "previousNature",
                        e.target.value
                      )
                    }
                  />

                  <input
                    type="date"
                    className="input-field"
                    value={
                      workerForm.previousFrom
                    }
                    onChange={(e) =>
                      updateWorker(
                        "previousFrom",
                        e.target.value
                      )
                    }
                  />

                  <input
                    type="date"
                    className="input-field"
                    value={
                      workerForm.previousTo
                    }
                    onChange={(e) =>
                      updateWorker(
                        "previousTo",
                        e.target.value
                      )
                    }
                  />

                </div>
              </div>

              {/* =================================================
                  SECTION G
              ================================================= */}

              <div>

                <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest border-b pb-2 mb-6">
                  G. Emergency Contact Details
                </h3>

                <div className="grid md:grid-cols-3 gap-6">

                  <input
                    className="input-field"
                    placeholder="Local Owner Contact"
                    value={
                      workerForm.localOwnerContact
                    }
                    onChange={(e) =>
                      updateWorker(
                        "localOwnerContact",
                        e.target.value
                      )
                    }
                  />

                  <input
                    className="input-field"
                    placeholder="Native NOK Contact"
                    value={
                      workerForm.nativeNokContact
                    }
                    onChange={(e) =>
                      updateWorker(
                        "nativeNokContact",
                        e.target.value
                      )
                    }
                  />

                  <input
                    className="input-field"
                    placeholder="Mumbai Contact Person"
                    value={
                      workerForm.mumbaiContactPerson
                    }
                    onChange={(e) =>
                      updateWorker(
                        "mumbaiContactPerson",
                        e.target.value
                      )
                    }
                  />

                </div>
              </div>

              {/* =================================================
                  SECTION H
              ================================================= */}

              <div>

                <div className="flex justify-between items-center border-b pb-2 mb-4">

                  <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest">
                    H. Individual Employee Uploads
                  </h3>

                  <span className="text-[11px] bg-red-100 text-red-700 px-2 py-1 rounded font-semibold">
                    Upload per employee
                  </span>

                </div>

                <div className="grid md:grid-cols-2 gap-5">

                  {[
                    [
                      "photo",
                      "Passport Size Photo",
                      ".jpg,.jpeg",
                    ],
                    [
                      "localAddressProof",
                      "Local Address Proof",
                      ".pdf",
                    ],
                    [
                      "ageProof",
                      "Age Proof",
                      ".pdf",
                    ],
                    [
                      "esicPolicyCopy",
                      "ESIC / WC Policy Copy",
                      ".pdf",
                    ],
                    [
                      "pccReceipt",
                      "PCC / PVR Receipt",
                      ".pdf",
                    ],
                    [
                      "medicalCertificate",
                      "Medical Fitness Certificate",
                      ".pdf",
                    ],
                  ].map(
                    ([field, label, accept]) => (

                      <div
                        key={field}
                        className="p-4 border rounded-xl bg-slate-50"
                      >

                        <label className="block text-sm font-medium mb-2">
                          {label}
                        </label>

                        <input
                          type="file"
                          accept={accept}
                          className="input-field"
                          onChange={(e) =>
                            updateWorker(
                              field,
                              e.target.files?.[0] ||
                                null
                            )
                          }
                        />

                        {workerForm[field] && (
                          <p className="text-xs text-green-600 mt-2">
                            ✓{" "}
                            {
                              workerForm[field]
                                .name
                            }
                          </p>
                        )}

                      </div>

                    )
                  )}

                </div>
              </div>

              {/* =================================================
                  ACTIONS
              ================================================= */}

              <div className="pt-6 border-t flex justify-end gap-4">

                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setShowWorkerForm(false);
                    setWorkerForm(emptyWorkerForm);
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn-primary px-8"
                >
                  Save Parameters & Register Labourer
                </button>

              </div>

            </form>
          </div>

        ) : (

          <div className="space-y-5">

            <div className="flex items-center justify-between">

              <div>
                <h1 className="font-display text-2xl text-navy-900">
                  <b>Contract Labour Onboarding</b>
                </h1>

                <p className="text-steel-500 mt-1">
                  Register and manage contract labourers.
                </p>
              </div>

              <button
                className="btn-primary"
                onClick={() =>
                  setShowWorkerForm(true)
                }
              >
                + Onboard Worker
              </button>

            </div>

            <DataTable
              filename="contract-labour.csv"
              columns={[
                {
                  key: "id",
                  label: "Worker ID",
                },
                {
                  key: "name",
                  label: "Worker Name",
                },
                {
                  key: "designation",
                  label: "Designation",
                },
                {
                  key: "po",
                  label: "Purchase Order",
                },
                {
                  key: "passType",
                  label: "Pass Type",
                },
                {
                  key: "status",
                  label: "Status",
                  badge: true,
                },
              ]}
              rows={workers}
            />

          </div>
        )
      )}

      {/* =====================================================
          PASS APPLICATION
      ===================================================== */}

      {page === "pass" && (
        showPassForm ? (

          <div className="min-h-screen bg-slate-50 p-4 md:p-6">

            <div className="max-w-5xl mx-auto space-y-6">

              {/* HEADER */}

              <div className="flex items-center gap-4">

                <button
                  type="button"
                  onClick={() => {
                    setShowPassForm(false);
                    setPreviewViewed(false);
                  }}
                  className="p-2 bg-white border rounded-lg text-slate-600 hover:bg-slate-50"
                >
                  ←
                </button>

                <div>

                  <p className="text-xs uppercase tracking-widest text-blue-600 font-bold">
                    Contractor Portal
                  </p>

                  <h2 className="text-2xl font-bold text-slate-800">
                    New Gate Entry Clearance Portal
                  </h2>

                  <p className="text-slate-500 text-sm">
                    Complete the required information, preview the generated
                    application, and submit the request.
                  </p>

                </div>

              </div>

              {/* =================================================
                  FORM
              ================================================= */}

              <form
                onSubmit={submitApplication}
                className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 md:p-8 space-y-8"
              >
      {/* PROGRESS */}

                  <div className="mt-5">

                    <div className="flex justify-between text-xs mb-2">

                      <span className="text-slate-500">
                        Application Progress
                      </span>

                      <span className="font-semibold text-blue-600">
                        {previewViewed
                          ? "100%"
                          : isPassFormComplete
                          ? "80%"
                          : "50%"}
                      </span>

                    </div>

                    <div className="h-2 bg-slate-200 rounded-full overflow-hidden">

                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          previewViewed
                            ? "w-full bg-green-500"
                            : isPassFormComplete
                            ? "w-4/5 bg-blue-600"
                            : "w-1/2 bg-amber-500"
                        }`}
                      />

                    </div>

                  </div>
      
<div className="border rounded-2xl p-6 bg-slate-50 border-slate-200 space-y-5">

  <div className="flex items-center justify-between flex-wrap gap-2">
    <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
      Step 2: Connect Active Purchase Order & Map Labourers
    </h3>
  </div>

  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

    {/* PO DROPDOWN */}
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-2">
        Select Valid Contract PO
      </label>

      <select
        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        value={appForm.po}
        onChange={(e) =>
          setAppForm({ ...appForm, po: e.target.value })
        }
      >
        <option value="">Select Purchase Order</option>
        <option value="PO/MDL/2025/411 | Hull Fabrication Work Phase 2">
          PO/MDL/2025/411 | Hull Fabrication Work Phase 2
        </option>
        <option value="PO/MDL/2025/422 | Pipe Installation Package">
          PO/MDL/2025/422 | Pipe Installation Package
        </option>
        <option value="PO/MDL/2025/437 | Electrical Cabling Works">
          PO/MDL/2025/437 | Electrical Cabling Works
        </option>
      </select>
    </div>

    {/* CONTRACT END DATE */}
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-2">
        PO Status Expiry Horizon
      </label>

      <div className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 flex items-center justify-between text-sm">
        <span className="text-slate-500">Contract End Date:</span>
        <span className="font-semibold text-slate-800">30-Sep-2026</span>
      </div>
    </div>

  </div>

  {/* LABOURER LIST */}
  <div className="border border-slate-200 rounded-2xl bg-white p-4 space-y-3">

    <div className="flex items-center justify-between flex-wrap gap-2">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
        Select Onboarded Labourers To Map *
      </p>

      <span className="text-[11px] font-semibold text-red-600">
        * Non-compliant workers restricted by system
      </span>
    </div>

    {/* Worker 1 */}
    <label className="flex items-center justify-between border border-slate-200 rounded-xl px-4 py-3 hover:bg-slate-50 cursor-pointer">

      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={appForm.worker === "Ramesh Kumar"}
          onChange={() =>
            setAppForm({
              ...appForm,
              worker:
                appForm.worker === "Ramesh Kumar" ? "" : "Ramesh Kumar",
            })
          }
          className="h-4 w-4 text-blue-600 rounded"
        />

        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono text-sm font-semibold text-slate-700">
            LBR-2026-901
          </span>

          <span className="font-semibold text-slate-800">Ramesh Kumar</span>

          <span className="text-sm text-slate-500">(Scaffolder)</span>
        </div>
      </div>

      <span className="text-[11px] font-semibold bg-green-100 text-green-700 px-3 py-1 rounded-md">
        All Compliances Recorded
      </span>
    </label>

    {/* Worker 2 */}
    <label className="flex items-center justify-between border border-slate-200 rounded-xl px-4 py-3 hover:bg-slate-50 cursor-pointer">

      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={appForm.worker === "Suresh Sharma"}
          onChange={() =>
            setAppForm({
              ...appForm,
              worker:
                appForm.worker === "Suresh Sharma" ? "" : "Suresh Sharma",
            })
          }
          className="h-4 w-4 text-blue-600 rounded"
        />

        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono text-sm font-semibold text-slate-700">
            LBR-2026-902
          </span>

          <span className="font-semibold text-slate-800">Suresh Sharma</span>

          <span className="text-sm text-slate-500">(Welder)</span>
        </div>
      </div>

      <span className="text-[11px] font-semibold bg-green-100 text-green-700 px-3 py-1 rounded-md">
        All Compliances Recorded
      </span>
    </label>

    {/* Restricted Worker */}
    <div className="flex items-center justify-between border border-red-200 bg-red-50 rounded-xl px-4 py-3 opacity-90">

      <div className="flex items-center gap-3">
        <input type="checkbox" disabled className="h-4 w-4" />

        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono text-sm font-semibold text-slate-700">
            LBR-2026-903
          </span>

          <span className="font-semibold text-slate-800">Amit Patel</span>

          <span className="text-sm text-slate-500">(Electrician)</span>
        </div>
      </div>

      <span className="text-[11px] font-semibold bg-red-100 text-red-700 px-3 py-1 rounded-md">
        System Restricted (Incomplete Uploads)
      </span>
    </div>

  </div>
</div>

{/* ================= STEP 3 ================= */}
<div className="border-t pt-6 space-y-4">

  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
    Step 3: Preview Generated Application & Submit
  </h3>
  {/* =================================================
                    SUPPORTING DOCUMENTS
                ================================================= */}

                <div className="space-y-3">

                  <label className="block text-sm font-medium">
                    Supporting Documents
                    <span className="text-red-500 ml-1">
                      *
                    </span>
                  </label>

                  <div
                    className={`border rounded-xl p-5 transition-all ${
                      supportingDocuments.length > 0
                        ? "border-green-300 bg-green-50"
                        : "border-slate-300 bg-white"
                    }`}
                  >

                    <input
                      type="file"
                      multiple
                      onChange={
                        handleSupportingDocuments
                      }
                      className="block w-full text-sm text-slate-600
                      file:mr-4
                      file:py-2
                      file:px-4
                      file:rounded-lg
                      file:border-0
                      file:bg-blue-600
                      file:text-white
                      file:font-semibold
                      hover:file:bg-blue-700"
                    />

                    <p className="text-xs text-slate-500 mt-2">
                      Upload supporting documents required for this application.
                    </p>

                    {supportingDocuments.length >
                      0 && (

                      <div className="mt-4 space-y-2">

                        <p className="text-xs font-bold uppercase tracking-wider text-green-700">
                          Uploaded Documents
                        </p>

                        {supportingDocuments.map(
                          (file) => (

                            <div
                              key={file.id}
                              className="flex items-center justify-between bg-white border border-green-200 rounded-lg px-4 py-3"
                            >

                              <div className="flex items-center gap-3">

                                <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                                  📄
                                </div>

                                <div>

                                  <p className="text-sm font-semibold text-slate-800">
                                    {file.name}
                                  </p>

                                  <p className="text-xs text-slate-500">
                                    {(
                                      file.size /
                                      1024
                                    ).toFixed(
                                      1
                                    )}{" "}
                                    KB
                                  </p>

                                </div>

                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  removeSupportingDocument(
                                    file.id
                                  )
                                }
                                className="text-red-500 hover:text-red-700 text-sm font-semibold"
                              >
                                Remove
                              </button>

                            </div>

                          )
                        )}

                      </div>
                    )}

                  </div>

                </div>
  <div className="border border-blue-200 bg-blue-50 rounded-2xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">

    <div>
      <p className="font-semibold text-blue-900">
        New Pass Formats (Application & Undertaking Form)
      </p>

      <p className="text-sm text-blue-700 mt-1">
        Data from contractor profiles, PO details, and individual worker compliance uploads auto-fill standard MDL forms.
      </p>
    </div>

    <button
      type="button"
      onClick={openPreview}
      className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl shadow-lg whitespace-nowrap"
    >
      Preview Application Forms
    </button>

  </div>
</div>


              

                {/* =================================================
                    REMARKS
                ================================================= */}

                <div className="space-y-2">

                  <label className="block text-sm font-medium">
                    Remarks
                  </label>

                  <textarea
                    rows={4}
                    className={`input-field transition-all ${
                      appForm.remarks.trim()
                        ? "border-green-300 bg-green-50"
                        : ""
                    }`}
                    value={appForm.remarks}
                    onChange={(e) =>
                      setAppForm({
                        ...appForm,
                        remarks: e.target.value,
                      })
                    }
                    placeholder="Enter remarks if any..."
                  />

                </div>

                {/* =================================================
                    FOOTER
                ================================================= */}

{/* ================= FOOTER ACTIONS ================= */}
<div className="border-t pt-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">

  <p className="text-sm font-semibold text-slate-700">
    Standard Processing Charge: <span className="font-bold">10 INR</span>
    <span className="text-slate-500"> (1 Workers)</span>
  </p>

             

                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">

      
                   <div className="flex gap-3 justify-end">

                      <button
                        type="button"
                        onClick={() => {
                          setShowPassForm(false);
                          setPreviewViewed(false);
                        }}
                        className="px-5 py-3 rounded-xl border border-slate-300 font-semibold text-slate-700 bg-white hover:bg-slate-50 transition"
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        disabled={
                          !isPassFormComplete ||
                          !previewViewed
                        }
                        className={`px-7 py-3 rounded-xl font-semibold transition-all duration-300 ${
                          isPassFormComplete &&
                          previewViewed
                            ? "bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-200 cursor-pointer"
                            : "bg-slate-200 text-slate-400 cursor-not-allowed"
                        }`}
                      >
                        {!isPassFormComplete
                          ? "Complete Required Fields"
                          : !previewViewed
                          ? "Preview Form First"
                          : "Submit Request & Pay →"}
                      </button>

                    </div>

                  </div>

            </div>

               

              </form>

            </div>

          </div>

        ) : (

          /* =====================================================
             PASS LIST
          ===================================================== */

          <div className="space-y-6">

            <div>

              <h1 className="font-display text-2xl text-navy-900">
                <b>Pass Application & Tracking</b>
              </h1>

              <p className="text-steel-500 mt-1">
                Create new gate entry clearance requests and track submissions.
              </p>

            </div>

            <div className="flex flex-wrap gap-3">

              <button
                className="btn-primary"
                onClick={() => {
                  setPassType("Temporary");
                  setPreviewViewed(false);
                  setShowPassForm(true);
                }}
              >
                + New Temporary Pass
              </button>

              <button
                className="btn-primary"
                onClick={() => {
                  setPassType("Permanent");
                  setPreviewViewed(false);
                  setShowPassForm(true);
                }}
              >
                + New Permanent Pass
              </button>

              <button
                className="btn-primary"
                onClick={() => {
                  setPassType("Renewal");
                  setPreviewViewed(false);
                  setShowPassForm(true);
                }}
              >
                + Temporary Renewal Pass
              </button>

              <button
                className="btn-primary"
                onClick={() => {
                  setPassType("Proprietor");
                  setPreviewViewed(false);
                  setShowPassForm(true);
                }}
              >
                + Permanent Renewal Pass
              </button>

            </div>

            <DataTable
              filename="pass-applications.csv"
              columns={[
                {
                  key: "id",
                  label: "Application No",
                },
                {
                  key: "worker",
                  label: "Worker",
                },
                {
                  key: "type",
                  label: "Pass Type",
                },
                {
                  key: "remarks",
                  label: "Remarks",
                },
                {
                  key: "updated",
                  label: "Updated",
                },
                {
                  key: "status",
                  label: "Status",
                  badge: true,
                },
              ]}
              rows={applications}
            />

          </div>
        )
      )}

      {/* =====================================================
      {/* =====================================================
          PREVIEW MODAL - APPLICATION / UNDERTAKING / LABOUR CHALLAN
      ===================================================== */}

      {showPreview && (
        <div className="fixed inset-0 z-[250] bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-5xl rounded-2xl border shadow-2xl p-6 space-y-4 max-h-[92vh] overflow-y-auto">

            {/* HEADER */}
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  Pass Document Preview
                </h3>
                <p className="text-xs text-slate-500">
                  Generated automatically from contractor, purchase order and selected labourer.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="text-slate-400 hover:text-slate-600 text-xl"
              >
                ✕
              </button>
            </div>

            {/* TAB NAVIGATION */}
            <div className="flex border-b text-xs font-bold space-x-2 overflow-x-auto">
              {(passType === "Temporary" || passType === "Permanent") && (
                <>
                  <button
                    type="button"
                    onClick={() => setPreviewTab("appForm")}
                    className={`px-4 py-2 rounded-t-lg transition-all flex items-center gap-2 ${
                      previewTab === "appForm"
                        ? "border-b-2 border-blue-600 text-blue-600 bg-blue-50/50"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    1. Application Form (आवेदन पत्र)
                  </button>

                  <button
                    type="button"
                    onClick={() => setPreviewTab("undertakingForm")}
                    className={`px-4 py-2 rounded-t-lg transition-all flex items-center gap-2 ${
                      previewTab === "undertakingForm"
                        ? "border-b-2 border-blue-600 text-blue-600 bg-blue-50/50"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    2. Undertaking Form (उत्तरदायित्व)
                  </button>
                </>
              )}

              {(passType === "Renewal" || passType === "Proprietor") && (
                <button
                  type="button"
                  onClick={() => setPreviewTab("labourChallan")}
                  className={`px-4 py-2 rounded-t-lg transition-all flex items-center gap-2 ${
                    previewTab === "labourChallan"
                      ? "border-b-2 border-blue-600 text-blue-600 bg-blue-50/50"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Labour Challan Format (लेबर चालान)
                </button>
              )}
            </div>

            {/* DATA USED BY ALL PREVIEW TABS */}
            {(() => {
              const worker = getPreviewWorker();
              const poDetails = getPreviewPoDetails();
              const today = new Date().toLocaleDateString("en-GB");

              return (
                <>
                  {/* APPLICATION FORM */}
                  {previewTab === "appForm" && (
                    <div className="border p-6 bg-white rounded-xl space-y-4 text-xs text-slate-800 leading-relaxed font-sans">

                      <div className="text-left space-y-0.5 border-b pb-3">
                        <p className="font-bold text-slate-700">प्रति, / To,</p>
                        <p className="font-bold">
                          मुख्य सुरक्षा अधिकारी / Chief Security Officer,
                        </p>
                        <p className="font-bold text-blue-900">
                          माझगांव डॉक शिपबिल्डर्स लिमिटेड / Mazagon Dock Shipbuilders Ltd.
                        </p>
                        <p>मुंबई - 400010 / Mumbai-400010</p>
                        <div className="text-right font-semibold text-slate-600">
                          दिनांक/Date:{" "}
                          <span className="font-mono text-slate-900 font-bold">
                            {today}
                          </span>
                        </div>
                      </div>

                      <div className="text-justify space-y-1">
                        <p>
                          1. हम मेसर्स / We{" "}
                          <strong>{worker.firm || "M/S Techno Marine Pvt Ltd"}</strong>{" "}
                          को माझगांव डॉक शिपबिल्डर्स लिमिटेड के यार्ड में ठेका कार्य दिया गया है।
                          इस उद्देश के लिए मुझे/हमे एमडीएल में अपने कर्मचारियों/मज़दूरों को नियुक्त
                          करना होगा कार्य विवरण निम्नानुसार प्रस्तुत किया गया है. / have been
                          awarded contract work at Mazagon Dock Shipbuilders Limited. For the
                          purpose we have to engage our employees/workers at MDL. The Work
                          details are furnished as following:
                        </p>
                      </div>

                      <table className="w-full border-collapse border border-slate-300 text-[11px]">
                        <thead className="bg-slate-100 font-bold text-slate-700">
                          <tr>
                            <th className="border border-slate-300 p-2 text-center w-12">
                              क्र.सं / Sr.No.
                            </th>
                            <th className="border border-slate-300 p-2 text-left w-1/2">
                              विवरण / Description
                            </th>
                            <th className="border border-slate-300 p-2 text-left">
                              ब्योरा / Details
                            </th>
                          </tr>
                        </thead>

                        <tbody>
                          <tr>
                            <td className="border border-slate-300 p-2 text-center font-bold">1</td>
                            <td className="border border-slate-300 p-2">
                              पंजीकरण के साथ ठेकेदार/कंपनी का नाम/नंबर पता और ब्योरा
                              <br />
                              <span className="text-slate-500">
                                Name of contractor/Company with Reg. No., Address & Contact Details
                              </span>
                            </td>
                            <td className="border border-slate-300 p-2 font-semibold">
                              {worker.firm || "M/S Techno Marine Pvt Ltd"}
                              <br />
                              <span className="text-slate-500">
                                Reg: REG/MDL/2024/9921
                                <br />
                                Dockyard Road, Mazagon, Mumbai - 400010
                              </span>
                            </td>
                          </tr>

                          <tr>
                            <td className="border border-slate-300 p-2 text-center font-bold">2</td>
                            <td className="border border-slate-300 p-2">
                              एमडीएल अनुबंध/पीओ संख्या और दिनांक (पीओ/पत्रों की प्रति संलग्न करे)
                              <br />
                              <span className="text-slate-500">
                                MDL Contract / PO No. & Date (Attach Copy of P.O./Contract papers)
                              </span>
                            </td>
                            <td className="border border-slate-300 p-2 font-mono font-bold text-blue-700">
                              {poDetails.po}
                            </td>
                          </tr>

                          <tr>
                            <td className="border border-slate-300 p-2 text-center font-bold">3</td>
                            <td className="border border-slate-300 p-2">
                              कार्य की प्रकृति/कार्य और स्थान के बारे में संक्षिप्त जानकारी
                              <br />
                              <span className="text-slate-500">
                                Nature of work / Brief information about the work & location
                              </span>
                            </td>
                            <td className="border border-slate-300 p-2 font-medium">
                              {poDetails.description}
                            </td>
                          </tr>

                          <tr>
                            <td className="border border-slate-300 p-2 text-center font-bold">4</td>
                            <td className="border border-slate-300 p-2">
                              काम शुरू करने का दिनांक / Work start date
                            </td>
                            <td className="border border-slate-300 p-2 font-mono font-bold">
                              01-Jun-2026
                            </td>
                          </tr>

                          <tr>
                            <td className="border border-slate-300 p-2 text-center font-bold">5</td>
                            <td className="border border-slate-300 p-2">
                              काम पूरा करने का दिनांक / Work completion date
                            </td>
                            <td className="border border-slate-300 p-2 font-mono font-bold">
                              {poDetails.validity}
                            </td>
                          </tr>

                          <tr>
                            <td className="border border-slate-300 p-2 text-center font-bold">6</td>
                            <td className="border border-slate-300 p-2">
                              प्रोजेक्ट ओनर-विभागाध्यक्ष (एमडीएल) का विवरण (नाम, विभाग, संपर्क, नंबर)
                              <br />
                              <span className="text-slate-500">
                                Details of project owner HOD (MDL) (Name, Dept. Contact No.)
                              </span>
                            </td>
                            <td className="border border-slate-300 p-2">
                              Shri V. K. Sharma, HOD Shipbuilding Dept, Ext: 4102
                            </td>
                          </tr>

                          <tr>
                            <td className="border border-slate-300 p-2 text-center font-bold">7</td>
                            <td className="border border-slate-300 p-2">
                              परियोजना अधिकारी (एमडीएल) का विवरण (नाम, विभाग, संपर्क, नंबर)
                              <br />
                              <span className="text-slate-500">
                                Details of project officer (MDL) (Name, Dept. Contact No.)
                              </span>
                            </td>
                            <td className="border border-slate-300 p-2">
                              Shri R. N. Patil, Manager (Yard Ops), Mob: +91 9820011223
                            </td>
                          </tr>

                          <tr>
                            <td className="border border-slate-300 p-2 text-center font-bold">8</td>
                            <td className="border border-slate-300 p-2">
                              परियोजना अधिकारी/पर्यवेक्षक का ब्योरा (ठेकेदार/कंपनी)
                              <br />
                              <span className="text-slate-500">
                                Details of project Executive / Supervisor (Contract Company)
                              </span>
                            </td>
                            <td className="border border-slate-300 p-2">
                              Suresh Verma (Site In-Charge), Mob: +91 9930123456
                            </td>
                          </tr>

                          <tr>
                            <td className="border border-slate-300 p-2 text-center font-bold">9</td>
                            <td className="border border-slate-300 p-2">
                              एमडीएल में कार्य करने वाले कुल श्रमबल
                              <br />
                              <span className="text-slate-500">
                                Total No. of Manpower to be engaged in MDL
                              </span>
                            </td>
                            <td className="border border-slate-300 p-2 font-bold font-mono text-blue-700">
                              1 Worker
                            </td>
                          </tr>
                        </tbody>
                      </table>

                      <p>
                        2. अंडरटेकिंग, पीओ कॉपी, इंडिविजुअल पीएफ/ईएसआईसी/डब्ल्यूसी पॉलिसी कॉपी,
                        आईडी/एड्रेस प्रूफ, वर्कर की लिस्ट और उनके अलग-अलग फॉर्म संलग्न है. /{" "}
                        <span className="text-slate-600">
                          Undertaking, P.O. copy, individual PF/ESIC/WC policy copy, ID/Address
                          proof, list of the worker and their individual forms are attached.
                        </span>
                      </p>

                      <p>
                        3. मैं एतद्वारा प्रमाणित करता हूँ की मैं समय-समय पर संशोधित सुरक्षा नियमों
                        और विनियमों का पालन करूंगा. /{" "}
                        <span className="text-slate-600">
                          I hereby certify that I shall abide by the security rules & regulations
                          as amended from time to time.
                        </span>
                      </p>

                      <p>
                        4. अनुरोध है की विवरण के अनुसार मजदूरों को आवश्यक पास जारी किए जाए. /{" "}
                        <span className="text-slate-600">
                          It is requested that necessary passes be issued to the workers as per
                          the details.
                        </span>
                      </p>

                      <div className="pt-6 grid grid-cols-2 gap-4 text-[10px]">
                        <div className="border p-2 rounded">
                          <p className="font-bold">
                            I. कंपनी मुहर के साथ भागीदार स्वामी/निदेशक/मुख्य कार्यकारी के हस्ताक्षर
                          </p>
                          <p className="text-slate-500">
                            (Signature of Partner / Owner / Director / Chief Executive with Seal)
                          </p>
                          <div className="h-10"></div>
                        </div>

                        <div className="border p-2 rounded">
                          <p className="font-bold">
                            II. अनुशंसित: ठेकेदार को नियत दिनांक तक सभी औपचारिकताएं पूरी करने की सलाह दी गई है
                          </p>
                          <p className="text-slate-500">
                            Recommended: Contractor advised to complete all formalities by due date.
                          </p>
                          <div className="h-6"></div>
                          <p className="text-right font-bold">
                            (परियोजना प्रबंधक- एमडीएल / Project Manager - MDL)
                          </p>
                        </div>

                        <div className="border p-2 rounded">
                          <p className="font-bold">III. स्वीकृत / अस्वीकृत (Approved / Not Approved)</p>
                          <div className="h-8"></div>
                          <p className="text-right font-bold">(सीएसओ / CSO)</p>
                        </div>

                        <div className="border p-2 rounded">
                          <p className="font-bold">
                            IV. पास अनुभाग - जारी किए गए पास (Pass Section - Issued Passes)
                          </p>
                          <p className="mt-1">से (From): ___________ तक (To): ___________</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* UNDERTAKING FORM */}
                  {previewTab === "undertakingForm" && (
                    <div className="border p-6 bg-white rounded-xl space-y-4 text-xs text-slate-800 leading-relaxed font-sans">
                      <div className="text-center font-bold uppercase border-b pb-3">
                        <h4 className="text-sm text-slate-900">
                          उत्तरदायित्व / UNDERTAKING
                        </h4>
                      </div>

                      <div className="text-left space-y-0.5">
                        <p className="font-bold text-slate-700">प्रति, / To,</p>
                        <p className="font-bold">
                          मुख्य सुरक्षा अधिकारी / Chief Security Officer,
                        </p>
                        <p className="font-bold text-blue-900">
                          माझगांव डॉक शिपबिल्डर्स लिमिटेड / Mazagon Dock Shipbuilders Ltd.
                        </p>
                        <p>मुंबई - 400010 / Mumbai-400010</p>
                        <p className="text-xs text-slate-500">
                          (के माध्यम से: विभागाध्यक्ष, एमडीएल / Through: HOD, MDL)
                        </p>
                        <div className="text-right font-semibold text-slate-600">
                          दिनांक/Date:{" "}
                          <span className="font-mono text-slate-900 font-bold">{today}</span>
                        </div>
                      </div>

                      <div className="space-y-3 text-justify">
                        <div className="bg-slate-50 p-3 rounded border">
                          <p>
                            <strong>1.</strong> हम मेसर्स{" "}
                            <strong>{worker.firm || "M/S Techno Marine Pvt Ltd"}</strong>{" "}
                            के भागीदार/मालिक/निदेशक/मुख्य कार्यकारी अधिकारी एतद्वारा इस आशय का
                            वचन देते हैं की चूंकि कार्य महत्वपूर्ण और अत्यावश्यक प्रकृति का है,
                            इसलिए हम काम शुरू होने दिनांक तक सुरक्षा संबंधी मानक नियम एवं शर्तों
                            (STAC) का पालन करने की स्थिति में नहीं है। हालांकि, हम अनुबंध के नियमों
                            और शर्तों के अनुसार वैधानिक आवश्यकताओं और 1923 के आधिकारिक गोपनीयता
                            अधिनियम का पालन करेंगे।
                          </p>
                          <p className="text-slate-600 mt-1 italic">
                            We, the Partners/Owners/Director/Chief Executives of{" "}
                            {worker.firm || "M/S Techno Marine Pvt Ltd"} hereby give an Undertaking
                            to the effect that, since the work is important and urgent in nature,
                            we are not in a position to comply with the security related Standard
                            Terms and Conditions (STAC) by the date of commencement of the work.
                            However, we shall abide by the statutory requirements and the Official
                            Secrets Act of 1923 as per the terms and conditions of the contract.
                          </p>
                        </div>

                        <div className="bg-slate-50 p-3 rounded border">
                          <p>
                            <strong>2.</strong> उपरोक्त को ध्यान में रखते हुए, हम आपसे अनुरोध करते हैं
                            की हमारे कर्मचारियों को एमडीएल में काम करने की अनुमति पूरी तरह से हमारे
                            जोखिम और ज़िम्मेदारी पर दिनांक <strong>01-Jun-2026</strong> से{" "}
                            <strong>{poDetails.validity}</strong> तक।
                          </p>
                        </div>
                      </div>

                      <div className="pt-6 grid grid-cols-2 gap-4 text-[10px]">
                        <div>
                          <p className="font-bold">स्थान / Place: Mumbai</p>
                          <p className="font-bold">दिनांक / Date: {today}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">(ठेकेदार का हस्ताक्षर मुहरसहित)</p>
                          <p className="text-slate-500">
                            (Signature with Rubber Stamp of Contractor)
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* LABOUR CHALLAN */}
                  {previewTab === "labourChallan" && (
                    <div className="border p-6 bg-white rounded-xl space-y-4 text-xs text-slate-800 leading-relaxed font-sans">
                      <div className="flex justify-between items-start border-b pb-4">
                        <div className="space-y-0.5">
                          <p className="font-bold">
                            मुख्य सुरक्षा अधिकारी / Chief Security Officer
                          </p>
                          <p className="font-bold text-blue-900">
                            माझगांव डॉक लिमिटेड / Mazagon Dock Shipbuilders Ltd.
                          </p>
                          <p>मुंबई - 400 010 / Mumbai-400 010.</p>
                        </div>

                        <div className="text-right">
                          <h2 className="text-lg font-black tracking-wider text-slate-900 border-b-2 border-slate-900 pb-0.5 uppercase">
                            लेबर चालान / LABOUR CHALLAN
                          </h2>
                          <p className="text-[11px] font-semibold text-slate-600 mt-1">
                            Through: SB-HR & ER
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-xs">
                          <p>महोदय / महोदया Dear Sir/Madam,</p>
                          <p className="font-bold">
                            दिनांक / Date:{" "}
                            <span className="font-mono text-blue-700">{today}</span>
                          </p>
                        </div>

                        <p className="leading-relaxed">
                          निम्नलिखित ठेका{" "}
                          <strong className="font-mono underline">{poDetails.validity}</strong>{" "}
                          तक प्रभावी है। / The undermentioned contract is in force up to date{" "}
                          <strong className="font-mono underline">{poDetails.validity}</strong>.
                        </p>

                        <p className="leading-relaxed">
                          कृपया निम्नलिखित कर्मचारियों के लिए पास जारी / रेन्यु करे जिससे की वे
                          आपके यार्ड परिसर / जहाजों पर यार्ड में कार्य कर सके।
                          <br />
                          <span className="text-slate-600 italic">
                            Kindly arrange to issue / renew passes to enter your shipyard in favour
                            of following employees as they have to work within the precincts of your
                            Yard / On Board.
                          </span>
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 bg-slate-50 p-4 border rounded-lg text-[11px]">
                        <div>
                          <span className="font-bold text-slate-700">
                            ठेकेदार का नाम और पता / Name & Address of Contractor:
                          </span>
                          <p className="font-semibold text-slate-900">
                            {worker.firm || "M/S Techno Marine Pvt Ltd"}, Dockyard Road,
                            Mazagon, Mumbai - 400010
                          </p>
                        </div>

                        <div>
                          <span className="font-bold text-slate-700">
                            1. कार्य का स्वरूप / Nature of work:
                          </span>
                          <p className="font-medium text-slate-900">{poDetails.description}</p>
                        </div>

                        <div>
                          <span className="font-bold text-slate-700">
                            ठेका देनेवाला विभाग / Contract Awarding Dept:
                          </span>
                          <p className="font-semibold text-slate-900">Shipbuilding Dept / Yard Ops</p>
                        </div>

                        <div>
                          <span className="font-bold text-slate-700">
                            2. ठेका आदेश सं. एवं दिनांक / Order No. & Date:
                          </span>
                          <p className="font-mono font-bold text-blue-700">{poDetails.po}</p>
                        </div>

                        <div>
                          <span className="font-bold text-slate-700">
                            3. कार्य पूर्ण करने की संभावित अवधि / Approx period:
                          </span>
                          <p className="font-semibold text-slate-900">1 Month Renewal Cycle</p>
                        </div>

                        <div>
                          <span className="font-bold text-slate-700">
                            4. लाइसेन्स सं. एवं दिनांक / License No. with date:
                          </span>
                          <p className="font-mono font-semibold text-slate-900">
                            LIC/CLRA/MDL/2025/1109 (Dt: 10-Jan-2025)
                          </p>
                        </div>

                        <div>
                          <span className="font-bold text-slate-700">
                            5. डॉक लेबर बोर्ड नियम / Dock Labour Board Covered:
                          </span>
                          <p className="font-semibold text-slate-900">Yes (Compliant)</p>
                        </div>

                        <div>
                          <span className="font-bold text-slate-700">
                            6. ईएसआई कोड सं. / ESI Code No.:
                          </span>
                          <p className="font-mono font-semibold text-slate-900">
                            {worker.esicNo || "31000889210000101"}
                          </p>
                        </div>

                        <div className="md:col-span-2">
                          <span className="font-bold text-slate-700">
                            7. भ. नि. कोड सं. / PF Code No.:
                          </span>
                          <p className="font-mono font-semibold text-slate-900">
                            1009123456
                          </p>
                        </div>
                      </div>

                      <div className="overflow-x-auto border rounded-lg">
                        <table className="w-full text-left text-[10px] border-collapse">
                          <thead className="bg-slate-100 font-bold border-b text-slate-700">
                            <tr>
                              <th className="p-2 border-r text-center">क्र.सं<br />Sr.</th>
                              <th className="p-2 border-r text-center">बुक क्र.सं<br />Book Sr.</th>
                              <th className="p-2 border-r text-center">पास सं.<br />Pass No.</th>
                              <th className="p-2 border-r">पूरा नाम<br />Full Name</th>
                              <th className="p-2 border-r">पदनाम<br />Designation</th>
                              <th className="p-2 border-r text-center">वेतन प्रतिदिन/माह<br />Rate Per Day/Month</th>
                              <th className="p-2 border-r">ईएसआई बीमा सं.<br />ESI Insurance No</th>
                              <th className="p-2 border-r">भ.नि. खांता सं.<br />PF A/c No.</th>
                              <th className="p-2 text-center">पीवीआर दिनांक<br />PVR Date</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 font-medium text-slate-800">
                            <tr>
                              <td className="p-2 border-r text-center font-bold">1</td>
                              <td className="p-2 border-r text-center font-mono">BK-101</td>
                              <td className="p-2 border-r text-center font-mono text-blue-600 font-bold">
                                PASS-5001
                              </td>
                              <td className="p-2 border-r font-bold">{worker.name || appForm.worker}</td>
                              <td className="p-2 border-r">{worker.designation || "—"}</td>
                              <td className="p-2 border-r text-center font-mono font-bold">
                                ₹850 / Day
                              </td>
                              <td className="p-2 border-r font-mono">
                                {worker.esicNo || "3124567890"}
                              </td>
                              <td className="p-2 border-r font-mono">1009123456</td>
                              <td className="p-2 text-center font-mono">
                                {worker.pvrDate || "12-Jan-2026"}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      <div className="space-y-2 text-[10px] text-slate-600 leading-normal border-t pt-3">
                        <p>
                          • आपके यार्ड में काम शुरू करने से पहले कर्मचारी जो डॉक लेबर बोर्ड नियम
                          के अंतर्गत कर्मचारी राज्य बीमा अधिनियम एवं योजना में समाहित है को निर्देश
                          दिया गया है की वे घोषणा प्रपत्र भरे।
                        </p>
                        <p>
                          • हम योग्य कर्मचारियों को ईपीएफ अधिनियम के अंतर्गत समाहित करने और विभिन्न
                          श्रमिक नियमों का अनुपालन करने की जिम्मेदारी लेते हैं।
                        </p>
                        <p>
                          • ऊपर दी गई सूचना हमारी जानकारी एवं विश्वास के अनुसार सही है।
                        </p>
                      </div>

                      <div className="pt-6 grid grid-cols-3 gap-4 text-[10px] text-slate-800">
                        <div>
                          <p className="font-bold">जांच किया गया / Checked by:</p>
                          <div className="h-10"></div>
                          <p className="text-slate-500">(HR Compliance Cell Representative)</p>
                        </div>

                        <div className="text-center">
                          <p className="font-bold">(सलाहकार का हस्ताक्षर मुहरसहित)</p>
                          <p className="text-slate-500">
                            (Signature with Rubber Stamp of Consultant)
                          </p>
                          <div className="h-8"></div>
                        </div>

                        <div className="text-right">
                          <p className="font-bold">आपका विश्वस्त / Yours faithfully,</p>
                          <p className="font-bold">(ठेकेदार का हस्ताक्षर मुहरसहित)</p>
                          <p className="text-slate-500">
                            (Signature with Rubber Stamp of Contractor)
                          </p>
                          <div className="h-6"></div>
                          <p className="font-bold">
                            {worker.firm || "M/S Techno Marine Pvt Ltd"}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              );
            })()}

            {/* FOOTER */}
            <div className="pt-4 border-t flex justify-between items-center">
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="px-5 py-2 border rounded-xl font-bold text-xs text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => {
                  setPreviewViewed(true);
                  setShowPreview(false);

                  setTimeout(() => {
                    const submitButton = document.querySelector(
                      "#pass-application-submit"
                    );

                    if (submitButton) {
                      submitButton.scrollIntoView({
                        behavior: "smooth",
                        block: "center",
                      });
                    }
                  }, 150);
                }}
                disabled={!isPassFormComplete}
                className={`px-5 py-2 rounded-xl font-bold text-xs shadow flex items-center gap-1.5 ${
                  isPassFormComplete
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "bg-slate-300 text-slate-500 cursor-not-allowed"
                }`}
              >
                ✓ Confirm Preview & Continue
              </button>
            </div>
          </div>
        </div>
      )}
          {/* =====================================================
          PAYMENT MODAL
      ===================================================== */}

      {showPayment && (

        <div className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">

          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">

            {/* PAYMENT HEADER */}

            <div className="bg-slate-900 text-white px-6 py-5">

              <div className="flex items-center justify-between">

                <div>

                  <p className="text-xs text-slate-400 uppercase tracking-wider">
                    MDL Gate Entry Clearance
                  </p>

                  <h2 className="text-xl font-bold mt-1">
                    Payment
                  </h2>

                </div>

                {!paymentProcessing &&
                  !paymentSuccess && (

                    <button
                      type="button"
                      onClick={() =>
                        setShowPayment(false)
                      }
                      className="text-slate-300 hover:text-white text-xl"
                    >
                      ✕
                    </button>

                  )}

              </div>

            </div>

            {/* BODY */}

            <div className="p-6">

              {paymentSuccess ? (

                <div className="py-10 text-center">

                  <div className="w-16 h-16 mx-auto rounded-full bg-green-100 text-green-600 flex items-center justify-center text-3xl">
                    ✓
                  </div>

                  <h3 className="text-xl font-bold text-slate-800 mt-5">
                    Payment Successful
                  </h3>

                  <p className="text-sm text-slate-500 mt-2">
                    Your gate entry clearance request has been submitted.
                  </p>

                </div>

              ) : (

                <>

                  <div className="bg-slate-50 rounded-xl p-5 space-y-4">

                    <div className="flex justify-between gap-4">

                      <span className="text-sm text-slate-500">
                        Pass Type
                      </span>

                      <span className="font-semibold text-slate-800 text-right">
                        {getPassTypeLabel()}
                      </span>

                    </div>

                    <div className="flex justify-between">

                      <span className="text-sm text-slate-500">
                        Contract PO
                      </span>

                      <span className="font-mono font-semibold">
                        {appForm.po}
                      </span>

                    </div>

                    <div className="flex justify-between gap-4">

                      <span className="text-sm text-slate-500">
                        Labourer
                      </span>

                      <span className="font-semibold text-right">
                        {appForm.worker}
                      </span>

                    </div>

                    <div className="border-t pt-4 flex justify-between">

                      <span className="font-semibold text-slate-800">
                        Processing Charge
                      </span>

                      <span className="text-xl font-bold text-blue-700">
                        ₹10
                      </span>

                    </div>

                  </div>

                  <div className="mt-5">

                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Payment Method
                    </label>

                    <select
                      className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      defaultValue="UPI"
                    >
                      <option value="UPI">
                        UPI
                      </option>

                      <option value="CARD">
                        Credit / Debit Card
                      </option>

                      <option value="NETBANKING">
                        Net Banking
                      </option>

                    </select>

                  </div>

                  <div className="mt-5 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">

                    <p className="text-xs text-yellow-800">
                      This is a demonstration payment flow.
                      Connect your approved payment gateway API here
                      for production use.
                    </p>

                  </div>

                </>

              )}

            </div>

            {/* FOOTER */}

            {!paymentSuccess && (

              <div className="border-t px-6 py-4 flex justify-end gap-3">

                <button
                  type="button"
                  disabled={paymentProcessing}
                  onClick={() =>
                    setShowPayment(false)
                  }
                  className="px-5 py-2.5 rounded-xl border border-slate-300 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={paymentProcessing}
                  onClick={processPayment}
                  className="px-6 py-2.5 rounded-xl bg-green-600 text-white font-semibold hover:bg-green-700 disabled:bg-slate-400"
                >

                  {paymentProcessing ? (

                    <span className="flex items-center gap-2">

                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>

                      Processing...

                    </span>

                  ) : (
                    "Pay ₹10 & Submit"
                  )}

                </button>

              </div>

            )}

          </div>

        </div>
      )}

      {/* =====================================================
          FIRM & DOCUMENTS
      ===================================================== */}

      {page === "documents" && (
        <div className="space-y-6">

          {/* PAGE TITLE */}
          <h2 className="text-2xl font-bold text-slate-800">
            Company Profile & Document Management
          </h2>

          {/* COMPANY PROFILE */}
          <div className="card p-6 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="border-b pb-4 mb-6">
              <h1 className="font-display text-3xl text-navy-900">
                <b>Contractor Profile</b>
              </h1>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="text-xs text-steel-500">
                  Contractor Name
                </label>
                <p className="font-medium mt-1">
                  Vishwakarma Engg. Services
                </p>
              </div>

              <div>
                <label className="text-xs text-steel-500">
                  Purchase Order
                </label>
                <p className="font-medium mt-1">
                  PO-2026-00114
                </p>
              </div>

              <div>
                <label className="text-xs text-steel-500">
                  GSTIN
                </label>
                <p className="font-medium mt-1">
                  27AACFV1234N1ZP
                </p>
              </div>

              <div>
                <label className="text-xs text-steel-500">
                  Registered Email
                </label>
                <p className="font-medium mt-1">
                  contact@vishwakarma-engg.in
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* =================================================
                UPDATE PROFILE DOCUMENTS
            ================================================= */}
            <div className="bg-white border border-slate-200 p-6 rounded-xl space-y-4 h-fit shadow-sm">

              <h3 className="font-bold text-slate-700 text-sm uppercase tracking-wider">
                Update Profile Documents
              </h3>

              {/* DOCUMENT TYPE */}
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Select Document Type
                </label>

                <select
                  value={companyDocumentType}
                  onChange={(e) =>
                    setCompanyDocumentType(e.target.value)
                  }
                  className="w-full border border-slate-200 rounded-lg p-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option>
                    Company Registration Certificate
                  </option>
                  <option>
                    PAN & GST Registration
                  </option>
                  <option>
                    Valid P&A Capability Dossier
                  </option>
                </select>
              </div>

              {/* FILE UPLOAD */}
              <label className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center flex flex-col items-center cursor-pointer hover:bg-slate-50 group">
                <input
                  type="file"
                  className="hidden"
                  onChange={handleCompanyDocumentChange}
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                />

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-8 h-8 text-slate-400 group-hover:text-blue-600 mb-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 0115.9 6L16 6a5 5 0 011 9.9M12 12v9m0-9l-3 3m3-3l3 3"
                  />
                </svg>

                <span className="text-xs text-slate-600 font-bold break-all">
                  {companyDocumentFileName ||
                    "Choose Document File"}
                </span>
              </label>

              {/* UPLOAD VERSION */}
              <button
                type="button"
                onClick={uploadCompanyDocumentVersion}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-3 rounded-xl shadow-md transition"
              >
                Upload As New Version
              </button>

            </div>

            {/* =================================================
                DOCUMENT ARCHIVES
            ================================================= */}
            <div className="md:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">

              <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-sm text-slate-700">
                Document Archives & Version Control
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">

                  <thead className="bg-slate-100 text-xs font-bold text-slate-500 border-b">
                    <tr>
                      <th className="p-3 text-left">
                        Document Nomenclature
                      </th>
                      <th className="p-3 text-left">
                        Current Version
                      </th>
                      <th className="p-3 text-left">
                        Last Modified
                      </th>
                      <th className="p-3 text-center">
                        History Log
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {companyDocumentArchives.map((document) => (
                      <tr
                        key={document.id}
                        className="hover:bg-slate-50"
                      >
                        <td className="p-3 font-semibold text-slate-700">
                          {document.name}
                        </td>

                        <td className="p-3">
                          <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-xs font-mono font-bold">
                            {document.version}
                          </span>
                        </td>

                        <td className="p-3 text-slate-500">
                          {document.modified}
                        </td>

                        <td className="p-3 text-center">
                          <button
                            type="button"
                            className="text-blue-600 hover:underline text-xs font-semibold"
                            onClick={() =>
                              alert(
                                `History Log (${document.historyCount}) for ${document.name}`
                              )
                            }
                          >
                            View Log ({document.historyCount})
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
            </div>
          </div>
        </div>
      )}
{/* =====================================================
    STATUTORY COMPLIANCE
  ===================================================== */}

{page === "compliance" && (

  <div className="space-y-6">

    {/* Header */}
    <div className="flex justify-between items-start">

      <div>

        <h1 className="font-display text-2xl text-navy-900">
          <b>Statutory Compliance Dashboard & Repository</b>
        </h1>

        <p className="text-steel-500 mt-1 text-sm">
          Submit and audit mandatory monthly returns, Minimum Wages,
          WC Policies, Labour Licenses, and PF Exemption Form-11s.
        </p>

      </div>

    </div>


    {/* Compliance Prerequisite Alert */}
    <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 font-medium flex gap-3 items-start">

      <span className="text-amber-600 text-lg">
        ⚠
      </span>

      <div>

        <span className="font-bold">
          Compliance Submission Schedule Pre-requisite:
        </span>{" "}

        All monthly renewal passes are approved after clearance of
        the designated time-lag HR compliance review cycle.
        E.g., May Entry Passes require verified March Compliance Returns.

      </div>

    </div>


    {/* Upload + Matrix */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">


      {/* Upload Card */}
      <div className="card p-5 space-y-4 h-fit">

        <h2 className="font-bold text-navy-900 text-xs uppercase">
          Upload Statutory Head Document
        </h2>


        <div>

          <label className="block text-xs font-bold text-steel-500 mb-1">
            Select Statutory Compliance Head *
          </label>

          <select
            value={selectedComplianceHead}
            onChange={(e) =>
              setSelectedComplianceHead(e.target.value)
            }
            className="input-field"
          >

            <option value="">
              Select Compliance Head
            </option>

            <option value="Minimum Wages Declaration">
              Minimum Wages Declaration
            </option>

            <option value="Workmen Compensation (WC) Policy">
              Workmen Compensation (WC) Policy
            </option>

            <option value="Labour License (>20 Manpower)">
              Labour License (&gt;20 Manpower)
            </option>

            <option value="Provident Fund Exemption (Form-11)">
              Provident Fund Exemption (Form-11)
            </option>

            <option value="CLRA Form XXVI - Muster Roll">
              CLRA Form XXVI - Muster Roll
            </option>

            <option value="CLRA Form XXVII - Register of Wages">
              CLRA Form XXVII - Register of Wages
            </option>

            <option value="EPF Act - Monthly PF Challan & ECR">
              EPF Act - Monthly PF Challan & ECR
            </option>

            <option value="ESI Act - Double Verification Challan">
              ESI Act - Double Verification Challan
            </option>

          </select>

        </div>


        {/* File Upload */}
        <label className="border border-dashed rounded-xl p-5 text-center block cursor-pointer hover:bg-slate-50 transition">

          <input
            type="file"
            className="hidden"
            onChange={(e) =>
              setComplianceFile(e.target.files?.[0] || null)
            }
          />

          <div className="text-2xl mb-2">
            📄
          </div>

          <span className="text-xs text-blue-600 font-bold">

            {complianceFile
              ? complianceFile.name
              : "Choose Compliance File"}

          </span>

          {complianceFile && (
            <p className="text-[10px] text-steel-500 mt-1">
              {(complianceFile.size / 1024).toFixed(1)} KB
            </p>
          )}

        </label>


        <button
          type="button"
          onClick={handleComplianceUpload}
          className="btn-primary w-full text-xs"
        >
          Submit for Statutory Audit
        </button>

      </div>


      {/* Compliance Matrix */}
      <div className="md:col-span-2 card overflow-hidden">

        <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-sm text-slate-700">

          Statutory Compliance Matrix & Audit Logs

        </div>


        <div className="overflow-x-auto">

          <table className="w-full text-xs text-left border-collapse">

            <thead className="bg-slate-100 border-b text-[10px] font-bold text-steel-500 uppercase tracking-wider">

              <tr>

                <th className="p-3">
                  Statutory Compliance Head
                </th>

                <th className="p-3">
                  Applicable Mandate
                </th>

                <th className="p-3">
                  Status
                </th>

              </tr>

            </thead>


            <tbody className="divide-y divide-slate-100 text-slate-700">

              {statutoryCompliance.map((item) => (

                <tr key={item.head}>

                  <td className="p-3 font-bold">
                    {item.head}
                  </td>

                  <td className="p-3">
                    {item.mandate}
                  </td>

                  <td className="p-3">

                    <StatusBadge status={item.status} />

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>

    </div>

  </div>

)}

      {/* =====================================================
    ATTENDANCE
===================================================== */}

{page === "attendance" && (

  <div className="space-y-6">

    {/* Header */}
    <div className="flex justify-between items-end">

      <div>

        <h1 className="font-display text-2xl text-navy-900">
          <b>RFID & On-Prem Biometric Sync Terminal</b>
        </h1>

        <p className="text-steel-500 mt-1">
          Track worker attendance through RFID and biometric
          entry/exit synchronization.
        </p>

      </div>


      <button
        type="button"
        onClick={downloadAttendanceExcel}
        className="bg-white border text-slate-700 text-xs font-bold px-4 py-2 rounded-lg inline-flex items-center gap-2 shadow-sm hover:bg-slate-50"
      >

        <span className="text-green-600">
          📊
        </span>

        Download Excel

      </button>

    </div>

{/* Attendance Filters */}
<div className="card p-4 grid grid-cols-1 md:grid-cols-2 gap-4">

  <div>

    <label className="block text-[11px] font-bold text-steel-400 uppercase mb-1">
      Filter by Contract PO
    </label>

    <select
      value={attendancePO}
      onChange={(e) => setAttendancePO(e.target.value)}
      className="input-field bg-slate-50 font-semibold"
    >

      <option value="">
        All Purchase Orders
      </option>

      {purchaseOrders.map((po) => (
        <option
          key={po.id}
          value={po.id}
        >
          {po.id}
        </option>
      ))}

    </select>

  </div>


  <div>

    <label className="block text-[11px] font-bold text-steel-400 uppercase mb-1">
      Filter by Month Frame
    </label>

    <select
      value={attendanceMonth}
      onChange={(e) => setAttendanceMonth(e.target.value)}
      className="input-field bg-slate-50 font-semibold"
    >

      <option value="May 2026">
        May 2026
      </option>

      <option value="April 2026">
        April 2026
      </option>

      <option value="March 2026">
        March 2026
      </option>

      <option value="February 2026">
        February 2026
      </option>

    </select>

  </div>

</div>

    {/* RFID / Biometric Attendance Table */}

<div className="card overflow-hidden">

  <div className="p-4 bg-slate-50 border-b border-slate-200">

    <div className="flex justify-between items-center">

      <div>

        <h2 className="font-bold text-sm text-slate-700">
          RFID & Biometric Attendance Logs
        </h2>

        <p className="text-xs text-steel-500 mt-1">
          {attendanceMonth}

          {attendancePO && (
            <>
              {" • "}
              {attendancePO}
            </>
          )}
        </p>

      </div>

      {attendancePO && (
        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
          Filter Applied
        </span>
      )}

    </div>

  </div>


  <div className="overflow-x-auto">

    <table className="w-full text-left text-sm border-collapse">

      <thead className="bg-slate-50 border-b text-xs font-bold text-steel-500">

        <tr>

          <th className="p-4">
            Roster Worker
          </th>

          <th className="p-4">
            Contract PO
          </th>

          <th className="p-4">
            Timestamp In
          </th>

          <th className="p-4">
            Timestamp Out
          </th>

          <th className="p-4 text-center">
            Total Duty Hours
          </th>

          <th className="p-4 text-center">
            Status
          </th>

        </tr>

      </thead>


      <tbody className="divide-y divide-slate-100">

        {filteredAttendance.length > 0 ? (

          filteredAttendance.map((record) => {

            const isSelected =
              attendancePO &&
              record.po === attendancePO;

            return (

              <tr
                key={`${record.worker}-${record.po}-${record.date}`}
                className={
                  isSelected
                    ? "bg-blue-50"
                    : "hover:bg-slate-50"
                }
              >

                {/* Worker Name */}
                <td className="p-4">

                  <span
                    className={
                      isSelected
                        ? "inline-flex items-center gap-2 font-bold text-blue-800 bg-blue-100 border border-blue-200 px-3 py-1.5 rounded-lg shadow-sm"
                        : "font-bold text-slate-800"
                    }
                  >

                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                    )}

                    {record.worker}

                  </span>

                </td>


                {/* PO */}
                <td className="p-4">

                  <span
                    className={
                      isSelected
                        ? "font-bold text-blue-700"
                        : "text-slate-600"
                    }
                  >
                    {record.po}
                  </span>

                </td>


                {/* In */}
                <td className="p-4 font-mono text-xs text-slate-600">
                  {record.inTime}
                </td>


                {/* Out */}
                <td className="p-4 font-mono text-xs text-slate-600">
                  {record.outTime}
                </td>


                {/* Hours */}
                <td className="p-4 text-center font-bold text-blue-600">
                  {record.hours}
                </td>


                {/* Status */}
                <td className="p-4 text-center">

                  <StatusBadge
                    status={record.status}
                  />

                </td>

              </tr>

            );

          })

        ) : (

          <tr>

            <td
              colSpan="6"
              className="p-8 text-center text-sm text-steel-500"
            >
              No attendance records found for the selected
              Contract PO and month.

            </td>

          </tr>

        )}

      </tbody>

    </table>

  </div>

</div>
  </div>

)}
      {/* =====================================================
          PRINT E-PASS
      ===================================================== */}

      {page === "print-pass" && (

        <div className="space-y-6">

          <div
            id="pass-001"
            className="bg-white border-2 border-gray-300 rounded-xl shadow-md w-72 mx-auto overflow-hidden"
          >

            <div className="bg-blue-900 text-white text-center py-2">

              <h2 className="font-bold text-sm">
                MAZAGON DOCK SHIPBUILDERS LTD.
              </h2>

              <p className="text-[11px]">
                Vendor e-PASS
              </p>

            </div>

            <div className="p-3">

              <div className="flex gap-3">

                <div className="w-16 h-20 border rounded bg-gray-100 flex items-center justify-center text-[10px] text-gray-500">
                  PHOTO
                </div>

                <div className="text-[11px] space-y-1 flex-1">

                  <p>
                    <b>Name :</b> Rajesh Kumar
                  </p>

                  <p>
                    <b>Vendor :</b> Vishwakarma Engg.
                  </p>

                  <p>
                    <b>ID :</b> WK001
                  </p>

                  <p>
                    <b>Pass :</b> Permanent
                  </p>

                </div>

              </div>

              <hr className="my-3" />

              <div className="text-[11px] space-y-1">

                <div className="flex justify-between">
                  <span>
                    <b>Issued</b>
                  </span>
                  <span>
                    22-07-2026
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>
                    <b>Expiry</b>
                  </span>
                  <span>
                    31-12-2026
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>
                    <b>Renew</b>
                  </span>
                  <span>
                    30-12-2026
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>
                    <b>Status</b>
                  </span>

                  <span className="text-green-600 font-semibold">
                    Approved
                  </span>
                </div>

              </div>

              <div className="flex justify-between items-end mt-4">

                <div>

                  <div className="border-t w-20"></div>

                  <p className="text-[9px] text-center">
                    Authority sign
                  </p>

                </div>

                <div className="w-12 h-12 border rounded flex items-center justify-center bg-white p-1">

                  <QRCode
                    value="Worker ID: W-10001 | Name: Rahul Kumar | Pass No: P-2026-001"
                    size={40}
                  />

                </div>

              </div>

            </div>

          </div>

          <div className="flex justify-center mt-6">

            <button
              type="button"
              className="btn-primary"
              onClick={printPass}
            >
              🖨 Print Pass
            </button>

          </div>

        </div>
      )}

    </div>
  );
}
