import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createMonitor } from '../api/monitors';

export default function CreateMonitorPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', url: '', interval_min: 5 });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setSubmitting(true);//setting submitting to true to prevent accidental double button double click
      const created = await createMonitor({ //calls createMonitor function from api/monitors.js
        name: form.name.trim(),
        url: form.url.trim(),
        interval_min: Number(form.interval_min),
      });
      navigate(`/monitors/${created._id}`, { state: { justCreated: true } });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create monitor');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-3xl mx-auto grid md:grid-cols-[1.35fr_0.85fr] gap-6 items-start">
      <div className="glass-panel p-6 sm:p-8 space-y-6">
        <div>
          <Link to="/" className="text-sm font-medium text-slate-700 hover:text-slate-950">
            ← Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 mt-2">Create Monitor</h1>
          <p className="text-sm text-slate-600 mt-1">
            An initial health check runs in the background right after creation.
          </p>
        </div>

        {error && (
          <div className="glass-tile p-3.5 border-rose-300 text-sm text-rose-900">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1.5">Monitor Name</label>
            <input
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}//it overwrites only name
              placeholder="Checkout API"
              className="glass-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1.5">Endpoint URL</label>
            <input
              required
              type="url"
              value={form.url}
              onChange={e => setForm({ ...form, url: e.target.value })}//it overwrites only url 
              placeholder="https://api.example.com/health"
              className="glass-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1.5">Check Interval (minutes)</label>
            <input
              required
              type="number"
              min="1"
              value={form.interval_min} //overwrites only interval_min
              onChange={e => setForm({ ...form, interval_min: e.target.value })}
              className="glass-input"
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button type="submit" disabled={submitting} className="glass-btn-primary">
              {submitting ? 'Creating...' : 'Create Monitor'}
            </button>
            <Link to="/" className="glass-btn">Cancel</Link>
          </div>
        </form>
      </div>

      <aside className="glass-tile p-6 space-y-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-orange-700">
          Live Card Preview
        </span>
        <div className="text-lg font-bold text-slate-900 wrap-break-words">
          {form.name.trim() || 'Untitled Monitor'}
        </div>
        <div className="text-xs text-slate-600 break-all">
          {form.url.trim() || 'https://example.com/health'}
        </div>
        <div className="pt-2 border-t border-white/60 text-xs text-slate-700">
          Polling every <strong>{Number(form.interval_min) || 1}</strong> minute(s)
        </div>
      </aside>
    </section>
  );
}