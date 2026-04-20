import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) { toast.error('Enter username and password'); return; }
    setLoading(true);
    try {
      const user = await login(form.username, form.password);
      toast.success(`Welcome back, ${user.username}!`);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
      background: 'var(--bg-deep)',
      backgroundImage: `
        radial-gradient(ellipse at 30% 30%, rgba(201,168,76,0.06) 0%, transparent 50%),
        radial-gradient(ellipse at 70% 70%, rgba(232,93,74,0.04) 0%, transparent 50%)
      `
    }}>
      <div style={{ width: '100%', maxWidth: '400px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{
            fontFamily: 'Cinzel, serif',
            fontSize: '2.2rem',
            color: 'var(--gold)',
            fontWeight: 900,
            letterSpacing: '0.12em',
            marginBottom: '0.5rem'
          }}>
            ◆ BETPOLL
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', letterSpacing: '0.08em', fontFamily: 'Cinzel, serif' }}>
            PREDICTION · STAKES · GLORY
          </p>
        </div>

        {/* Card */}
        <div className="card-gold fade-up" style={{ padding: '2rem' }}>
          <h2 style={{ fontFamily: 'Cinzel, serif', fontSize: '1rem', letterSpacing: '0.12em', color: 'var(--text-secondary)', marginBottom: '1.5rem', textAlign: 'center' }}>
            SIGN IN TO YOUR ACCOUNT
          </h2>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            <div>
              <label>Username</label>
              <input
                className="input"
                type="text"
                placeholder="Enter username"
                value={form.username}
                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                autoFocus
              />
            </div>
            <div>
              <label>Password</label>
              <input
                className="input"
                type="password"
                placeholder="Enter password"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              />
            </div>
            <button className="btn btn-gold" type="submit" disabled={loading} style={{ marginTop: '0.5rem', padding: '0.85rem', fontSize: '0.85rem', width: '100%' }}>
              {loading ? 'Signing in...' : 'ENTER THE ARENA'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Contact admin for access credentials
        </p>
      </div>
    </div>
  );
}
