import React, { useState } from "react";
import DataTable from "../../components/common/DataTable.jsx";
import Modal from "../../components/common/Modal.jsx";
import { PURCHASE_ORDERS } from "../../data/mockData.js";

export default function CommercialExecutive() {

  const [pos, setPos] = useState(PURCHASE_ORDERS);

  // NEW
  const [showForm, setShowForm] = useState(false);

  const [bulkOpen, setBulkOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const [form, setForm] = useState({
    poNo: "",
    department: "SB-Commercial",
    contractor: "",
    email: "",
    start: "",
    end: "",
    qty: "",
    validity: "",
    document: null,
  });

  // ==========================
  // ADD PURCHASE ORDER
  // ==========================

  const addPO = (e) => {
    e.preventDefault();

    if (!form.poNo || !form.contractor || !form.email) return;

    const newPO = {
      ...form,
      status: "Pending Approval",
      mail: "Pending",
      document: form.document
        ? form.document.name
        : "No Document",
    };

    setPos([newPO, ...pos]);

    setForm({
      poNo: "",
      department: "SB-Commercial",
      contractor: "",
      email: "",
      start: "",
      end: "",
      qty: "",
      validity: "",
      document: null,
    });

    // Close Full Page Form
    setShowForm(false);
  };

  // ==========================
  // APPROVE
  // ==========================

  const approve = (poNo) => {
    setPos((prev) =>
      prev.map((p) =>
        p.poNo === poNo
          ? {
              ...p,
              status: "Approved",
              mail: "Credentials Sent",
            }
          : p
      )
    );
  };

  // ==========================
  // BLOCK
  // ==========================

  const blockPO = (poNo) => {
    setPos((prev) =>
      prev.map((p) =>
        p.poNo === poNo
          ? {
              ...p,
              status: "Blocked",
            }
          : p
      )
    );
  };

  // ==========================
  // EDIT
  // ==========================

  const editPO = (po) => {
    setForm({
      poNo: po.poNo,
      department: po.department,
      contractor: po.contractor,
      email: po.email,
      start: po.start,
      end: po.end,
      qty: po.qty,
      validity: po.validity,
      document: null,
    });

    setEditOpen(true);
  };

  // ==========================
  // UPDATE
  // ==========================

  const updatePO = (e) => {
    e.preventDefault();

    setPos((prev) =>
      prev.map((p) =>
        p.poNo === form.poNo
          ? {
              ...p,
              ...form,
            }
          : p
      )
    );

    setEditOpen(false);
  };

  return (
    <div className="space-y-6 max-w-7xl">

  {/* ===========================
      FULL PAGE MANUAL PO FORM
  ============================ */}

  {showForm ? (

    <div className="card p-8">

      <div className="flex items-center justify-between border-b pb-4 mb-6">

        <div>

          <p className="section-label">
            Commercial Executive
          </p>

          <h1 className="font-display text-2xl text-navy-900">
            Manual Purchase Order Entry
          </h1>

        </div>

        <button
          className="btn-secondary"
          onClick={() => setShowForm(false)}
        >
          ← Back
        </button>

      </div>

      <form
        onSubmit={addPO}
        className="space-y-5"
      >

        <div>

          <label className="block text-xs font-medium text-steel-500 mb-1">
            PO Number
          </label>

          <input
            className="input-field"
            placeholder="PO-2026-001"
            value={form.poNo}
            onChange={(e) =>
              setForm({
                ...form,
                poNo: e.target.value,
              })
            }
          />

        </div>

        <div>

          <label className="block text-xs font-medium text-steel-500 mb-1">
            Contract Awarding Department
          </label>

          <select
            className="input-field"
            value={form.department}
            onChange={(e) =>
              setForm({
                ...form,
                department: e.target.value,
              })
            }
          >
            <option>SB-Commercial</option>
            <option>SB-Material Purchase</option>
            <option>SB-Project Management</option>
            <option>OTS</option>
            <option>IT Purchase</option>
          </select>

        </div>

        <div>

          <label className="block text-xs font-medium text-steel-500 mb-1">
            Contract Awarded Firm
          </label>

          <input
            className="input-field"
            placeholder="ABC Pvt Ltd"
            value={form.contractor}
            onChange={(e) =>
              setForm({
                ...form,
                contractor: e.target.value,
              })
            }
          />

        </div>

        <div>

          <label className="block text-xs font-medium text-steel-500 mb-1">
            Registered Email
          </label>

          <input
            type="email"
            className="input-field"
            placeholder="firm@email.com"
            value={form.email}
            onChange={(e) =>
              setForm({
                ...form,
                email: e.target.value,
              })
            }
          />

        </div>

        <div className="grid grid-cols-2 gap-4">

          <div>

            <label className="block text-xs font-medium text-steel-500 mb-1">
              Start Date
            </label>

            <input
              type="date"
              className="input-field"
              value={form.start}
              onChange={(e) =>
                setForm({
                  ...form,
                  start: e.target.value,
                })
              }
            />

          </div>

          <div>

            <label className="block text-xs font-medium text-steel-500 mb-1">
              End Date
            </label>

            <input
              type="date"
              className="input-field"
              value={form.end}
              onChange={(e) =>
                setForm({
                  ...form,
                  end: e.target.value,
                })
              }
            />

          </div>

        </div>

        <div>

          <label className="block text-xs font-medium text-steel-500 mb-1">
            Line Item Quantity
          </label>

          <input
            type="number"
            className="input-field"
            value={form.qty}
            onChange={(e) =>
              setForm({
                ...form,
                qty: e.target.value,
              })
            }
          />

        </div>

        <div>

          <label className="block text-xs font-medium text-steel-500 mb-1">
            Login Validity Date
          </label>

          <input
            type="date"
            className="input-field"
            value={form.validity}
            onChange={(e) =>
              setForm({
                ...form,
                validity: e.target.value,
              })
            }
          />

        </div>

        <div>

          <label className="block text-xs font-medium text-steel-500 mb-1">
            Upload PO Document
          </label>

          <input
            type="file"
            className="input-field"
            accept=".pdf,.doc,.docx"
            onChange={(e) =>
              setForm({
                ...form,
                document: e.target.files[0],
              })
            }
          />

        </div>

        <div className="flex gap-3 pt-4">

          <button
            type="button"
            className="btn-secondary flex-1"
            onClick={() => setShowForm(false)}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="btn-primary flex-1"
          >
            Save Purchase Order
          </button>

        </div>

      </form>

    </div>

  ) : (

    <>
      {/* Header */}

      <div className="flex items-center justify-between">

        <div>

          <p className="section-label mb-1">
            Commercial Executive
          </p>

          <h1 className="font-display text-2xl text-navy-900">
            Purchase Orders
          </h1>

          <p className="text-steel-500 text-sm mt-1">
            Create Purchase Orders, upload PO documents,
            approve/block POs and automatically send login
            credentials to awarded contractor.
          </p>

        </div>

        <div className="flex gap-2">

          <button
            className="btn-secondary"
            onClick={() => setBulkOpen(true)}
          >
            Bulk Import
          </button>

          <button
            className="btn-primary"
            onClick={() => setShowForm(true)}
          >
            + Manual PO Entry
          </button>

        </div>

      </div>

      {/* DataTable */}

      <DataTable
        filename="PurchaseOrders.csv"
        columns={[
          { key: "poNo", label: "PO No.", mono: true },
          { key: "department", label: "Department" },
          { key: "contractor", label: "Awarded Firm" },
          { key: "email", label: "Registered Email" },
          { key: "start", label: "Start Date" },
          { key: "end", label: "End Date" },
          { key: "qty", label: "Line Item Qty" },
          { key: "validity", label: "Login Validity" },
          { key: "status", label: "Status", badge: true },
          { key: "mail", label: "Mail Status" },
          { key: "document", label: "PO Document" },
        ]}
        rows={pos}
      />

      {/* Pending Approval starts here */}
      <div className="card p-4">

  <p className="section-label mb-4">
    Pending Approval
  </p>

  <div className="space-y-3">

    {pos.length > 0 ? (

      pos.map((po) => (

        <div
          key={po.poNo}
          className="flex items-center justify-between border rounded-lg p-4"
        >

          <div>

            <h3 className="font-semibold">
              {po.poNo}
            </h3>

            <p className="text-sm text-steel-500">
              {po.contractor}
            </p>

          </div>

          <div className="flex gap-2">

            <button
              className="btn-primary"
              onClick={() => approve(po.poNo)}
            >
              Approve
            </button>

            <button
              className="btn-secondary"
              onClick={() => blockPO(po.poNo)}
            >
              Block
            </button>

            <button
              className="btn-ghost border"
              onClick={() => editPO(po)}
            >
              Edit
            </button>

          </div>

        </div>

      ))

    ) : (

      <p className="text-sm text-steel-500">
        No Purchase Orders Available.
      </p>

    )}

  </div>

</div>

</>

)}

{/* ===========================
    BULK IMPORT MODAL
=========================== */}

<Modal
  open={bulkOpen}
  title="Bulk Import Purchase Orders"
  onClose={() => setBulkOpen(false)}
>

  <p className="text-sm text-steel-500 mb-4">
    Upload the Excel sheet and corresponding PO documents.
  </p>

  <div className="space-y-4">

    <div>

      <label className="block text-xs font-medium text-steel-500 mb-1">
        Excel File
      </label>

      <input
        type="file"
        accept=".xlsx,.xls,.csv"
        className="input-field"
      />

    </div>

    <div>

      <label className="block text-xs font-medium text-steel-500 mb-1">
        PO Documents
      </label>

      <input
        type="file"
        multiple
        accept=".pdf"
        className="input-field"
      />

    </div>

    <button
      className="btn-primary w-full"
      onClick={() => setBulkOpen(false)}
    >
      Upload & Import
    </button>

  </div>

</Modal>

{/* ===========================
    EDIT PURCHASE ORDER
=========================== */}

<Modal
  open={editOpen}
  title="Edit Purchase Order"
  onClose={() => setEditOpen(false)}
>

  <form
    onSubmit={updatePO}
    className="space-y-4"
  >

    <div>

      <label className="block text-xs font-medium text-steel-500 mb-1">
        Contractor Name
      </label>

      <input
        className="input-field"
        value={form.contractor}
        onChange={(e) =>
          setForm({
            ...form,
            contractor: e.target.value,
          })
        }
      />

    </div>

    <div>

      <label className="block text-xs font-medium text-steel-500 mb-1">
        Line Item Quantity
      </label>

      <input
        type="number"
        className="input-field"
        value={form.qty}
        onChange={(e) =>
          setForm({
            ...form,
            qty: e.target.value,
          })
        }
      />

    </div>

    <div>

      <label className="block text-xs font-medium text-steel-500 mb-1">
        Login Validity Date
      </label>

      <input
        type="date"
        className="input-field"
        value={form.validity}
        onChange={(e) =>
          setForm({
            ...form,
            validity: e.target.value,
          })
        }
      />

    </div>

    <button
      type="submit"
      className="btn-primary w-full"
    >
      Update Purchase Order
    </button>

  </form>

</Modal>

</div>

);

}