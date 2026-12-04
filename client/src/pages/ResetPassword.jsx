import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, LockKeyhole } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AuthLayout from '../components/auth/AuthLayout.jsx';
import PasswordField from '../components/ui/PasswordField.jsx';
import Button from '../components/ui/Button.jsx';
import { resetPassword } from '../lib/api.js';

export default function ResetPassword() {
  const { token = '' } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (password.length < 8) return setError('Use at least 8 characters for your password.');
    if (password !== confirmPassword) return setError('Your passwords do not match.');
    setLoading(true);
    setError('');
    try {
      await resetPassword(token, { password, confirmPassword });
      setDone(true);
      window.setTimeout(() => navigate('/login', { replace: true }), 1800);
    } catch (err) {
      setError(err.message || 'This reset link is invalid or has expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title={done ? 'Password updated' : 'Create a new password'} subtitle={done ? 'Your SkillSwap account is ready for a fresh start.' : 'Choose a strong password you haven’t used on SkillSwap before.'}>
      <AnimatePresence mode="wait">
        {done ? (
          <motion.div key="success" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="space-y-5 text-center">
            <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-accent-emerald/10 text-accent-emerald"><CheckCircle2 className="size-8" /></div>
            <p className="text-sm text-app-muted">Password changed successfully. Taking you to login…</p>
            <Button to="/login" className="w-full">Continue to login</Button>
          </motion.div>
        ) : (
          <motion.form key="form" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} onSubmit={submit} noValidate className="space-y-5">
            <PasswordField label="New password" name="password" placeholder="At least 8 characters" value={password} onChange={(event) => { setPassword(event.target.value); setError(''); }} autoComplete="new-password" />
            <PasswordField label="Confirm password" name="confirmPassword" placeholder="Enter your new password again" value={confirmPassword} onChange={(event) => { setConfirmPassword(event.target.value); setError(''); }} autoComplete="new-password" />
            <p className="flex items-center gap-2 text-xs text-app-muted"><LockKeyhole className="size-3.5 text-accent-indigo" />At least 8 characters</p>
            <AnimatePresence>{error && <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="flex items-start gap-2 rounded-xl border border-accent-rose/30 bg-accent-rose/10 px-4 py-3 text-sm text-accent-rose"><Info className="mt-0.5 size-4 shrink-0" />{error}</motion.div>}</AnimatePresence>
            <Button type="submit" size="lg" loading={loading} className="w-full">Update password</Button>
            <p className="text-center text-sm text-app-muted"><Link to="/login" className="font-semibold text-accent-indigo hover:text-accent-indigo/70">Back to login</Link></p>
          </motion.form>
        )}
      </AnimatePresence>
    </AuthLayout>
  );
}
