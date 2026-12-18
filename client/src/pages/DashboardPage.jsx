import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMonitors, toggleMonitor, deleteMonitor } from '../api/monitors';

export default function DashboardPage() {
  const [monitors, setMonitors] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setMonitors(await getMonitors());//trying, retrieving all the monitors
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load monitors');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const activeCount = useMemo(
    () => monitors.filter(m => m.is_active).length,// showing only the active monitor
    [monitors]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return monitors;
    return monitors.filter(
      m => m.name.toLowerCase().includes(q) || m.url.toLowerCase().includes(q)
    );
  }, [monitors, query]);

  const handleToggle = async (id) => {
    const updated = await toggleMonitor(id);
    setMonitors(prev => prev.map(m => (m._id === id ? updated : m)));
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this monitor and all its check history?')) return;
    await deleteMonitor(id);
    setMonitors(prev => prev.filter(m => m._id !== id));
  };

  if (loading) {
    return <div className="glass-panel p-10 text-center text-slate-700">Loading monitors...</div>;
  }

  if (error) {
    return (
      <div className="glass-panel p-6 border-rose-300 text-rose-900">
        {error}
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="glass-panel p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-700/80">
            Live Endpoint Overview
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">
            Monitors
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="glass-tile px-4 py-2 text-sm">
            <span className="text-slate-600">Active: </span>
            <strong className="text-slate-900">{activeCount}</strong>
            <span className="text-slate-500"> / {monitors.length}</span>
          </div>
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Filter by name or URL..."
            className="glass-input w-60!"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel p-12 text-center space-y-3">
          <p className="text-slate-700 font-medium">
            {monitors.length === 0 ? 'No monitors configured yet.' : 'No monitors match your filter.'}
          </p>
          <Link to="/monitors/new" className="glass-btn-primary">
            Create a Monitor
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map(m => (
            <article
              key={m._id}
              className="glass-panel p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-white/65 transition"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                      m.is_active ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.7)]' : 'bg-slate-400'
                    }`}
                  />
                  <Link
                    to={`/monitors/${m._id}`}
                    className="text-lg font-semibold text-slate-900 hover:text-orange-700 truncate transition"
                  >
                    {m.name}
                  </Link>
                  <span className="glass-tile px-2.5 py-0.5 text-xs font-medium text-slate-700">
                    {m.is_active ? 'Active' : 'Paused'}
                  </span>
                </div>
                <p className="text-sm text-slate-600 truncate">
                  {m.url} <span className="mx-1.5 text-slate-400">•</span> Every {m.interval_min} min
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button onClick={() => handleToggle(m._id)} className="glass-btn">
                  {m.is_active ? 'Pause' : 'Resume'}
                </button>
                <Link to={`/monitors/${m._id}`} className="glass-btn">
                  Details
                </Link>
                <button onClick={() => handleDelete(m._id)} className="glass-btn-danger">
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}