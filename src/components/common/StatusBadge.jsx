import React from 'react';

const TONES = {
  active: 'bg-access-light text-access',
  approved: 'bg-access-light text-access',
  verified: 'bg-access-light text-access',
  delivered: 'bg-access-light text-access',
  pending: 'bg-gate-light text-gate',
  'pending approval': 'bg-gate-light text-gate',
  'expiring soon': 'bg-gate-light text-gate',
  'under ai review': 'bg-gate-light text-gate',
  blocked: 'bg-alertred-light text-alertred',
  rejected: 'bg-alertred-light text-alertred',
  failed: 'bg-alertred-light text-alertred',
  denied: 'bg-alertred-light text-alertred',
};

export default function StatusBadge({ status }) {
  const tone = TONES[status?.toLowerCase()] || 'bg-steel-100 text-steel-500';
  return (
    <span className={`inline-block px-2 py-0.5 rounded-sm text-xs font-medium ${tone}`}>
      {status}
    </span>
  );
}
