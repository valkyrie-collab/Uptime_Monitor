import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getMonitor, updateMonitor } from '../api/monitors';

export default function EditMonitorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', url: '', interval_min: 5 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getMonitor(id)
      .then(m => setForm({ name: m.name, url: m.url, interval_min: m.interval_min }))
      .catch(err => setError(err.response?.data?.message || 'Failed to load monitor'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await updateMonitor(id, {
        name: form.name.trim(),
        url: form.url.trim(),
        interval_min: Number(form.interval_min),
      });
      navigate(`/monitors/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update monitor');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="glass-panel p-10 text-center text-slate-700">Loading monitor...</div>;
  }

  return (
    <section className="max-w-xl mx-auto glass-panel p-6 sm:p-8 space-y-6">
      <div>
        <Link to={`/monitors/${id}`} className="text-sm font-medium text-slate-700 hover:text-slate-950">
          ← Back to Monitor
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 mt-2">Edit Monitor</h1>
        <p className="text-sm text-slate-600 mt-1">Update target endpoint details and polling frequency.</p>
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
            onChange={e => setForm({ ...form, name: e.target.value })}
            className="glass-input"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-800 mb-1.5">Endpoint URL</label>
          <input
            required
            type="url"
            value={form.url}
            onChange={e => setForm({ ...form, url: e.target.value })}
            className="glass-input"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-800 mb-1.5">Check Interval (minutes)</label>
          <input
            required
            type="number"
            min="1"
            value={form.interval_min}
            onChange={e => setForm({ ...form, interval_min: e.target.value })}
            className="glass-input"
          />
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button type="submit" disabled={saving} className="glass-btn-primary">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <Link to={`/monitors/${id}`} className="glass-btn">Cancel</Link>
        </div>
      </form>
    </section>
  );
}