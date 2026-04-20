import { useNavigate } from 'react-router-dom';
import Countdown from './Countdown';

export default function PollCard({ poll, isAdmin }) {
  const navigate = useNavigate();
  const total = poll.teamACount + poll.teamBCount;
  const aPercent = total > 0 ? Math.round((poll.teamACount / total) * 100) : 50;
  const bPercent = 100 - aPercent;

  return (
    <div className="card fade-up" style={{ cursor: 'pointer', transition: 'border-color 0.2s, transform 0.15s' }}
      onClick={() => navigate(isAdmin ? `/admin/poll/${poll._id}` : `/poll/${poll._id}`)}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-gold)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)'; }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
        <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: '1rem', color: 'var(--text-primary)', lineHeight: 1.3, flex: 1, marginRight: '1rem' }}>
          {poll.title}
        </h3>
        <span className={`badge badge-${poll.status}`}>{poll.status}</span>
      </div>

      {/* Teams */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
        <span style={{ fontFamily: 'Cinzel, serif', fontSize: '0.85rem', color: 'var(--gold)' }}>{poll.teamA}</span>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'Cinzel, serif', letterSpacing: '0.1em' }}>VS</span>
        <span style={{ fontFamily: 'Cinzel, serif', fontSize: '0.85rem', color: '#4a9eff' }}>{poll.teamB}</span>
      </div>

      {/* Progress bar */}
      <div style={{ height: '4px', background: 'var(--border)', borderRadius: '2px', overflow: 'hidden', marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', height: '100%' }}>
          <div style={{ width: `${aPercent}%`, background: 'var(--gold)', transition: 'width 0.5s' }} />
          <div style={{ width: `${bPercent}%`, background: '#4a9eff', transition: 'width 0.5s' }} />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
        <div style={{ color: 'var(--text-muted)' }}>
          <span style={{ color: 'var(--text-secondary)' }}>{poll.totalVotes}</span> votes · Stake: <span style={{ color: 'var(--gold)' }}>₹{poll.stakeAmount}</span>
        </div>
        <Countdown deadline={poll.deadline} />
      </div>

      {poll.userVote && (
        <div style={{ marginTop: '0.75rem', padding: '0.4rem 0.7rem', background: 'rgba(201,168,76,0.08)', borderRadius: '4px', fontSize: '0.8rem', color: 'var(--gold)' }}>
          ✓ Voted: {poll.userVote === 'teamA' ? poll.teamA : poll.teamB}
        </div>
      )}

      {poll.status === 'completed' && poll.winner && (
        <div style={{ marginTop: '0.75rem', padding: '0.4rem 0.7rem', background: 'rgba(46,204,113,0.08)', borderRadius: '4px', fontSize: '0.8rem', color: 'var(--emerald)' }}>
          🏆 Winner: {poll.winner === 'teamA' ? poll.teamA : poll.teamB}
        </div>
      )}
    </div>
  );
}
