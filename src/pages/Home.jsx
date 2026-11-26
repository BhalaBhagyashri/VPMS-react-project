import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { PASS_APPLICATIONS, ATTENDANCE, PURCHASE_ORDERS, STAGES } from '../data/mockData.js';

const STAT_CONFIG = {
  commercialAdmin: [
    { label: 'Active PO', value: PURCHASE_ORDERS.filter(p => p.status === 'Approved').length, tone: 'access' },
    { label: 'Executive logins', value: 2, tone: 'navy' },
  ],
  commercialExecutive: [
    { label: 'PO awaiting approval', value: PURCHASE_ORDERS.filter(p => p.status === 'Pending Approval').length, tone: 'gate' },
    { label: 'Total PO on record', value: PURCHASE_ORDERS.length, tone: 'navy' },
  ],
  contractor: [
    { label: 'Passes in workflow', value: PASS_APPLICATIONS.filter(a => a.stage >= 0 && a.stage < 4).length, tone: 'gate' },
    { label: 'Workers on site today', value: ATTENDANCE.filter(a => a.timeIn !== '—').length, tone: 'access' },
  ],
  deptAdmin: [
    { label: 'Dept. executive logins', value: 2, tone: 'navy' },
  ],
  deptExecutive: [
    { label: 'Pending recommendation', value: PASS_APPLICATIONS.filter(a => a.stage === 0).length, tone: 'gate' },
    
  ],
  safetyAdmin: [
    { label: 'Safety executive logins', value: 1, tone: 'navy' },
  ],
  safetyExecutive: [
    { label: 'Awaiting safety review', value: PASS_APPLICATIONS.filter(a => a.stage === 1).length, tone: 'gate' },
  ],
  hrAdmin: [
    { label: 'HR executive logins', value: 2, tone: 'navy' },
  ],
  hrExecutive: [
    { label: 'Awaiting HR recommendation', value: PASS_APPLICATIONS.filter(a => a.stage === 2).length, tone: 'gate' },
  ],
  security: [
    { label: 'Awaiting final approval', value: PASS_APPLICATIONS.filter(a => a.stage === 3).length, tone: 'gate' },
    { label: 'Workers inside premises', value: ATTENDANCE.filter(a => a.timeIn !== '—' && a.timeOut === '—').length, tone: 'access' },
  ],
};

const TONE_CLASSES = {
  access: 'bg-access-light text-access',
  gate: 'bg-gate-light text-gate',
  navy: 'bg-navy-800 text-white',
};

export default function Home() {
  const { user } = useAuth();
  const stats = STAT_CONFIG[user.roleKey] || [];

  return (
    <div className="space-y-8 max-w-6xl">
      <div>
        <p className="section-label mb-1">Dashboard</p>
        <h1 className="font-display text-2xl text-navy-900">Welcome back, {user.name.split(' ')[0]}.</h1>
        <p className="text-steel-500 text-sm mt-1">
          {user.role.label} · {user.role.group} Department
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-5">
            <div className={`inline-block px-2 py-0.5 rounded-sm text-xs font-medium mb-3 ${TONE_CLASSES[s.tone]}`}>
              Live
            </div>
            <div className="font-display text-3xl text-navy-900">{s.value}</div>
            <div className="text-sm text-steel-500 mt-1">{s.label}</div>
          </div>
        ))}
        <Link to={user.role.path} className="card p-5 flex flex-col justify-between hover:border-navy-700 transition-colors">
          <div className="text-sm text-steel-500">Go to your module</div>
          <div className="font-display text-lg text-navy-900 mt-2">{user.role.label} →</div>
        </Link>
      </div>

      <div className="card p-6">
        <p className="section-label mb-4">Pass application pipeline (organisation-wide)</p>
        <div className="flex items-center gap-1 overflow-x-auto pb-2">
          {STAGES.map((stage, i) => {
            const count = PASS_APPLICATIONS.filter((a) => a.stage === i).length;
            return (
              <div key={stage} className="flex items-center shrink-0">
                <div className="flex flex-col items-center px-3">
                  <div className="w-10 h-10 rounded-full bg-blue text-white flex items-center justify-center font-display text-sm">
                    {count}
                  </div>
                  <div className="text-[11px] text-steel-500 mt-2 text-center w-24">{stage}</div>
                </div>
                {i < STAGES.length - 1 && <div className="w-8 h-px bg-steel-100" />}
              </div>
            );
          })}
        </div>
        <p className="text-xs text-alertred mt-3">
          {PASS_APPLICATIONS.filter(a => a.stage === -1).length} application(s) currently rejected — see module for remarks.
        </p>
      </div>
    </div>
  );
}
