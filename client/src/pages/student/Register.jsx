import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AuthIntro from '../../components/AuthIntro.jsx';
import FormField from '../../components/FormField.jsx';
import Message from '../../components/Message.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const emptyForm = { fullName: '', studentNumber: '', course: '', section: '', username: '', password: '' };

export default function Register() {
  const { register } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { document.title = 'Register | QueueWise'; }, []);

  // Gives each input its value and change handler.
  const bind = (name) => ({
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
    required: true,
  });

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await register(form);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="login">
      <AuthIntro />
      <form className="login-form" onSubmit={handleSubmit}>
        <h1>Register</h1>
        <p className="muted">Create your student account.</p>
        <FormField label="Full name" maxLength={100} autoComplete="name" {...bind('fullName')} />
        <FormField label="Student number" minLength={4} maxLength={20} pattern="[A-Za-z0-9\-]+"
          title="Letters, numbers or dashes" autoComplete="off" {...bind('studentNumber')} />
        <div className="field-row">
          <FormField label="Course" maxLength={50} placeholder="e.g. BSIT" {...bind('course')} />
          <FormField label="Section" maxLength={20} placeholder="e.g. 3A" {...bind('section')} />
        </div>
        <FormField label="Username" minLength={3} maxLength={50} autoComplete="username"
          pattern="[A-Za-z0-9._\-]+" title="Letters, numbers, dots, dashes or underscores"
          {...bind('username')} />
        <FormField label="Password (at least 8 characters)" minLength={8} maxLength={72}
          type={showPassword ? 'text' : 'password'} autoComplete="new-password" {...bind('password')} />
        <label className="check">
          <input type="checkbox" checked={showPassword}
            onChange={(e) => setShowPassword(e.target.checked)} />
          Show password
        </label>
        <button className="wide" disabled={busy}>{busy ? 'Creating account…' : 'Register'}</button>
        <Message text={error} />
        <p className="switch">Already have an account? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
