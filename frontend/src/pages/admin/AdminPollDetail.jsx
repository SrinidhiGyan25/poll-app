import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/client';
import Countdown from '../../components/Countdown';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function AdminPollDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [declaring, setDeclaring] = useState(false);
  const [selectedWinner, setSelectedWinner] = useState(null);
  const [confirm, setConfirm] = useState(false);

  const fetchData = () => {
    api.get(`/admin/polls/${id}`)
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load poll'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [id]);

  const handleDeclare = async () => {
    if (!selectedWinner) { toast.error('Select a winner first'); return; }
    if (!confirm) { setConfirm(true); toast('Click again to confirm', { icon: '⚠️' }); return; }
    setDeclaring(true);
    try {
      const res = await api.post('/admin/poll/declare-winner', { pollId: id, winner: selectedWinner });
      toast.success(`Winner declared! ${res.data.summary.winner} wins!`);
      setConfirm(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to declare winner');
      setConfirm(false);
    } finally {
      setDeclaring(false);
    }
  };

  if (loading) return <div className="page"><div className="spinner" /></div>;
  if (!data) return <div className="page"><p>Poll not found</p></div>;

  const { poll, votes, transactions, teamACount, teamBCount, totalPool } = data;
  const total = teamACount + teamBCount;
  const isExpired = new Date() > new Date(poll.deadline);
  const canDeclare = isExpired && !poll.resultCalculated;

  return (
    <div className="page" style={{ maxWidth: '900px' }}>
      <button className="btn btn-ghost" style={{ marginBottom: '1.5rem', fontSize: '0.85rem' }}
        onClick={() => navigate('/admin')}>
        ← Back to Dashboard
      </button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title">{poll.title}</h1>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginTop: '0.5rem' }}>
            <span className={`badge badge-${poll.status}`}>{poll.status}</span>
            <Countdown deadline={poll.deadline} />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-box">
          <div className="stat-value">{total}</div>
          <div className="stat-label">Voters</div>
        </div>
        <div className="stat-box">
          <div className="stat-value">₹{poll.stakeAmount}</div>
          <div className="stat-label">Stake</div>
        </div>
        <div className="stat-box">
          <div className="stat-value">₹{totalPool.toLocaleString()}</div>
          <div className="stat-label">Total Pool</div>
        </div>
        <div className="stat-box">
          <div className="stat-value" style={{ fontSize: '0.9rem' }}>
            {format(new Date(poll.deadline), 'MMM d, h:mm a')}
          </div>
          <div className="stat-label">Deadline</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Team A */}
        <div className="card" style={{ borderColor: selectedWinner === 'teamA' ? 'var(--gold)' : 'var(--border)', textAlign: 'center' }}>
          <div style={{ fontFamily: 'Cinzel, serif', fontSize: '1.1rem', color: 'var(--gold)', marginBottom: '0.5rem' }}>{poll.teamA}</div>
          <div style={{ fontSize: '2rem', fontFamily: 'Cinzel, serif', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{teamACount}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '0.06em' }}>VOTERS ({total > 0 ? Math.round(teamACount/total*100) : 0}%)</div>
          {poll.winner === 'teamA' && <div style={{ marginTop: '0.75rem', color: 'var(--emerald)', fontFamily: 'Cinzel, serif', fontSize: '0.85rem' }}>🏆 WINNER</div>}
        </div>

        {/* Team B */}
        <div className="card" style={{ borderColor: selectedWinner === 'teamB' ? '#4a9eff' : 'var(--border)', textAlign: 'center' }}>
          <div style={{ fontFamily: 'Cinzel, serif', fontSize: '1.1rem', color: '#4a9eff', marginBottom: '0.5rem' }}>{poll.teamB}</div>
          <div style={{ fontSize: '2rem', fontFamily: 'Cinzel, serif', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{teamBCount}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '0.06em' }}>VOTERS ({total > 0 ? Math.round(teamBCount/total*100) : 0}%)</div>
          {poll.winner === 'teamB' && <div style={{ marginTop: '0.75rem', color: 'var(--emerald)', fontFamily: 'Cinzel, serif', fontSize: '0.85rem' }}>🏆 WINNER</div>}
        </div>
      </div>

      {/* Declare winner */}
      {canDeclare && (
        <div className="card-gold fade-up" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: '0.85rem', letterSpacing: '0.1em', color: 'var(--gold)', marginBottom: '1.25rem' }}>
            DECLARE WINNER
          </h3>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem' }}>
            <button className={`team-btn ${selectedWinner === 'teamA' ? 'selected-a' : ''}`}
              onClick={() => { setSelectedWinner('teamA'); setConfirm(false); }}>
              {poll.teamA}
            </button>
            <button className={`team-btn ${selectedWinner === 'teamB' ? 'selected-b' : ''}`}
              onClick={() => { setSelectedWinner('teamB'); setConfirm(false); }}>
              {poll.teamB}
            </button>
          </div>

          {selectedWinner && (
            <div style={{ marginBottom: '1rem', padding: '0.75rem', background: 'rgba(201,168,76,0.05)', borderRadius: 'var(--radius)', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <div style={{ marginBottom: '0.3rem' }}>
                Declaring <strong style={{ color: selectedWinner === 'teamA' ? 'var(--gold)' : '#4a9eff' }}>
                  {selectedWinner === 'teamA' ? poll.teamA : poll.teamB}
                </strong> as winner:
              </div>
              {(() => {
                const wCount = selectedWinner === 'teamA' ? teamACount : teamBCount;
                const lCount = total - wCount;
                const losersPool = lCount * poll.stakeAmount;
                const perWinner = wCount > 0 ? (losersPool / wCount).toFixed(2) : '0.00';
                return (
                  <>
                    <div>• {wCount} winners each get <span style={{ color: 'var(--emerald)' }}>+₹{perWinner}</span></div>
                    <div>• {lCount} losers each lose <span style={{ color: 'var(--crimson)' }}>-₹{poll.stakeAmount}</span></div>
                  </>
                );
              })()}
            </div>
          )}

          <button className={`btn ${confirm ? 'btn-danger' : 'btn-gold'}`}
            style={{ padding: '0.8rem 2rem', fontSize: '0.8rem' }}
            onClick={handleDeclare} disabled={declaring || !selectedWinner}>
            {declaring ? 'Processing...' : confirm ? '⚠️ CONFIRM — THIS CANNOT BE UNDONE' : 'DECLARE WINNER & CALCULATE RESULTS'}
          </button>
        </div>
      )}

      {!isExpired && (
        <div className="card" style={{ marginBottom: '1.5rem', textAlign: 'center', padding: '1.5rem', background: 'rgba(46,204,113,0.05)' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Poll is still active. You can declare a winner after the deadline.
          </p>
        </div>
      )}

      {poll.resultCalculated && (
        <div className="card" style={{ marginBottom: '1.5rem', textAlign: 'center', padding: '1.5rem', background: 'rgba(46,204,113,0.05)', border: '1px solid rgba(46,204,113,0.2)' }}>
          <div style={{ fontFamily: 'Cinzel, serif', color: 'var(--emerald)', fontSize: '1rem' }}>
            ✓ Results Calculated — {poll.winner === 'teamA' ? poll.teamA : poll.teamB} Won
          </div>
        </div>
      )}

      {/* Votes table */}
      <div className="card">
        <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: '0.85rem', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: '1rem' }}>
          ALL VOTES ({votes.length})
        </h3>
        {votes.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1.5rem', fontSize: '0.9rem' }}>No votes yet</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Player</th>
                <th>Team</th>
                <th>Last Updated</th>
                {poll.resultCalculated && <><th>Result</th><th>Payout</th></>}
              </tr>
            </thead>
            <tbody>
              {votes.map((v, i) => {
                const tx = transactions.find(t => t.userId?.toString() === v.username);
                return (
                  <tr key={i}>
                    <td style={{ color: 'var(--text-primary)' }}>{v.username}</td>
                    <td style={{ fontFamily: 'Cinzel, serif', fontSize: '0.85rem', color: v.selectedTeam === 'teamA' ? 'var(--gold)' : '#4a9eff' }}>
                      {v.teamName}
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      {format(new Date(v.updatedAt), 'MMM d, h:mm a')}
                    </td>
                    {poll.resultCalculated && (
                      <>
                        <td className={v.selectedTeam === poll.winner ? 'win' : 'loss'} style={{ fontFamily: 'Cinzel, serif', fontSize: '0.75rem' }}>
                          {v.selectedTeam === poll.winner ? '✓ WIN' : '✗ LOSS'}
                        </td>
                        <td style={{ fontFamily: 'Cinzel, serif' }} className={v.selectedTeam === poll.winner ? 'win' : 'loss'}>
                          {v.selectedTeam === poll.winner
                            ? `+₹${(((total - (poll.winner === 'teamA' ? teamACount : teamBCount)) * poll.stakeAmount) / (poll.winner === 'teamA' ? teamACount : teamBCount)).toFixed(2)}`
                            : `-₹${poll.stakeAmount}`
                          }
                        </td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
