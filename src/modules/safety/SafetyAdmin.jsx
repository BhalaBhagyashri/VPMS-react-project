import React, { useState } from 'react';
import ExecutiveLoginManager from '../../components/common/ExecutiveLoginManager.jsx';
import { EXEC_LOGINS } from '../../data/mockData.js';

const COMPLIANCE_MASTERS = [
  'Working at Height Certificate',
  'Confined Space Entry Training',
  'Hot Work Permit Training',
  'PPE Fitness Certificate',
  'Fire Safety Induction',
];

export default function SafetyAdmin() {
  const [masters, setMasters] = useState(COMPLIANCE_MASTERS);
  const [newDoc, setNewDoc] = useState('');

  const addMaster = (e) => {
    e.preventDefault();
    if (!newDoc.trim()) return;
    setMasters([...masters, newDoc.trim()]);
    setNewDoc('');
  };

  return (
    <div className="space-y-8">
      <ExecutiveLoginManager
        title="Safety Admin (HOD)"
        deptLabel="Safety Section"
        deptOptions={['Safety']}
        initialData={EXEC_LOGINS.safety}
      />

      <div className="card p-6 max-w-5xl">
        <p className="section-label mb-1">Compliance masters</p>
        <h2 className="font-display text-xl text-navy-900 mb-4">Documents required under safety compliance</h2>
        <ul className="space-y-2 mb-4">
          {masters.map((m, i) => (
            <li key={i} className="flex items-center justify-between border-b border-steel-100 py-2 text-sm">
              <span>{m}</span>
              <button
                className="text-alertred text-xs"
                onClick={() => setMasters(masters.filter((_, idx) => idx !== i))}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        <form onSubmit={addMaster} className="flex gap-2">
          <input
            className="input-field"
            placeholder="Add a required document…"
            value={newDoc}
            onChange={(e) => setNewDoc(e.target.value)}
          />
          <button className="btn-primary shrink-0" type="submit">Add to master</button>
        </form>
      </div>
    </div>
  );
}
