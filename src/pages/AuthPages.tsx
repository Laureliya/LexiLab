import { ArrowLeft, Check, Eye, EyeOff } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import { useAuth } from "../contexts/AuthContext";
import { isFirebaseConfigured } from "../services/firebase";
function AuthShell({ kind }: { kind: "login" | "register" }) {
  const isReg = kind === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { login, register } = useAuth();
  const nav = useNavigate();
  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (isReg && pass !== confirm) return setError("Passwords do not match.");
    setBusy(true);
    try {
      isReg ? await register(name, email, pass) : await login(email, pass);
      nav("/dashboard");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Something went wrong. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <Logo />
        <div>
          <span className="kicker">YOUR WORDS. YOUR WAY.</span>
          <h1>
            Language gets easier when vocabulary <em>sticks.</em>
          </h1>
          <p>
            Build a personal system around the English you actually want to use.
          </p>
          <ul>
            <li>
              <Check />
              Ready-made A1–C2 library
            </li>
            <li>
              <Check />
              Four interactive practice modes
            </li>
            <li>
              <Check />
              Clear progress and smart review
            </li>
          </ul>
        </div>
        <small>“A different language is a different vision of life.”</small>
      </aside>
      <main className="auth-main">
        <Link className="back" to="/">
          <ArrowLeft />
          Back to home
        </Link>
        <form className="auth-card" onSubmit={submit}>
          <span className="auth-mark">
            {isReg ? "Create your lab" : "Welcome back"}
          </span>
          <h2>
            {isReg ? "Start learning your way" : "Continue your progress"}
          </h2>
          <p>
            {isReg
              ? "Your personalised vocabulary space is a minute away."
              : "Pick up right where you left off."}
          </p>
          {error && <div className="form-error">{error}</div>}
          {isReg && (
            <label>
              Your name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Anna"
                autoComplete="name"
              />
            </label>
          )}
          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </label>
          <label>
            Password
            <div className="password">
              <input
                type={show ? "text" : "password"}
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                placeholder="At least 6 characters"
                autoComplete={isReg ? "new-password" : "current-password"}
              />
              <button
                type="button"
                aria-label="Show password"
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </label>
          {isReg && (
            <label>
              Confirm password
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Repeat password"
                autoComplete="new-password"
              />
            </label>
          )}
          <button className="btn full" disabled={busy}>
            {busy ? "Please wait…" : isReg ? "Create account" : "Sign in"}
            <span>→</span>
          </button>
          <p className="switch">
            {isReg ? "Already have an account? " : "New to LexiLab? "}
            <Link to={isReg ? "/login" : "/register"}>
              {isReg ? "Sign in" : "Create an account"}
            </Link>
          </p>
          {!isFirebaseConfigured && (
            <div className="demo-note">
              <b>Demo mode</b>
              <span>Use any valid email and password with 6+ characters.</span>
            </div>
          )}
        </form>
      </main>
    </div>
  );
}
export const Login = () => <AuthShell kind="login" />;
export const Register = () => <AuthShell kind="register" />;
