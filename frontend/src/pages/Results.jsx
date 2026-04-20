import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';
import toast from 'react-hot-toast';

export default function Results() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/results/${id}`)
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load results'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page"><div className="spinner" /></div>;
  if (!data) return <div className="page"><p>Results not found</p></div>;

  const { poll, results, teamACount, teamBCount } = data;
  const total = teamACount + teamBCount;
  const losersPool = poll.resultCalculated
    ? (poll.winner === 'teamA' ? teamBCount : teamACount) * poll.stakeAmount : 0;
  const winners = results.filter(r => r.isWinner);
  const perWinnerProfit = winners.length > 0 ? (losersPool / winners.length).toFixed(2) : '0.00';

  return (
    <div className="page" style={{ maxWidth: '800px' }}>
      <button className="btn btn-ghost" style={{ marginBottom: '1.5rem', fontSize: '0.85rem' }}
        onClick={() => navigate(`/poll/${id}`)}>
        ← Back to Poll
      </button>

      <div className="page-header">
        <h1 className="page-title">{poll.title}</h1>
        <p className="page-subtitle">Final Results & Payouts</p>
      </div>

      {/* Summary cards */}
      {poll.resultCalculated ? (
        <>
          <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
            <div className="stat-box">
              <div className="stat-value">{total}</div>
              <div className="stat-label">Total Voters</div>
            </div>
            <div className="stat-box">
              <div className="stat-value">₹{(total * poll.stakeAmount).toLocaleString()}</div>
              <div className="stat-label">Total Pool</div>
            </div>
            <div className="stat-box">
              <div className="stat-value">+₹{perWinnerProfit}</div>
              <div className="stat-label">Per Winner</div>
            </div>
            <div className="stat-box">
              <div className="stat-value" style={{ color: 'var(--emerald)' }}>
                🏆 {poll.winner === 'teamA' ? poll.teamA : poll.teamB}
              </div>
              <div className="stat-label">Winner</div>
            </div>
          </div>

          {/* Team breakdown */}
          <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem' }}>
            <div style={{ flex: 1, textAlign: 'center', padding: '1rem', borderRight: '1px solid var(--border)' }}>
              <div style={{ fontFamily: 'Cinzel, serif', fontSize: '1.1rem', color: poll.winner === 'teamA' ? 'var(--emerald)' : 'var(--crimson)', marginBottom: '0.25rem' }}>
                {poll.teamA} {poll.winner === 'teamA' ? '🏆' : ''}
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{teamACount} voters</div>
            </div>
            <div style={{ flex: 1, textAlign: 'center', padding: '1rem' }}>
              <div style={{ fontFamily: 'Cinzel, serif', fontSize: '1.1rem', color: poll.winner === 'teamB' ? 'var(--emerald)' : 'var(--crimson)', marginBottom: '0.25rem' }}>
                {poll.teamB} {poll.winner === 'teamB' ? '🏆' : ''}
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{teamBCount} voters</div>
            </div>
          </div>
        </>
      ) : (
        <div className="card" style={{ marginBottom: '1.5rem', textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>⏳</div>
          <p style={{ fontFamily: 'Cinzel, serif', letterSpacing: '0.05em' }}>Results not yet declared by admin</p>
        </div>
      )}

      {/* Results table */}
      <div className="card">
        <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: '0.85rem', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: '1rem' }}>
          ALL PARTICIPANTS
        </h3>
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Player</th>
              <th>Team</th>
              {poll.resultCalculated && <><th>Result</th><th>Payout</th></>}
            </tr>
          </thead>
          <tbody>
            {results.map((r, i) => (
              <tr key={r.userId} className={r.isCurrentUser ? 'highlight' : ''}>
                <td style={{ color: 'var(--text-muted)', width: '40px' }}>{i + 1}</td>
                <td style={{ color: 'var(--text-primary)', fontWeight: r.isCurrentUser ? 600 : 400 }}>
                  {r.username} {r.isCurrentUser && <span style={{ fontSize: '0.7rem', color: 'var(--gold)', fontFamily: 'Cinzel, serif' }}>YOU</span>}
                </td>
                <td style={{ fontFamily: 'Cinzel, serif', fontSize: '0.85rem', color: r.selectedTeam === 'teamA' ? 'var(--gold)' : '#4a9eff' }}>
                  {r.teamName}
                </td>
                {poll.resultCalculated && (
                  <>
                    <td>
                      <span style={{ fontFamily: 'Cinzel, serif', fontSize: '0.75rem', letterSpacing: '0.06em' }}
                        className={r.isWinner ? 'win' : 'loss'}>
                        {r.isWinner ? '✓ WIN' : '✗ LOSS'}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'Cinzel, serif', fontSize: '0.9rem' }}
                      className={r.amount > 0 ? 'win' : 'loss'}>
                      {r.amount > 0 ? `+₹${r.amount}` : r.amount !== null ? `-₹${Math.abs(r.amount)}` : '—'}
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {results.length === 0 && (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem', fontSize: '0.9rem' }}>No votes cast</p>
        )}
      </div>
    </div>
  );
}
