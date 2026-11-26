import React from 'react';
import ExecutiveLoginManager from '../../components/common/ExecutiveLoginManager.jsx';
import { EXEC_LOGINS } from '../../data/mockData.js';

export default function HRAdmin() {
  return (
    <ExecutiveLoginManager
      title="HR Admin (HOD)"
      deptLabel="HR-Contract Cell"
      deptOptions={['HR-Contract Cell']}
      initialData={EXEC_LOGINS.hr}
    />
  );
}
