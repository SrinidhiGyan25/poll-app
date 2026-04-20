import { useEffect, useState } from 'react';
import api from '../api/client';
import PollCard from '../components/PollCard';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('active');

  useEffect(() => {
    api.get('/polls')
      .then(r => setPolls(r.data))
      .catch(() => toast.error('Failed to load polls'))
      .finally(() => setLoading(false));
  }, []);

  const active = polls.filter(p => p.status === 'active');
  const completed = polls.filter(p => p.status === 'completed');
  const shown = tab === 'active' ? active : completed;

  return (
    <div className="page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 className="page-title">The Arena</h1>
          <p className="page-subtitle">Choose your side. Place your stake.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {['active', 'completed'].map(t => (
            <button key={t} className={`btn ${tab === t ? 'btn-gold' : 'btn-outline'}`}
              style={{ fontSize: '0.72rem', padding: '0.5rem 1rem', letterSpacing: '0.08em' }}
              onClick={() => setTab(t)}>
              {t.toUpperCase()} ({t === 'active' ? active.length : completed.length})
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="spinner" />
      ) : shown.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⚔️</div>
          <p style={{ fontFamily: 'Cinzel, serif', letterSpacing: '0.08em' }}>
            {tab === 'active' ? 'No active polls right now' : 'No completed polls yet'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
          {shown.map(poll => <PollCard key={poll._id} poll={poll} />)}
        </div>
      )}
    </div>
  );
}
