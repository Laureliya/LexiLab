import {
  ArrowRight,
  BarChart3,
  BookOpen,
  BookOpenText,
  ChevronDown,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  Settings,
  X,
} from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import Logo from "./Logo";
import MascotGuide from "./MascotGuide";
import PageMascotTip from "./PageMascotTip";
import { useAuth } from "../contexts/AuthContext";
import { useStore } from "../store";
export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState(false);
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const { sessions, terms, libraryTexts } = useStore();
  const contextSessions = sessions.filter((s) => s.mode.startsWith("context"));
  const links = [
    ["/dashboard", "Dashboard", LayoutDashboard],
    ["/library", "Library", Library],
    ["/sets", "My Sets", BookOpen],
    ["/texts", "Context Lab", BookOpenText],
    ["/progress", "Progress", BarChart3],
  ] as const;
  return (
    <div className="app-shell">
      <header className="app-top">
        <Logo />
        <button
          className="mobile-menu"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav className={open ? "app-nav open" : "app-nav"}>
          {links.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <MascotGuide />
        <div className="profile-wrap">
          <button className="avatar-btn" onClick={() => setProfile(!profile)}>
            <span>{user?.name[0]}</span>
            <span className="profile-copy">
              <b>{user?.name}</b>
              <small>
                {user?.level ? `${user.level} learner` : "Choose your level"}
              </small>
            </span>
            <ChevronDown size={16} />
          </button>
          {profile && (
            <div className="profile-menu">
              <button onClick={() => nav("/profile")}>
                <Settings size={17} />
                Profile & settings
              </button>
              <button
                onClick={() => {
                  logout();
                  nav("/");
                }}
              >
                <LogOut size={17} />
                Log out
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="app-main">
        <PageMascotTip path={loc.pathname} />
        {children}
        {loc.pathname === "/dashboard" &&
          sessions.length > 0 &&
          libraryTexts.length > 12 && (
          <section className="context-dashboard">
            <div className="context-dash-mascot" aria-label="Harley mascot" />
            <div>
              <span className="kicker">READ IN CONTEXT</span>
              <h2>See your vocabulary in real English.</h2>
              <p>
                Continue with <b>{libraryTexts[12].title}</b> ·{" "}
                {libraryTexts[12].level} · {libraryTexts[12].topic}
                <br />
                {libraryTexts[12].targetTerms.length} target expressions
              </p>
              <Link className="btn" to={`/texts/${libraryTexts[12].id}`}>
                Continue reading <ArrowRight />
              </Link>
            </div>
          </section>
        )}
        {loc.pathname === "/progress" && (
          <section className="context-progress">
            <span className="kicker">CONTEXT PRACTICE</span>
            <h2>Vocabulary in real texts</h2>
            <div>
              <b>{contextSessions.length}</b>
              <span>texts completed</span>
              <b>
                {contextSessions.length
                  ? Math.round(
                      contextSessions.reduce((a, s) => a + s.score, 0) /
                        contextSessions.length,
                    )
                  : 0}
                %
              </b>
              <span>context accuracy</span>
              <b>
                {contextSessions.reduce(
                  (a, s) => a + s.correct + s.incorrect,
                  0,
                )}
              </b>
              <span>items reviewed</span>
              <b>{terms.filter((t) => t.topic === "From text").length}</b>
              <span>terms added</span>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
