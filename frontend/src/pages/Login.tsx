
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    alert('Login UI is working!');
    navigate('/dashboard');
  };


  return (
    <AuthLayout
      mode="login"
      title="Welcome back!"
      description="Enter your details to access your workspace."
    >
      <form onSubmit={handleLogin}>
        <div className="input-group">
          <label htmlFor="login-email">Email address</label>
          <div className="auth-input-wrapper">
            <Mail size={18} />
            <input
              id="login-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="input-group">
          <label htmlFor="login-password">Password</label>
          <div className="auth-input-wrapper">
            <Lock size={18} />
            <input
              id="login-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>

        <button type="submit" className="auth-button">
          Log in <ArrowRight size={18} />
        </button>
      </form>

      <div className="auth-footer">
        New to Agent Black Box? <Link to="/signup">Create an account</Link>
      </div>
    </AuthLayout>
  );

}

export default Login;
