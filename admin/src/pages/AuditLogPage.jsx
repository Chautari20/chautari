import { useCallback, useEffect, useRef, useState } from 'react';
import { listAuditLogs } from '../api/users';

const PAGE_SIZE = 20;

export default function AuditLogPage() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [inputVal, setInputVal] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const searchTimer = useRef(null);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await listAuditLogs({ page, pageSize: PAGE_SIZE, search });
      setLogs(res.logs || []);
      setTotal(res.total || 0);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  const handleSearch = (value) => {
    setInputVal(value);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      setSearch(value);
      setPage(1);
    }, 400);
  };

  const actionLabel = (action) => String(action || '').replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <div className="page-users">
      <div className="page-header">
        <div>
          <h2 className="page-title">Audit Log</h2>
          <p className="page-subtitle">{total.toLocaleString()} immutable administrator entries</p>
        </div>
        <div className="search-wrap">
          <svg className="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
            <path d="M16 16l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input className="search-input" value={inputVal} onChange={(e) => handleSearch(e.target.value)} placeholder="Search actor, action or item" />
        </div>
      </div>

      {error && <div className="page-error" role="alert">⚠ {error}</div>}

      <div className="table-wrap audit-table-wrap">
        <table className="u-table">
          <thead>
            <tr>
              <th className="u-th">When</th>
              <th className="u-th">Who</th>
              <th className="u-th">Action</th>
              <th className="u-th">Item</th>
              <th className="u-th">Details</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={5} className="u-cell-loading"><span className="table-spinner" />Loading…</td></tr>}
            {!loading && logs.length === 0 && <tr><td colSpan={5} className="u-cell-empty">No audit entries found.</td></tr>}
            {!loading && logs.map((entry) => (
              <tr className="u-row" key={entry.id}>
                <td className="u-cell u-cell-date">
                  {new Date(entry.created_at).toLocaleString('en-AU', { dateStyle: 'medium', timeStyle: 'short' })}
                </td>
                <td className="u-cell"><strong className="u-name">{entry.actor_email || 'Unknown administrator'}</strong></td>
                <td className="u-cell"><span className="audit-action">{actionLabel(entry.action)}</span></td>
                <td className="u-cell audit-item">
                  <strong>{entry.item_title || entry.item_id || '—'}</strong>
                  <span>{entry.item_type}{entry.item_id ? ` · ${entry.item_id}` : ''}</span>
                </td>
                <td className="u-cell audit-details">{Object.keys(entry.details || {}).length ? JSON.stringify(entry.details) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button className="page-btn" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>← Prev</button>
          <span className="page-info">Page {page} of {totalPages}</span>
          <button className="page-btn" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>Next →</button>
        </div>
      )}
    </div>
  );
}
