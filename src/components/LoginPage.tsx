import { useState } from "react";

interface LoginPageProps {
  onLogin: (u: string, p: string) => Promise<void>;
  onSignup: (u: string, p: string) => Promise<void>;
}

export function LoginPage({ onLogin, onSignup }: LoginPageProps) {
  const [userId, setUserId] = useState("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSignup, setIsSignup] = useState(false);

  // Cross-tab check: If already logged in elsewhere, don't allow duplicate login flow
  const hasActiveSession = !!localStorage.getItem("user");

  const submit = async () => {
    if (!userId || !pin) {
      setError("All fields required");
      return;
    }
    setLoading(true);
    setError("");
    try {
      if (isSignup) {
        await onSignup(userId, pin);
      } else {
        await onLogin(userId, pin);
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Action failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-bg" />
      <div className="login-grid" />
      <div className="login-card">
        <div className="login-logo">
          <div className="logo-mark">F</div>
          <div className="logo-name">
            Fin<span>Sync</span>
          </div>
        </div>
        <h1 className="login-title">{isSignup ? "Create Account" : "Welcome back"}</h1>
        <p className="login-sub">{hasActiveSession ? "Session active in another tab" : "AI-powered offline payments"}</p>
        
        {hasActiveSession && !isSignup && (
          <div className="info-banner" style={{ background: 'rgba(74, 158, 255, 0.1)', color: 'var(--primary)', padding: '12px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px', border: '1px solid var(--primary)' }}>
            ℹ️ You are already logged in on this device. Opening another session will invalidate the first one.
          </div>
        )}

        {error && <div className="error-banner">⚠ {error}</div>}
        <div className="field">
          <label>User ID</label>
          <input
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="e.g. user_123"
          />
        </div>
        <div className="field">
          <label>PIN</label>
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="••••"
            onKeyDown={(e) => e.key === "Enter" && submit()}
          />
        </div>
        <button
          className="btn btn-primary"
          onClick={submit}
          disabled={loading}
          style={{ marginTop: 8 }}
        >
          {loading ? <span className="spin">◌</span> : (isSignup ? "Create Account →" : "Sign In →")}
        </button>
        
        <div style={{ textAlign: "center", marginTop: 16 }}>
          <button 
            onClick={() => setIsSignup(!isSignup)}
            style={{ 
              background: "none", 
              border: "none", 
              color: "var(--primary)", 
              fontSize: 14, 
              cursor: "pointer",
              textDecoration: "underline"
            }}
          >
            {isSignup ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
          </button>
        </div>

        <p
          style={{
            fontSize: 12,
            color: "var(--muted)",
            marginTop: 24,
            textAlign: "center",
            fontFamily: "'JetBrains Mono',monospace",
          }}
        >
          Demo: user_001 / 1234 &nbsp;|&nbsp; Works offline after first login
        </p>
      </div>
    </div>
  );
}
