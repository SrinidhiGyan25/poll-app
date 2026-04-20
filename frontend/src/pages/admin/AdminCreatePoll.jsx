import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';
import toast from 'react-hot-toast';

export default function AdminCreatePoll() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    teamA: '',
    teamB: '',
    stakeAmount: '',
    deadline: ''
  });
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.teamA || !form.teamB || !form.stakeAmount || !form.deadline) {
      toast.error('All fields are required');
      return;
    }
    if (new Date(form.deadline) <= new Date()) {
      toast.error('Deadline must be in the future');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/admin/poll/create', form);
      toast.success('Poll created!');
      navigate(`/admin/poll/${res.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create poll');
    } finally {
      setLoading(false);
    }
  };

  // Get minimum datetime for input (now)
  const minDate = new Date(Date.now() + 60000).toISOString().slice(0, 16);

  return (
    <div className="page" style={{ maxWidth: '600px' }}>
      <button className="btn btn-ghost" style={{ marginBottom: '1.5rem', fontSize: '0.85rem' }}
        onClick={() => navigate('/admin')}>
        ← Back
      </button>

      <div className="page-header">
        <h1 className="page-title">Create New Poll</h1>
        <p className="page-subtitle">Set up a new betting event for players</p>
      </div>

      <div className="card-gold fade-up">
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.3rem' }}>
          <div>
            <label>Poll Title</label>
            <input className="input" placeholder="e.g. IPL Final 2025 — MI vs CSK"
              value={form.title} onChange={e => set('title', e.target.value)} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label>Team A</label>
              <input className="input" placeholder="e.g. Mumbai Indians"
                value={form.teamA} onChange={e => set('teamA', e.target.value)} />
            </div>
            <div>
              <label>Team B</label>
              <input className="input" placeholder="e.g. Chennai Super Kings"
                value={form.teamB} onChange={e => set('teamB', e.target.value)} />
            </div>
          </div>

          {/* Preview VS */}
          {(form.teamA || form.teamB) && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', padding: '1rem', background: 'var(--bg-elevated)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
              <span style={{ fontFamily: 'Cinzel, serif', color: 'var(--gold)', fontSize: '1rem' }}>{form.teamA || '?'}</span>
              <span style={{ fontFamily: 'Cinzel, serif', fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '0.15em' }}>VS</span>
              <span style={{ fontFamily: 'Cinzel, serif', color: '#4a9eff', fontSize: '1rem' }}>{form.teamB || '?'}</span>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label>Stake Amount (₹)</label>
              <input className="input" type="number" min="1" placeholder="100"
                value={form.stakeAmount} onChange={e => set('stakeAmount', e.target.value)} />
            </div>
            <div>
              <label>Deadline</label>
              <input className="input" type="datetime-local" min={minDate}
                value={form.deadline} onChange={e => set('deadline', e.target.value)} />
            </div>
          </div>

          {/* Calc preview */}
          {form.stakeAmount && (
            <div style={{ padding: '1rem', background: 'rgba(201,168,76,0.05)', border: '1px solid var(--border-gold)', borderRadius: 'var(--radius)', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <div style={{ fontFamily: 'Cinzel, serif', fontSize: '0.7rem', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>EXAMPLE PAYOUT PREVIEW</div>
              <div>If 10 players vote (6 vs 4), stake ₹{form.stakeAmount}:</div>
              <div style={{ marginTop: '0.3rem' }}>• Losers pool: ₹{(4 * form.stakeAmount).toFixed(2)}</div>
              <div>• Each winner earns: <span style={{ color: 'var(--emerald)' }}>+₹{(4 * form.stakeAmount / 6).toFixed(2)}</span></div>
            </div>
          )}

          <button className="btn btn-gold" type="submit" disabled={loading} style={{ padding: '0.9rem', fontSize: '0.85rem', marginTop: '0.5rem' }}>
            {loading ? 'Creating...' : 'LAUNCH POLL'}
          </button>
        </form>
      </div>
    </div>
  );
}
