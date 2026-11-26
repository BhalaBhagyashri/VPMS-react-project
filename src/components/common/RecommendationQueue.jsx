import React, { useState } from 'react';
import { STAGES } from '../../data/mockData.js';
import StatusBadge from './StatusBadge.jsx';
import Modal from './Modal.jsx';

function stageStatus(stage) {
  if (stage === -1) return 'Rejected';
  return STAGES[stage];
}

/**
 * readyStage: the numeric stage value that means "in this role's queue, awaiting action"
 * nextStage: stage value to move to on "recommend/approve"
 * actionVerb: e.g. "Recommend", "Approve"
 */
export default function RecommendationQueue({ title, subtitle, applications, setApplications, readyStage, nextStage, actionVerb = 'Recommend' }) {
  const [remarksModal, setRemarksModal] = useState(null); // { app, decision }
  const [remarkText, setRemarkText] = useState('');

  const queue = applications.filter((a) => a.stage === readyStage);
  const history = applications.filter((a) => a.stage !== readyStage);

  const openDecision = (app, decision) => {
    setRemarksModal({ app, decision });
    setRemarkText(decision === 'reject' ? 'Hold — ' : 'Cleared — ');
  };

  const confirmDecision = () => {
    const { app, decision } = remarksModal;
    setApplications((prev) =>
      prev.map((a) =>
        a.id === app.id
          ? { ...a, stage: decision === 'reject' ? -1 : nextStage, remarks: remarkText, updated: 'Just now' }
          : a
      )
    );
    setRemarksModal(null);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <p className="section-label mb-1">{title}</p>
        <h1 className="font-display text-2xl text-navy-900">Pass application queue</h1>
        {subtitle && <p className="text-steel-500 text-sm mt-1">{subtitle}</p>}
      </div>

      <div className="card">
        <div className="px-4 py-3 border-b border-steel-100 flex items-center justify-between">
          <span className="text-sm font-medium text-navy-900">Awaiting your action ({queue.length})</span>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Application</th>
              <th>Worker</th>
              <th>Firm</th>
              <th>Type</th>
              <th>Updated</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {queue.length === 0 && (
              <tr><td colSpan={6} className="text-center text-steel-500 py-6">Queue is clear — nothing awaiting review.</td></tr>
            )}
            {queue.map((a) => (
              <tr key={a.id}>
                <td className="pass-id">{a.id}</td>
                <td>{a.worker}</td>
                <td>{a.firm}</td>
                <td>{a.type}</td>
                <td className="text-steel-500">{a.updated}</td>
                <td>
                  <div className="flex gap-2 justify-end">
                    <button className="btn-secondary !py-1 !px-3" onClick={() => openDecision(a, 'reject')}>Hold / Reject</button>
                    <button className="btn-primary !py-1 !px-3" onClick={() => openDecision(a, 'proceed')}>{actionVerb}</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <div className="px-4 py-3 border-b border-steel-100">
          <span className="text-sm font-medium text-navy-900">All other applications — status &amp; remarks</span>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Application</th>
              <th>Worker</th>
              <th>Current stage</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            {history.map((a) => (
              <tr key={a.id}>
                <td className="pass-id">{a.id}</td>
                <td>{a.worker}</td>
                <td><StatusBadge status={stageStatus(a.stage)} /></td>
                <td className="text-steel-500">{a.remarks}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={!!remarksModal} title={remarksModal?.decision === 'reject' ? 'Hold / reject application' : `${actionVerb} application`} onClose={() => setRemarksModal(null)}>
        {remarksModal && (
          <div className="space-y-4">
            <p className="text-sm text-steel-500">
              {remarksModal.app.id} — {remarksModal.app.worker} ({remarksModal.app.firm})
            </p>
            <div>
              <label className="text-xs font-medium text-steel-500 mb-1 block">Remarks</label>
              <textarea className="input-field" rows={3} value={remarkText} onChange={(e) => setRemarkText(e.target.value)} />
            </div>
            <button className={remarksModal.decision === 'reject' ? 'btn-primary w-full !bg-alertred hover:!bg-alertred' : 'btn-primary w-full'} onClick={confirmDecision}>
              Confirm {remarksModal.decision === 'reject' ? 'hold / reject' : actionVerb.toLowerCase()}
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
