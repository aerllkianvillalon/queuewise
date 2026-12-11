import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import AuthIntro from '../../components/AuthIntro.jsx';
import FormField from '../../components/FormField.jsx';
import PasswordField from '../../components/PasswordField.jsx';
import Message from '../../components/Message.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const emptyForm = { fullName: '', studentNumber: '', course: '', section: '', username: '', password: '' };
const STEPS = ['About you', 'Your class', 'Your account'];

export default function Register() {
  const { register } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const [confirm, setConfirm] = useState('');
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const stepRef = useRef(null);

  useEffect(() => { document.title = 'Register | QueueWise'; }, []);

  // Gives each input its value and change handler.
  const bind = (name) => ({
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
    required: true,
  });

  // Checks only the fields on the current step.
  function stepIsValid() {
    for (const input of stepRef.current.querySelectorAll('input')) {
      if (!input.reportValidity()) return false;
    }
    return true;
  }

  function goNext() {
    setError('');
    if (stepIsValid()) setStep(step + 1);
  }

  function goBack() {
    setError('');
    setStep(step - 1);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (step < STEPS.length - 1) return goNext(); // Enter key moves to the next step
    if (!stepIsValid()) return;
    if (form.password !== confirm) {
      setError('The two passwords do not match.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await register(form);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  const last = step === STEPS.length - 1;

  return (
    <div className="login">
      <AuthIntro />
      <form className="login-form" onSubmit={handleSubmit} noValidate>
        <h1>Register</h1>
        <p className="muted">Create your student account. It takes less than a minute.</p>
        <ol className="stepper" aria-label="Progress">
          {STEPS.map((name, i) => (
            <li key={name} className={i === step ? 'current' : i < step ? 'done' : ''}
              aria-current={i === step ? 'step' : undefined}>
              <span>{i < step ? '\u2713' : i + 1}</span>{name}
            </li>
          ))}
        </ol>

        <div ref={stepRef}>
          {step === 0 && (
            <>
              <FormField label="Full name" placeholder="e.g. Juan Dela Cruz" maxLength={100}
                autoComplete="name" {...bind('fullName')} />
              <FormField label="Student number" placeholder="e.g. 2024-00123"
                hint="Use the number on your school ID." minLength={4} maxLength={20}
                pattern="[A-Za-z0-9\-]+" title="Letters, numbers or dashes" autoComplete="off"
                {...bind('studentNumber')} />
            </>
          )}
          {step === 1 && (
            <div className="field-row">
              <FormField label="Course" maxLength={50} placeholder="e.g. BSIT" {...bind('course')} />
              <FormField label="Section" maxLength={20} placeholder="e.g. 3A" {...bind('section')} />
            </div>
          )}
          {step === 2 && (
            <>
              <FormField label="Username" placeholder="e.g. juan.delacruz"
                hint="Letters, numbers, dots, dashes or underscores." minLength={3} maxLength={50}
                autoComplete="username" pattern="[A-Za-z0-9._\-]+"
                title="Letters, numbers, dots, dashes or underscores" {...bind('username')} />
              <PasswordField label="Password" placeholder="At least 8 characters"
                hint="Use something you can remember." minLength={8} maxLength={72}
                autoComplete="new-password" {...bind('password')} />
              <PasswordField label="Confirm password" placeholder="Type the password again"
                maxLength={72} autoComplete="new-password" required value={confirm}
                onChange={(e) => setConfirm(e.target.value)} />
            </>
          )}
        </div>

        <div className="step-buttons">
          {step > 0 && <button type="button" className="secondary" onClick={goBack}>Back</button>}
          {last
            ? <button disabled={busy}>{busy ? 'Creating account\u2026' : 'Create account'}</button>
            : <button>Next</button>}
        </div>
        <Message text={error} />
        <p className="switch">Already have an account? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
