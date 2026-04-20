import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';
import PollCard from '../../components/PollCard';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [polls, setPolls] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('polls');
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.get('/admin/polls'),
      api.get('/admin/users')
    ]).then(([p, u]) => {
      setPolls(p.data);
      setUsers(u.data);
    }).catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  const totalPool = polls.reduce((s, p) => s + p.totalPool, 0);
  const active = polls.filter(p => p.status === 'active').length;

  return (
    <div className="page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 className="page-title">Admin Command</h1>
          <p className="page-subtitle">Manage polls, declare winners, oversee the arena</p>
        </div>
        <button className="btn btn-gold" onClick={() => navigate('/admin/create')}>
          + New Poll
        </button>
      </div>

      {/* Summary stats */}
      <div className="stats-grid" style={{ marginBottom: '2rem' }}>
        <div className="stat-box">
          <div className="stat-value">{polls.length}</div>
          <div className="stat-label">Total Polls</div>
        </div>
        <div className="stat-box">
          <div className="stat-value" style={{ color: 'var(--emerald)' }}>{active}</div>
          <div className="stat-label">Active</div>
        </div>
        <div className="stat-box">
          <div className="stat-value">{users.length}</div>
          <div className="stat-label">Players</div>
        </div>
        <div className="stat-box">
          <div className="stat-value">₹{totalPool.toLocaleString()}</div>
          <div className="stat-label">Total Pooled</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {['polls', 'players'].map(t => (
          <button key={t} className={`btn ${tab === t ? 'btn-gold' : 'btn-outline'}`}
            style={{ fontSize: '0.72rem', padding: '0.5rem 1rem', letterSpacing: '0.08em' }}
            onClick={() => setTab(t)}>
            {t.toUpperCase()}
          </button>
        ))}
      </div>

      {loading ? <div className="spinner" /> : tab === 'polls' ? (
        polls.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
            <p style={{ fontFamily: 'Cinzel, serif' }}>No polls yet. Create one!</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
            {polls.map(poll => <PollCard key={poll._id} poll={poll} isAdmin />)}
          </div>
        )
      ) : (
        <div className="card">
          <table className="table">
            <thead><tr><th>#</th><th>Username</th><th>Wallet Balance</th></tr></thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={u._id}>
                  <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                  <td style={{ color: 'var(--text-primary)' }}>{u.username}</td>
                  <td style={{ fontFamily: 'Cinzel, serif', color: u.walletBalance >= 0 ? 'var(--gold)' : 'var(--crimson)' }}>
                    ₹{u.walletBalance.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
