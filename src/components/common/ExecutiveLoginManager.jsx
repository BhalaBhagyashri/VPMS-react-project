import React, { useState } from "react";
import DataTable from "./DataTable.jsx";

export default function ExecutiveLoginManager({
  title,
  deptOptions,
  initialData,
  deptLabel = "Department",
}) {
  const [logins, setLogins] = useState(initialData);

  // Page States
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showBulkForm, setShowBulkForm] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    dept: deptOptions[0],
    validTill: "",
  });

  const columns = [
    { key: "name", label: "Name" },
    { key: "email", label: "Registered Email" },
    { key: "dept", label: deptLabel },
    { key: "validTill", label: "Login Valid Till" },
    { key: "status", label: "Status", badge: true },
  ];

  // Create Login
  const addLogin = (e) => {
    e.preventDefault();

    if (!form.name || !form.email) return;

    setLogins([
      {
        ...form,
        status: "Active",
      },
      ...logins,
    ]);

    setForm({
      name: "",
      email: "",
      dept: deptOptions[0],
      validTill: "",
    });

    setShowCreateForm(false);
  };

  // Block / Reactivate
  const toggleStatus = (idx) => {
    setLogins((prev) =>
      prev.map((item, i) =>
        i === idx
          ? {
              ...item,
              status:
                item.status === "Active"
                  ? "Blocked"
                  : "Active",
            }
          : item
      )
    );
  };

  return (
    <div className="space-y-6 max-w-7xl">

      {showCreateForm ? (

        <div className="card p-8">

          {/* Header */}

          <div className="flex items-center justify-between border-b pb-6 mb-8">

            <div>

              <p className="section-label">
                {title}
              </p>

              <h1 className="font-display text-3xl text-navy-900">
                Create Executive Login
              </h1>

              <p className="text-steel-500 mt-2">
                Create login credentials for department executives.
              </p>

            </div>

            <button
              className="btn-secondary"
              onClick={() => setShowCreateForm(false)}
            >
              ← Back
            </button>

          </div>

          <form
            onSubmit={addLogin}
            className="space-y-8"
          >

            <div className="grid lg:grid-cols-2 gap-6">

              <div>

                <label className="block text-sm font-medium mb-2">
                  Full Name
                </label>

                <input
                  className="input-field"
                  placeholder="Enter Full Name"
                  value={form.name}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      name: e.target.value,
                    })
                  }
                />

              </div>

              <div>

                <label className="block text-sm font-medium mb-2">
                  Registered Email
                </label>

                <input
                  type="email"
                  className="input-field"
                  placeholder="name@email.com"
                  value={form.email}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      email: e.target.value,
                    })
                  }
                />

              </div>

              <div>

                <label className="block text-sm font-medium mb-2">
                  {deptLabel}
                </label>

                <select
                  className="input-field"
                  value={form.dept}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      dept: e.target.value,
                    })
                  }
                >
                  {deptOptions.map((dept) => (
                    <option key={dept}>
                      {dept}
                    </option>
                  ))}
                </select>

              </div>

              <div>

                <label className="block text-sm font-medium mb-2">
                  Login Valid Till
                </label>

                <input
                  type="date"
                  className="input-field"
                  value={form.validTill}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      validTill: e.target.value,
                    })
                  }
                />

              </div>

            </div>

            <div className="flex justify-end gap-4 pt-4">

              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowCreateForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="btn-primary"
              >
                Create & Email Credentials
              </button>

            </div>

          </form>

        </div>

      ) : showBulkForm ? (
        <div className="card p-8">

  {/* Header */}

  <div className="flex items-center justify-between border-b pb-6 mb-8">

    <div>

      <p className="section-label">
        {title}
      </p>

      <h1 className="font-display text-3xl text-navy-900">
        Bulk Upload Executive Logins
      </h1>

      <p className="text-steel-500 mt-2">
        Upload an Excel file to create multiple executive login accounts.
      </p>

    </div>

    <button
      className="btn-secondary"
      onClick={() => setShowBulkForm(false)}
    >
      ← Back
    </button>

  </div>

  {/* Upload Card */}

  <div className="grid lg:grid-cols-2 gap-8">

    <div className="card border p-6">

      <h2 className="text-xl font-semibold mb-4">
        Upload Excel File
      </h2>

      <p className="text-sm text-steel-500 mb-5">
        Upload the standard Executive Login template.
      </p>

      <input
        type="file"
        accept=".xlsx,.xls,.csv"
        className="input-field"
      />

    </div>

    <div className="card border p-6 bg-slate-50">

      <h2 className="text-xl font-semibold mb-4">
        Instructions
      </h2>

      <ul className="list-disc ml-5 space-y-2 text-sm text-steel-500">

        <li>Use only the official upload template.</li>

        <li>Department names must match the master list.</li>

        <li>Email IDs should be unique.</li>

        <li>Passwords are generated automatically.</li>

        <li>Credentials will be emailed after successful upload.</li>

      </ul>

    </div>

  </div>

  {/* Buttons */}

  <div className="flex justify-end gap-4 mt-8">

    <button
      className="btn-secondary"
      onClick={() => setShowBulkForm(false)}
    >
      Cancel
    </button>

    <button
      className="btn-primary"
      onClick={() => {
        alert("Executive Logins Uploaded Successfully");
        setShowBulkForm(false);
      }}
    >
      Upload & Process
    </button>

  </div>

</div>

) : (

<>

  {/* Header */}

  <div>

    <p className="section-label mb-1">
      {title}
    </p>

    <h1 className="font-display text-2xl text-navy-900">
      Executive Logins
    </h1>

    <p className="text-steel-500 text-sm mt-1">
      Create, edit or deactivate executive logins.
      Credentials are automatically emailed after creation.
    </p>

    <div className="flex gap-3 mt-5">

      <button
        className="btn-secondary"
        onClick={() => setShowBulkForm(true)}
      >
        Bulk Upload
      </button>

      <button
        className="btn-primary"
        onClick={() => setShowCreateForm(true)}
      >
        + New Executive Login
      </button>

    </div>

  </div>

  {/* Data Table */}

  <DataTable
    columns={columns}
    rows={logins.map((item, index) => ({
      ...item,
      _idx: index,
    }))}
    filename="executive-logins.csv"
    actions={null}
  />

  {/* Quick Actions */}

  <div className="card p-4">

    <p className="section-label mb-3">
      Quick Actions
    </p>

    <div className="flex flex-wrap gap-2">

      {logins.map((item, index) => (

        <button
          key={index}
          onClick={() => toggleStatus(index)}
          className="btn-ghost border border-steel-100"
        >
          {item.status === "Active"
            ? "Block"
            : "Reactivate"}{" "}
          — {item.name}
        </button>

      ))}

    </div>

    <p className="text-xs text-steel-500 mt-3">
      Forgot password or username reset requests are sent to the registered email address.
    </p>

  </div>

</>

)}

</div>

);

}