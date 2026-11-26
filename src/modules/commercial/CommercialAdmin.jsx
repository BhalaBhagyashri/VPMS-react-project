import React from 'react';
import ExecutiveLoginManager from '../../components/common/ExecutiveLoginManager.jsx';
import { EXEC_LOGINS } from '../../data/mockData.js';

export default function CommercialAdmin() {
  return (
    <ExecutiveLoginManager
      title="Commercial (HOD) Admin"
      deptLabel="Commercial Department"
      deptOptions={['SB-Material Purchase', 'OTS', 'SB-Commercial', 'EY-Commercials', 'SB-Project Management', 'IT-Purchase']}
      initialData={EXEC_LOGINS.commercial}
    />
  );
}
