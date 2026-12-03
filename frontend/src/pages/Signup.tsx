
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, ArrowRight } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';

function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSignup = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert('Passwords do not match!');
      return;
    }

    alert('Signup UI is working!');
    navigate('/dashboard');
  };


  return (
    <AuthLayout
      mode="signup"
      title="Create your account"
      description="Start exploring your AI agent executions."
    >
      <form onSubmit={handleSignup}>
        <div className="input-group">
          <label htmlFor="signup-name">Full name</label>
          <div className="auth-input-wrapper">
            <User size={18} />
            <input
              id="signup-name"
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="input-group">
          <label htmlFor="signup-email">Email address</label>
          <div className="auth-input-wrapper">
            <Mail size={18} />
            <input
              id="signup-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="input-group">
          <label htmlFor="signup-password">Password</label>
          <div className="auth-input-wrapper">
            <Lock size={18} />
            <input
              id="signup-password"
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>
        </div>

        <div className="input-group">
          <label htmlFor="signup-confirm-password">
            Confirm password
          </label>
          <div className="auth-input-wrapper">
            <Lock size={18} />
            <input
              id="signup-confirm-password"
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>
        </div>

        <button type="submit" className="auth-button">
          Create account <ArrowRight size={18} />
        </button>
      </form>

      <div className="auth-footer">
        Already have an account? <Link to="/login">Log in</Link>
      </div>
    </AuthLayout>
  );
}

export default Signup;
