
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Lightbulb } from 'lucide-react';

type AuthLayoutProps = {
  mode: 'login' | 'signup';
  title: ReactNode;
  description: string;
  children: ReactNode;
};

function AuthLayout({
  mode,
  title,
  description,
  children,
}: AuthLayoutProps) {
  const isLogin = mode === 'login';

  return (
    <div className="auth-page">
      {/* Top navigation */}
      <header className="auth-navbar">
        <Link to="/login" className="auth-logo">
          <div className="auth-logo-icon">
            <img
              src="/agent_black_box_logo.svg"
              alt="Agent Black Box logo"
              width="30"
              height="30"
            />
          </div>

          <span>Agent Black Box</span>
        </Link>

        <div className="auth-nav-right">
          <span>
            {isLogin
              ? "Don't have an account?"
              : 'Already have an account?'}
          </span>

          <Link to={isLogin ? '/signup' : '/login'}>
            {isLogin ? 'Sign up' : 'Log in'}
          </Link>
        </div>
      </header>

      {/* Main content */}
      <main className="auth-main">
        {/* Left introduction */}
        <section className="auth-hero">
          <span className="auth-eyebrow">
            WELCOME {isLogin ? 'BACK' : 'TO AGENT BLACK BOX'}
          </span>

          <h1>
            Your AI agents
            <br />
            deserve <span>visibility.</span>
          </h1>

          <p className="auth-hero-description">
            Monitor executions, trace failures, and understand
            what happens inside your AI workflows — all in one place.
          </p>

          <div className="auth-feature-note">
            <div className="auth-feature-icon">
              <Lightbulb size={20} />
            </div>

            <div>
              <h4>See beyond the output.</h4>
              <p>
                Explore every agent step, tool call, and error
                with complete clarity.
              </p>
            </div>
          </div>
        </section>

        {/* Right authentication card */}
        <section className="auth-card">
          <div className="auth-card-heading">
            <h2>{title}</h2>
            <p>{description}</p>
          </div>

          {children}
        </section>
      </main>

      <footer className="auth-page-footer">
        Built for developers building intelligent systems.
      </footer>
    </div>
  );
}

export default AuthLayout;
