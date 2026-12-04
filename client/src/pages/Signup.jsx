import { Link } from 'react-router-dom';
import AuthLayout from '../components/auth/AuthLayout.jsx';
import SignupStepper from '../components/forms/SignupStepper.jsx';

export default function Signup() {
  return (
    <AuthLayout title="Join SkillSwap AI" subtitle="Three quick steps to start swapping knowledge.">
      <SignupStepper />

      <p className="mt-6 text-center text-sm text-app-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-accent-indigo transition-colors hover:text-accent-indigo/70">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}