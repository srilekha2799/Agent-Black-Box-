
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Mail, Lock, Activity } from 'lucide-react';

function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert('Passwords do not match!');
      return;
    }

    // Temporary frontend demo only.
    // Real registration will use Member 2's API.
    alert('Signup form submitted! Backend integration is pending.');
  };

  return (
    <div className="auth-container">
      <div className="auth-brand">
        <div className="brand-icon">
          <Activity size={28} />
        </div>
        <span>Agent Black Box</span>
      </div>

      <div className="auth-card">
        <div className="auth-heading">
          <h1>Create account</h1>
          <p>Start monitoring your AI agents today.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Full name</label>
          <div className="input-group">
            <User size={18} />
            <input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <label>Email address</label>
          <div className="input-group">
            <Mail size={18} />
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <label>Password</label>
          <div className="input-group">
            <Lock size={18} />
            <input
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>

          <label>Confirm password</label>
          <div className="input-group">
            <Lock size={18} />
            <input
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>

          <button type="submit" className="auth-button">
            Create Account
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>

      <p className="auth-caption">
        Your AI agent observability journey starts here.
      </p>
    </div>
  );
}

export default Signup;