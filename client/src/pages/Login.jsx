import { useState } from 'react';
import { GraduationCap, Eye, EyeOff, Loader } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const COURSE_COLORS = ['#6366F1','#10B981','#F59E0B','#3B82F6','#EC4899','#8B5CF6'];

export default function Login() {
  const [mode,    setMode]    = useState('login');   // 'login' | 'register'
  const [show,    setShow]    = useState(false);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const [form, setForm] = useState({
    name: '', email: '', password: '', university: '', year: '1', program: '',
  });

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form);
      }
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggle = () => { setMode((m) => (m === 'login' ? 'register' : 'login')); setError(''); };

  return (
    <div className="auth-page">
      {/* Decorative blobs */}
      <div
        className="auth-bg-blob"
        style={{ width: 500, height: 500, top: -120, left: -140, background: '#6366F1' }}
      />
      <div
        className="auth-bg-blob"
        style={{ width: 350, height: 350, bottom: -80, right: -80, background: '#8B5CF6' }}
      />
      <div
        className="auth-bg-blob"
        style={{ width: 200, height: 200, top: '40%', right: '20%', background: '#10B981', opacity: 0.08 }}
      />

      <div className="auth-card">
        {/* Logo */}
        <div className="auth-logo">
          <div className="auth-logo-icon">
            <GraduationCap size={22} color="#fff" />
          </div>
          <span className="auth-logo-name">StudyFlow</span>
        </div>

        <div className="auth-title">
          {mode === 'login' ? 'Welcome back 👋' : 'Create your account'}
        </div>
        <div className="auth-sub">
          {mode === 'login'
            ? 'Sign in to continue your study journey.'
            : 'Start planning smarter today.'}
        </div>

        {error && (
          <div
            style={{
              background: 'var(--red-dim)', border: '1px solid rgba(239,68,68,0.25)',
              borderRadius: 'var(--r-sm)', padding: '10px 14px',
              fontSize: 13, color: 'var(--red)', marginBottom: 18,
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label">Full name</label>
              <input
                className="form-input"
                type="text"
                placeholder="Ada Lovelace"
                value={form.name}
                onChange={set('name')}
                required
                autoFocus
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email address</label>
            <input
              className="form-input"
              type="email"
              placeholder="you@university.edu"
              value={form.email}
              onChange={set('email')}
              required
              autoFocus={mode === 'login'}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                className="form-input"
                type={show ? 'text' : 'password'}
                placeholder={mode === 'login' ? '••••••••' : 'At least 6 characters'}
                value={form.password}
                onChange={set('password')}
                required
                style={{ paddingRight: 44 }}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t3)',
                  display: 'flex', alignItems: 'center',
                }}
                aria-label={show ? 'Hide password' : 'Show password'}
              >
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {mode === 'register' && (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">University</label>
                  <input
                    className="form-input"
                    type="text"
                    placeholder="e.g. Uniben"
                    value={form.university}
                    onChange={set('university')}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Year of study</label>
                  <select className="form-select" value={form.year} onChange={set('year')}>
                    {[1,2,3,4,5].map((y) => (
                      <option key={y} value={y}>Year {y}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Programme / Department</label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="e.g. Computer Engineering"
                  value={form.program}
                  onChange={set('program')}
                />
              </div>
            </>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={loading}
            style={{ justifyContent: 'center', marginTop: 4 }}
          >
            {loading
              ? <><Loader size={16} style={{ animation: 'spin 0.7s linear infinite' }} />
                  {mode === 'login' ? 'Signing in…' : 'Creating account…'}</>
              : mode === 'login' ? 'Sign in' : 'Create account'
            }
          </button>
        </form>

        <div className="auth-toggle">
          {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
          <button onClick={toggle}>
            {mode === 'login' ? 'Sign up' : 'Sign in'}
          </button>
        </div>

        {/* Colour swatches — just decoration */}
        <div style={{ display: 'flex', gap: 5, justifyContent: 'center', marginTop: 24 }}>
          {COURSE_COLORS.map((c) => (
            <div key={c} style={{ width: 8, height: 8, borderRadius: '50%', background: c, opacity: 0.5 }} />
          ))}
        </div>
      </div>
    </div>
  );
}
