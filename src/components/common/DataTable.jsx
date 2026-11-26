import React, { useMemo, useState } from 'react';
import { exportToCSV } from '../../data/mockData.js';
import StatusBadge from './StatusBadge.jsx';
import {
  Search,
  FileText,
  CheckCircle,
  XCircle,
  Download,
  CalendarDays,
} from 'lucide-react';
/**
 * columns: [{ key, label, badge?: bool, mono?: bool }]
 * rows: array of objects
 */
export default function DataTable({ columns, rows, filename = 'export.csv', searchable = true, actions }) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    if (!query.trim()) return rows;
    const q = query.toLowerCase();
    return rows.filter((r) =>
      Object.values(r).some((v) => String(v).toLowerCase().includes(q))
    );
  }, [rows, query]);
  
{!open && (
  <>
    <DataTable
      columns={columns}
      rows={logins.map((l, i) => ({ ...l, _idx: i }))}
      filename="executive-logins.csv"
      actions={null}
    />

    {/* Quick Actions */}
    <div className="card p-4">
      ...
    </div>
  </>
)}
  return (
    <div className="card">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-steel-100">
        {searchable ? (
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by any field…"
            className="input-field max-w-xs"
          />
        ) : <div />}
          <div className="flex items-center gap-2 flex-wrap">
          {actions}

          {/* Dark blue button */}
          <button
            onClick={() =>
              exportToCSV(
                filename.replace('.csv', '') + '.csv',
                filtered
              )
            }
            className="btn-primary flex items-center gap-2"
          >
            <Download size={16} />
            Excel / CSV
          </button>

          {/* Secondary button */}
          <button
            onClick={() => window.print()}
            className="btn-secondary flex items-center gap-2"
          ><FileText size={16} />
            PDF
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key}>{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="text-center text-steel-500 py-6">
                  No matching records.
                </td>
              </tr>
            )}
            {filtered.map((row, i) => (
              <tr key={i}>
                {columns.map((c) => (
                  <td key={c.key} className={c.mono ? 'pass-id' : ''}>
                    {c.badge ? <StatusBadge status={row[c.key]} /> : row[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        
      </div>
    </div>
  );
}
