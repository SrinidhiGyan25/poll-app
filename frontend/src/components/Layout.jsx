import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';
import api from '../api/client';

export default function Layout({ admin }) {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [walletBalance, setWalletBalance] = useState(user?.walletBalance ?? 0);

  useEffect(() => {
    if (user?.role === 'user') {
      api.get('/me').then(r => setWalletBalance(r.data.walletBalance)).catch(() => {});
    }
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <nav style={{
        background: 'var(--bg-card)',
        borderBottom: '1px solid var(--border-gold)',
        padding: '0 2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '60px',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: '0 2px 20px rgba(0,0,0,0.4)'
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <span style={{
            fontFamily: 'Cinzel, serif',
            fontSize: '1rem',
            color: 'var(--gold)',
            fontWeight: 700,
            letterSpacing: '0.1em',
            textTransform: 'uppercase'
          }}>
            ◆ BetPoll {admin && <span style={{ fontSize: '0.65rem', color: 'var(--crimson)', marginLeft: '0.4rem' }}>ADMIN</span>}
          </span>

          <div style={{ display: 'flex', gap: '0.25rem' }}>
            {admin ? (
              <>
                <NavItem to="/admin" end>Dashboard</NavItem>
                <NavItem to="/admin/create">Create Poll</NavItem>
              </>
            ) : (
              <>
                <NavItem to="/dashboard">Polls</NavItem>
                <NavItem to="/wallet">Wallet</NavItem>
              </>
            )}
          </div>
        </div>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {user?.role === 'user' && (
            <div style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-gold)',
              borderRadius: '6px',
              padding: '0.3rem 0.8rem',
              fontSize: '0.85rem',
              fontFamily: 'Cinzel, serif',
              color: 'var(--gold)'
            }}>
              ₹{walletBalance.toFixed(2)}
            </div>
          )}
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{user?.username}</span>
          <button className="btn btn-ghost" style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
    </div>
  );
}

function NavItem({ to, children, end }) {
  return (
    <NavLink to={to} end={end} style={({ isActive }) => ({
      fontFamily: 'Cinzel, serif',
      fontSize: '0.72rem',
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      padding: '0.4rem 0.8rem',
      borderRadius: '6px',
      color: isActive ? 'var(--gold)' : 'var(--text-secondary)',
      background: isActive ? 'rgba(201,168,76,0.1)' : 'transparent',
      transition: 'all 0.15s'
    })}>
      {children}
    </NavLink>
  );
}
