import { useEffect, useState } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function Wallet() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/wallet')
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load wallet'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page"><div className="spinner" /></div>;
  if (!data) return <div className="page"><p>Error loading wallet</p></div>;

  const { user, transactions } = data;
  const wins = transactions.filter(t => t.type === 'win').length;
  const losses = transactions.filter(t => t.type === 'loss').length;
  const totalGained = transactions.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const totalLost = transactions.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);

  return (
    <div className="page" style={{ maxWidth: '800px' }}>
      <div className="page-header">
        <h1 className="page-title">My Wallet</h1>
        <p className="page-subtitle">Your balance and transaction history</p>
      </div>

      {/* Balance card */}
      <div className="card-gold fade-up" style={{ marginBottom: '1.5rem', textAlign: 'center', padding: '2.5rem' }}>
        <div style={{ fontFamily: 'Cinzel, serif', fontSize: '0.8rem', letterSpacing: '0.15em', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
          CURRENT BALANCE
        </div>
        <div style={{ fontFamily: 'Cinzel, serif', fontSize: '3rem', fontWeight: 900, color: user.walletBalance >= 0 ? 'var(--gold)' : 'var(--crimson)' }}>
          ₹{user.walletBalance.toFixed(2)}
        </div>
        <div style={{ fontFamily: 'Cinzel, serif', fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
          {user.username}
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-box">
          <div className="stat-value">{transactions.length}</div>
          <div className="stat-label">Total Bets</div>
        </div>
        <div className="stat-box">
          <div className="stat-value" style={{ color: 'var(--emerald)' }}>{wins}</div>
          <div className="stat-label">Wins</div>
        </div>
        <div className="stat-box">
          <div className="stat-value" style={{ color: 'var(--crimson)' }}>{losses}</div>
          <div className="stat-label">Losses</div>
        </div>
        <div className="stat-box">
          <div className="stat-value" style={{ fontSize: '1.1rem', color: totalGained - totalLost >= 0 ? 'var(--emerald)' : 'var(--crimson)' }}>
            {totalGained - totalLost >= 0 ? '+' : ''}₹{(totalGained - totalLost).toFixed(2)}
          </div>
          <div className="stat-label">Net P&L</div>
        </div>
      </div>

      {/* Transactions */}
      <div className="card">
        <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: '0.85rem', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: '1rem' }}>
          TRANSACTION HISTORY
        </h3>
        {transactions.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem', fontSize: '0.9rem' }}>
            No transactions yet. Start betting!
          </p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Poll</th>
                <th>Result</th>
                <th>Amount</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx, i) => (
                <tr key={i}>
                  <td style={{ color: 'var(--text-primary)' }}>
                    <div>{tx.pollId?.title || 'Unknown Poll'}</div>
                    {tx.pollId?.winner && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                        Winner: {tx.pollId.winner === 'teamA' ? tx.pollId.teamA : tx.pollId.teamB}
                      </div>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${tx.type === 'win' ? 'badge-active' : ''}`}
                      style={tx.type === 'loss' ? { background: 'rgba(232,93,74,0.1)', color: 'var(--crimson)', border: '1px solid rgba(232,93,74,0.3)' } : {}}>
                      {tx.type.toUpperCase()}
                    </span>
                  </td>
                  <td className={tx.amount > 0 ? 'win' : 'loss'} style={{ fontFamily: 'Cinzel, serif', fontSize: '0.95rem' }}>
                    {tx.amount > 0 ? `+₹${tx.amount}` : `-₹${Math.abs(tx.amount)}`}
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    {format(new Date(tx.createdAt), 'MMM d, yyyy')}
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
