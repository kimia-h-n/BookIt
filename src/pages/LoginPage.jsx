import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

function validate(mode, v) {
  const e = {};
  if (mode === 'register' && !v.name.trim()) e.name = 'Please enter your name';
  if (!emailOk(v.email.trim())) e.email = 'Enter a valid email address';
  if (mode === 'register') {
    if (v.password.length < 8 || !/[A-Za-z]/.test(v.password) || !/\d/.test(v.password))
      e.password = 'At least 8 characters, including a letter and a number';
  } else if (!v.password) {
    e.password = 'Enter your password';
  }
  return e;
}
function FormField({ id, label, error, ...input }) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>{label}</label>
      <input
        id={id}
        className="field__input"
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        {...input}
      />
      {error && <p id={`${id}-error`} className="field__error">{error}</p>}
    </div>
  );
}

export default function LoginPage() {
  const { status, login, register } = useAuth();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  if (status === 'authed') return <Navigate to={from} replace />;

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));
  const switchMode = (m) => { setMode(m); setErrors({}); setFormError(''); };

  async function onSubmit(e) {
    e.preventDefault();
    if (busy) return;
    const errs = validate(mode, values);
    setErrors(errs);
    setFormError('');
    if (Object.keys(errs).length) return;

    setBusy(true);
    try {
      if (mode === 'login') await login({ email: values.email, password: values.password });
      else await register(values);
    } catch (err) {
      setFormError(err.message); // 401, 409, 429 and network errors all arrive as readable messages
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="narrow box">
      <h2 className="login__title">{mode === 'login' ? 'Sign in' : 'Create account'}</h2>

      <div className="auth-tabs" role="tablist">
        {['login', 'register'].map((m) => (
          <button
            key={m} type="button" role="tab" aria-selected={mode === m}
            className={`auth-tabs__tab ${mode === m ? 'auth-tabs__tab--active' : ''}`}
            onClick={() => switchMode(m)}
          >
            {m === 'login' ? 'Sign in' : 'Register'}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} noValidate>
        {mode === 'register' && (
          <FormField id="name" label="Full name" autoComplete="name"
            value={values.name} onChange={set('name')} error={errors.name} />
        )}
        <FormField id="email" label="Email" type="email" autoComplete="email"
          value={values.email} onChange={set('email')} error={errors.email} />
        <FormField id="password" label="Password" type="password"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          value={values.password} onChange={set('password')} error={errors.password} />

        {formError && <div className="form-alert" role="alert">{formError}</div>}

        <p style={{ marginBlockStart: 20 }}>
          <button className="btn btn--full" disabled={busy}>
            {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </p>
      </form>

      {mode === 'login' && (
        <p className="login__note">
          Demo account:{' '}
          <button type="button" className="login__demo"
            onClick={() => setValues((v) => ({ ...v, email: 'demo@bookly.dev', password: 'Demo1234' }))}>
            fill demo credentials
          </button>
        </p>
      )}
      <p className="login__note">Demo project: data is stored in your browser only.</p>
    </div>
  );
}
