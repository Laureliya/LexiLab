import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  Check,
  Layers3,
  MessageCircle,
  MousePointerClick,
  Play,
  Plus,
  Sparkles,
  Volume2,
} from "lucide-react";
import { Link } from "react-router-dom";
import Logo from "../components/Logo";
export default function Landing() {
  return (
    <div className="landing">
      <header className="landing-nav">
        <Logo />
        <nav>
          <a href="#features">Features</a>
          <a href="#library">Library</a>
          <a href="#how">How it works</a>
        </nav>
        <div>
          <Link className="text-link" to="/login">
            Sign in
          </Link>
          <Link className="btn small" to="/register">
            Get started
          </Link>
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow">
              <Sparkles size={16} />
              Build your vocabulary. Your way.
            </div>
            <h1>
              Don't just memorise words.
              <br />
              <em>Learn to use them.</em>
            </h1>
            <p>
              Create your own vocabulary collections or explore ready-made
              English from A1 to C2. Practise words, phrases and idioms in real
              context.
            </p>
            <div className="hero-actions">
              <Link className="btn" to="/register">
                Start learning <ArrowRight size={18} />
              </Link>
              <a className="btn ghost" href="#features">
                <Play size={17} />
                Explore features
              </a>
            </div>
            <div className="trust">
              <span>
                <Check />6 language levels
              </span>
              <span>
                <Check />5 vocabulary types
              </span>
              <span>
                <Check />
                Real context
              </span>
            </div>
          </div>
          <div className="hero-visual" aria-label="Vocabulary learning preview">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="floating-card fc1">
              <small>WORD · B1</small>
              <b>gripping</b>
              <p>extremely exciting or interesting</p>
              <div>
                <span className="progress-mini">
                  <i />
                </span>
                <Volume2 />
              </div>
            </div>
            <div className="floating-card fc2">
              <small>IDIOM · B1</small>
              <b>break the ice</b>
              <p>разрядить обстановку</p>
            </div>
            <div className="floating-card fc3">
              <small>COLLOCATION</small>
              <b>make a decision</b>
            </div>
            <div className="hero-score">
              <BrainCircuit />
              <div>
                <b>Ready to review</b>
                <span>12 words today</span>
              </div>
              <strong>82%</strong>
            </div>
          </div>
        </section>
        <section id="features" className="section">
          <div className="section-head">
            <span className="kicker">A LAB FOR LANGUAGE</span>
            <h2>Learn your way</h2>
            <p>
              Everything you need to turn new vocabulary into language you can
              actually use.
            </p>
          </div>
          <div className="feature-grid">
            <article>
              <span className="feature-icon purple">
                <Plus />
              </span>
              <h3>Build</h3>
              <p>
                Create personal sets with the words and expressions that matter
                to you.
              </p>
              <a>
                Create a set <ArrowRight />
              </a>
            </article>
            <article>
              <span className="feature-icon cyan">
                <MousePointerClick />
              </span>
              <h3>Practise</h3>
              <p>
                Switch between four focused modes, from flashcards to context
                practice.
              </p>
              <a>
                See training modes <ArrowRight />
              </a>
            </article>
            <article>
              <span className="feature-icon mint">
                <BrainCircuit />
              </span>
              <h3>Remember</h3>
              <p>
                Spot difficult vocabulary and see your confidence grow session
                by session.
              </p>
              <a>
                Track progress <ArrowRight />
              </a>
            </article>
          </div>
        </section>
        <section id="library" className="section types-section">
          <div>
            <span className="kicker">MORE THAN WORDS</span>
            <h2>
              Learn the language
              <br />
              people really use
            </h2>
            <p>
              From your first everyday words to nuanced C2 expressions, build a
              vocabulary that sounds natural.
            </p>
            <Link className="btn ghost" to="/register">
              Explore the library <ArrowRight />
            </Link>
          </div>
          <div className="type-stack">
            {[
              ["Words", "gripping", "B1"],
              ["Phrases", "on balance", "C1"],
              ["Phrasal verbs", "come across", "B2"],
              ["Idioms", "break the ice", "B1"],
              ["Collocations", "raise awareness", "B2"],
            ].map((x, i) => (
              <div className={`type-row r${i}`} key={x[0]}>
                <span>{x[0]}</span>
                <b>{x[1]}</b>
                <small>{x[2]}</small>
              </div>
            ))}
          </div>
        </section>
        <section id="how" className="section how">
          <div className="section-head">
            <span className="kicker">SIMPLE BY DESIGN</span>
            <h2>Three steps to make it stick</h2>
          </div>
          <div className="steps">
            {(
              [
                [
                  Layers3,
                  "01",
                  "Choose or create",
                  "Start with a curated collection or build your own.",
                ],
                [
                  Play,
                  "02",
                  "Practise your way",
                  "Use quick, interactive modes that fit your goal.",
                ],
                [
                  MessageCircle,
                  "03",
                  "Use it in context",
                  "Turn recognition into confident, natural language.",
                ],
              ] as const
            ).map(([Icon, n, t, p]) => (
              <article key={n}>
                <span className="step-number">{n}</span>
                <Icon />
                <h3>{t}</h3>
                <p>{p}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="final-cta">
          <BookOpen />
          <h2>
            Your next favourite word
            <br />
            is waiting.
          </h2>
          <p>Start building vocabulary that stays with you.</p>
          <Link className="btn light" to="/register">
            Start learning for free <ArrowRight />
          </Link>
        </section>
      </main>
      <footer>
        <Logo />
        <p>Vocabulary for real life, from A1 to C2.</p>
        <span>© 2026 LexiLab</span>
      </footer>
    </div>
  );
}
