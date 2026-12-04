import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AtSign, Info, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/auth/AuthLayout.jsx';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';
import { requestPasswordReset } from '../lib/api.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const normalized = email.trim().toLowerCase();
    if (!EMAIL_RE.test(normalized)) {
      setError('Enter a valid email address.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await requestPasswordReset(normalized);
      setSent(true);
    } catch (err) {
      setError(err.message || 'Unable to send the reset link. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title={sent ? 'Request received' : 'Forgot your password?'} subtitle={sent ? 'For privacy, we can’t confirm whether a reset email was sent.' : 'Enter the email linked to your SkillSwap account to request a reset link.'}>
      <AnimatePresence mode="wait">
        {sent ? (
          <motion.div key="sent" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5 text-center">
            <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-accent-indigo/10 text-accent-indigo"><Info className="size-8" /></div>
            <p className="text-sm leading-relaxed text-app-muted">If an account exists and the email arrives, check your inbox and spam folder. The reset link expires in 15 minutes.</p>
            <Button to="/login" variant="outline" className="w-full">Back to login</Button>
          </motion.div>
        ) : (
          <motion.form key="form" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} onSubmit={submit} noValidate className="space-y-5">
            <Input label="Email address" name="email" type="email" placeholder="you@email.com" icon={AtSign} value={email} onChange={(event) => { setEmail(event.target.value); setError(''); }} error={error && !EMAIL_RE.test(email.trim()) ? error : undefined} autoComplete="email" />
            <AnimatePresence>{error && EMAIL_RE.test(email.trim()) && <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="flex items-start gap-2 rounded-xl border border-accent-rose/30 bg-accent-rose/10 px-4 py-3 text-sm text-accent-rose"><Info className="mt-0.5 size-4 shrink-0" />{error}</motion.div>}</AnimatePresence>
            <Button type="submit" size="lg" loading={loading} className="w-full"><Send className="size-4" /> Send reset link</Button>
            <p className="text-center text-sm text-app-muted"><Link to="/login" className="font-semibold text-accent-indigo hover:text-accent-indigo/70">Return to login</Link></p>
          </motion.form>
        )}
      </AnimatePresence>
    </AuthLayout>
  );
}
