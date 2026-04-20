import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';
import Countdown from '../components/Countdown';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function PollDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [poll, setPoll] = useState(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);

  const fetchPoll = () => {
    api.get(`/polls/${id}`)
      .then(r => {
        setPoll(r.data);
        setSelectedTeam(r.data.userVote);
      })
      .catch(() => toast.error('Failed to load poll'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPoll(); }, [id]);

  const isExpired = poll && new Date() > new Date(poll.deadline);
  const canVote = poll && poll.status === 'active' && !isExpired;

  const handleVote = async (team) => {
    if (!canVote) return;
    setVoting(true);
    try {
      await api.post('/vote', { pollId: id, selectedTeam: team });
      setSelectedTeam(team);
      toast.success(`Voted for ${team === 'teamA' ? poll.teamA : poll.teamB}!`);
      fetchPoll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Vote failed');
    } finally {
      setVoting(false);
    }
  };

  if (loading) return <div className="page"><div className="spinner" /></div>;
  if (!poll) return <div className="page"><p>Poll not found</p></div>;

  const total = poll.teamACount + poll.teamBCount;
  const aPercent = total > 0 ? Math.round((poll.teamACount / total) * 100) : 50;

  return (
    <div className="page" style={{ maxWidth: '700px' }}>
      <button className="btn btn-ghost" style={{ marginBottom: '1.5rem', fontSize: '0.85rem' }} onClick={() => navigate('/dashboard')}>
        ← Back to Polls
      </button>

      <div className="card-gold fade-up" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
          <h1 style={{ fontFamily: 'Cinzel, serif', fontSize: '1.3rem', color: 'var(--text-primary)', flex: 1, marginRight: '1rem' }}>
            {poll.title}
          </h1>
          <span className={`badge badge-${poll.status}`}>{poll.status}</span>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-box">
            <div className="stat-value">₹{poll.stakeAmount}</div>
            <div className="stat-label">Stake</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">₹{(total * poll.stakeAmount).toLocaleString()}</div>
            <div className="stat-label">Total Pool</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{total}</div>
            <div className="stat-label">Voters</div>
          </div>
          <div className="stat-box">
            <div className="stat-value" style={{ fontSize: '1rem' }}>
              <Countdown deadline={poll.deadline} />
            </div>
            <div className="stat-label">Time Left</div>
          </div>
        </div>

        {/* VS section */}
        <div style={{ display: 'flex', gap: '1rem', margin: '1.5rem 0', alignItems: 'stretch' }}>
          <button
            className={`team-btn ${selectedTeam === 'teamA' ? 'selected-a' : ''}`}
            onClick={() => handleVote('teamA')}
            disabled={!canVote || voting}
          >
            <div style={{ fontSize: '1.1rem', marginBottom: '0.3rem' }}>{poll.teamA}</div>
            <div style={{ fontSize: '0.75rem', color: 'inherit', opacity: 0.8 }}>{poll.teamACount} votes ({aPercent}%)</div>
            {selectedTeam === 'teamA' && <div style={{ fontSize: '0.7rem', marginTop: '0.4rem' }}>✓ YOUR PICK</div>}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', fontFamily: 'Cinzel, serif', fontSize: '0.8rem', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>VS</div>

          <button
            className={`team-btn ${selectedTeam === 'teamB' ? 'selected-b' : ''}`}
            onClick={() => handleVote('teamB')}
            disabled={!canVote || voting}
          >
            <div style={{ fontSize: '1.1rem', marginBottom: '0.3rem' }}>{poll.teamB}</div>
            <div style={{ fontSize: '0.75rem', color: 'inherit', opacity: 0.8 }}>{poll.teamBCount} votes ({100 - aPercent}%)</div>
            {selectedTeam === 'teamB' && <div style={{ fontSize: '0.7rem', marginTop: '0.4rem' }}>✓ YOUR PICK</div>}
          </button>
        </div>

        {/* Progress */}
        <div style={{ height: '6px', background: 'var(--border)', borderRadius: '3px', overflow: 'hidden', marginBottom: '0.5rem' }}>
          <div style={{ display: 'flex', height: '100%' }}>
            <div style={{ width: `${aPercent}%`, background: 'var(--gold)', transition: 'width 0.5s' }} />
            <div style={{ width: `${100 - aPercent}%`, background: '#4a9eff', transition: 'width 0.5s' }} />
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <span style={{ color: 'var(--gold)' }}>{poll.teamA} {aPercent}%</span>
          <span style={{ color: '#4a9eff' }}>{poll.teamB} {100 - aPercent}%</span>
        </div>

        {!canVote && poll.status === 'active' && (
          <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(232,93,74,0.08)', border: '1px solid rgba(232,93,74,0.2)', borderRadius: '6px', fontSize: '0.9rem', color: 'var(--crimson)', textAlign: 'center' }}>
            🔒 Voting is closed. Results pending.
          </div>
        )}

        {poll.status === 'completed' && poll.winner && (
          <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(46,204,113,0.08)', border: '1px solid rgba(46,204,113,0.2)', borderRadius: '6px', textAlign: 'center' }}>
            <div style={{ fontFamily: 'Cinzel, serif', fontSize: '0.75rem', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>WINNER</div>
            <div style={{ fontFamily: 'Cinzel, serif', fontSize: '1.2rem', color: 'var(--emerald)' }}>
              🏆 {poll.winner === 'teamA' ? poll.teamA : poll.teamB}
            </div>
          </div>
        )}

        <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Deadline: {format(new Date(poll.deadline), 'MMM d, yyyy h:mm a')}
          </span>
          {(poll.status === 'completed' || isExpired) && (
            <button className="btn btn-outline" style={{ fontSize: '0.75rem', padding: '0.4rem 0.9rem' }}
              onClick={() => navigate(`/results/${id}`)}>
              View Results →
            </button>
          )}
        </div>
      </div>

      {/* Votes table */}
      <div className="card">
        <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: '0.85rem', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: '1rem' }}>CURRENT VOTES</h3>
        {poll.votes?.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem', fontSize: '0.9rem' }}>No votes yet</p>
        ) : (
          <table className="table">
            <thead><tr><th>User</th><th>Team</th></tr></thead>
            <tbody>
              {poll.votes?.map((v, i) => (
                <tr key={i}>
                  <td style={{ color: 'var(--text-primary)' }}>{v.username}</td>
                  <td style={{ color: v.selectedTeam === 'teamA' ? 'var(--gold)' : '#4a9eff', fontFamily: 'Cinzel, serif', fontSize: '0.85rem' }}>
                    {v.selectedTeam === 'teamA' ? poll.teamA : poll.teamB}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
