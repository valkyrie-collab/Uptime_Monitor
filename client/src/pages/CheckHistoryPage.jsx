import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getChecks } from '../api/monitors';

export default function CheckHistoryPage() {
  const { id } = useParams();
  const [checks, setChecks] = useState([]);
  const [limit, setLimit] = useState(50);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getChecks(id, limit)
      .then(setChecks)
      .finally(() => setLoading(false));
  }, [id, limit]);

  const visibleChecks = useMemo(() => {
    if (statusFilter === 'all') return checks;
    return checks.filter(c => c.status === statusFilter);
  }, [checks, statusFilter]);

  return (
    <section className="glass-panel p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <Link to={`/monitors/${id}`} className="text-sm font-medium text-slate-700 hover:text-slate-950">
            ← Back to Monitor
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 mt-2">Check History</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['all', 'up', 'down'].map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wide transition cursor-pointer ${
                statusFilter === status
                  ? 'bg-slate-900 text-white'
                  : 'glass-btn py-1.5! text-xs!'
              }`}
            >
              {status}
            </button>
          ))}

          <select
            value={limit}
            onChange={e => setLimit(Number(e.target.value))}
            className="glass-input w-auto! py-1.5! text-xs!"
          >
            <option value={25}>Last 25</option>
            <option value={50}>Last 50</option>
            <option value={100}>Last 100</option>
            <option value={200}>Last 200</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-slate-700 py-8 text-center">Loading checks...</p>
      ) : visibleChecks.length === 0 ? (
        <p className="text-slate-700 py-8 text-center">No checks match this view.</p>
      ) : (
        <div className="overflow-x-auto glass-tile">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-white/70 text-xs uppercase tracking-wider text-slate-600">
                <th className="py-3.5 px-4">Checked At</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Response Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/50">
              {visibleChecks.map(c => (
                <tr key={c._id} className="hover:bg-white/40 transition">
                  <td className="py-3 px-4 text-slate-800">
                    {new Date(c.checked_at).toLocaleString()}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        c.status === 'up'
                          ? 'bg-emerald-500/15 text-emerald-900 border border-emerald-500/30'
                          : 'bg-rose-500/15 text-rose-900 border border-rose-500/30'
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${c.status === 'up' ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                      {c.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-slate-800">
                    {c.resp_time_ms} ms
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}