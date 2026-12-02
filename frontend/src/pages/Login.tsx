
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Activity } from 'lucide-react';

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Temporary frontend demo only.
    // Real authentication will use Member 2's API.
    alert('Login form submitted! Backend integration is pending.');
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
          <h1>Welcome back</h1>
          <p>Sign in to monitor your AI agents.</p>
        </div>

        <form onSubmit={handleSubmit}>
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
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="auth-button">
            Sign In <ArrowRight size={18} />
          </button>
        </form>

        <p className="auth-footer">
          Don't have an account? <Link to="/signup">Create account</Link>
        </p>
      </div>

      <p className="auth-caption">
        Observe. Understand. Optimize your AI agents.
      </p>
    </div>
  );
}

export default Login;
