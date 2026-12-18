import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { checkNow, deleteMonitor, getMonitor, getStats, toggleMonitor } from '../api/monitors';

export default function MonitorDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [monitor, setMonitor] = useState(null);
  const [stats, setStats] = useState(null);
  const [lastCheck, setLastCheck] = useState(null);
  const [checking, setChecking] = useState(false);
  const [syncingStats, setSyncingStats] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    let retryTimer;

    const loadInitial = async () => {
      try {
        const [m, s] = await Promise.all([getMonitor(id), getStats(id)]);
        if (cancelled) return;
        setMonitor(m);
        setStats(s);

        // If just created and the background check hasn't landed yet, poll briefly
        if (location.state?.justCreated && (s?.total_checks ?? 0) === 0) {
          setSyncingStats(true);
          let attempts = 0;

          const poll = async () => {
            if (cancelled) return;
            attempts += 1;
            const nextStats = await getStats(id);//calling getStats(id) increase total_checks by 1
            if (cancelled) return;
            setStats(nextStats);

            if ((nextStats?.total_checks ?? 0) > 0 || attempts >= 6) { //exit if we get stats
              setSyncingStats(false);
              return;
            }
            retryTimer = setTimeout(poll, 1500);
          };

          retryTimer = setTimeout(poll, 1200); //after calling loadInitial this part rans after waiting 1.2secs
                                               //and invoke poll if the poll succeed out in first try or try 6time 1.5secs interval
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Monitor not found');
        }
      }
    };

    loadInitial();

    return () => { //clean up if we leave the page or change id, location data
      cancelled = true;
      clearTimeout(retryTimer);
    };
  }, [id, location.state?.justCreated]);

  const handleCheckNow = async () => {
    setChecking(true);
    try {
      const result = await checkNow(id); //getting all check result data
      setLastCheck(result);
      setStats(await getStats(id));
    } finally {
      setChecking(false);
    }
  };

  const handleToggle = async () => {
    setMonitor(await toggleMonitor(id)); //setting active status
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this monitor?')) return;
    await deleteMonitor(id);
    navigate('/');
  };

  if (error) {
    return <div className="glass-panel p-6 border-rose-300 text-rose-900">{error}</div>;
  }

  if (!monitor) {
    return <div className="glass-panel p-10 text-center text-slate-700">Loading monitor...</div>;
  }

  return (
    <section className="space-y-6">
      <div className="glass-panel p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="space-y-1.5">
            <Link to="/" className="text-sm font-medium text-slate-700 hover:text-slate-950">
              ← Back to Dashboard
            </Link>
            <div className="flex items-center gap-3 pt-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{monitor.name}</h1>
              <span className="glass-tile px-3 py-1 text-xs font-semibold text-slate-800">
                {monitor.is_active ? 'Active' : 'Paused'}
              </span>
            </div>
            <p className="text-sm text-slate-600 break-all">
              {monitor.url} • Every {monitor.interval_min} min
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button onClick={handleCheckNow} disabled={checking} className="glass-btn-primary">
              {checking ? 'Checking...' : 'Run Check Now'}
            </button>
            <button onClick={handleToggle} className="glass-btn">
              {monitor.is_active ? 'Pause' : 'Resume'}
            </button>
            <Link to={`/monitors/${id}/edit`} className="glass-btn">Edit</Link>
            <button onClick={handleDelete} className="glass-btn-danger">Delete</button>
          </div>
        </div>

        {lastCheck && (
          <div className="glass-tile px-4 py-3 flex items-center justify-between text-sm">
            <span className="text-slate-700">Manual check completed</span>
            <span className="font-semibold text-slate-900">
              <span className={lastCheck.status === 'up' ? 'text-emerald-700' : 'text-rose-700'}>
                {lastCheck.status.toUpperCase()}
              </span>{' '}
              · {lastCheck.resp_time_ms} ms
            </span>
          </div>
        )}

        {syncingStats && (
          <p className="text-xs font-medium text-slate-600">
            Waiting for initial background check to finish...
          </p>
        )}

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="glass-tile p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-600">24h Uptime</div>
            <div className="text-3xl font-bold text-slate-900 mt-1.5">
              {stats?.uptime_per != null ? `${stats.uptime_per}%` : '—'}
            </div>
          </div>
          <div className="glass-tile p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-600">Avg Response</div>
            <div className="text-3xl font-bold text-slate-900 mt-1.5">
              {stats?.avg_resp_ms != null ? `${stats.avg_resp_ms} ms` : '—'}
            </div>
          </div>
          <div className="glass-tile p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-600">24h Checks</div>
            <div className="text-3xl font-bold text-slate-900 mt-1.5">
              {stats?.total_checks ?? 0}
            </div>
          </div>
        </div>

        <div className="pt-2">
          <Link to={`/monitors/${id}/checks`} className="glass-btn">
            Inspect Check History Logs →
          </Link>
        </div>
      </div>
    </section>
  );
}