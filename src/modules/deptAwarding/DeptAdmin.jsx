import React from 'react';
import ExecutiveLoginManager from '../../components/common/ExecutiveLoginManager.jsx';
import { EXEC_LOGINS } from '../../data/mockData.js';

export default function DeptAdmin() {
  return (
    <ExecutiveLoginManager
      title="Contract Awarding Dept (HOD) Admin"
      deptLabel="Awarding Department"
      deptOptions={['Ship Building', 'EY-Commercials', 'Finance', 'CIT']}
      initialData={EXEC_LOGINS.dept}
    />
  );
}
