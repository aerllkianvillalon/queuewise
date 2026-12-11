import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AuthIntro from '../../components/AuthIntro.jsx';
import FormField from '../../components/FormField.jsx';
import PasswordField from '../../components/PasswordField.jsx';
import Message from '../../components/Message.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { document.title = 'Log in | QueueWise'; }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(username.trim(), password);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="login">
      <AuthIntro />
      <form className="login-form" onSubmit={handleSubmit}>
        <h1>Log in</h1>
        <p className="muted">Welcome back. Log in to see your queue number.</p>
        <FormField label="Username" placeholder="e.g. juan.delacruz" value={username} maxLength={50} required autoComplete="username"
          onChange={(e) => setUsername(e.target.value)} />
        <PasswordField label="Password" placeholder="Enter your password" value={password} required
          autoComplete="current-password" onChange={(e) => setPassword(e.target.value)} />
        <button className="wide" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        <Message text={error} />
        <p className="hint-line">Staff and admin accounts are created by an administrator.</p>
        <p className="divider">New student?</p>
        <Link className="button outline wide" to="/register">Register</Link>
      </form>
    </div>
  );
}
