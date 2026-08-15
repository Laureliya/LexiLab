import {
  ArrowRight,
  BookOpenText,
  Clock,
  FileText,
  Search,
  Sparkles,
  TextCursorInput,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../store";
const levels = ["All", "A1", "A2", "B1", "B2", "C1", "C2"];
export default function ContextLab() {
  const { libraryTexts } = useStore();
  const { language } = useLanguage();
  const ru = language === "ru";
  const [tab, setTab] = useState<"library" | "mine">("library");
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("All");
  const [topic, setTopic] = useState("All");
  const [length, setLength] = useState("All");
  const topics = ["All", ...new Set(libraryTexts.map((x) => x.topic))];
  const shown = useMemo(
    () =>
      libraryTexts.filter(
        (x) =>
          (level === "All" || x.level === level) &&
          (topic === "All" || x.topic === topic) &&
          (length === "All" ||
            (length === "Short"
              ? x.wordCount < 100
              : length === "Medium"
                ? x.wordCount < 160
                : x.wordCount >= 160)) &&
          `${x.title} ${x.summary} ${x.topic}`
            .toLowerCase()
            .includes(q.toLowerCase()),
      ),
    [q, level, topic, length],
  );
  return (
    <>
      <div className="context-hero">
        <div>
          <span className="eyebrow">READ · NOTICE · REMEMBER</span>
          <h1>Context Lab</h1>
          <p>
            Learn vocabulary where it really lives — in sentences and texts.
          </p>
        </div>
        <div className="context-hero-mascot" aria-label="Harley mascot" />
      </div>
      <div className="context-tabs">
        <button
          className={tab === "library" ? "active" : ""}
          onClick={() => setTab("library")}
        >
          <BookOpenText />
          Ready-made Texts
        </button>
        <button
          className={tab === "mine" ? "active" : ""}
          onClick={() => setTab("mine")}
        >
          <TextCursorInput />
          Use My Own Text
        </button>
      </div>
      {tab === "library" ? (
        <>
          <div className="text-filters">
            <label className="search">
              <Search />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search texts and topics…"
              />
            </label>
            <label>
              Level
              <select value={level} onChange={(e) => setLevel(e.target.value)}>
                {levels.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Topic
              <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                {topics.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Length
              <select
                value={length}
                onChange={(e) => setLength(e.target.value)}
              >
                <option>All</option>
                <option>Short</option>
                <option>Medium</option>
                <option>Long</option>
              </select>
            </label>
          </div>
          <div className="results-line">
            <b>
              {shown.length} {ru ? "оригинальных текстов" : "original texts"}
            </b>
            <span>A1–C2 · written for LexiLab</span>
          </div>
          <div className="texts-grid">
            {shown.map((x, i) => (
              <article key={x.id}>
                <div className={`text-cover cover-${i % 5}`}>
                  <span>{x.topic}</span>
                  <FileText />
                  <i>{x.level}</i>
                </div>
                <div className="text-card-body">
                  <div className="text-card-meta">
                    <b>
                      {x.level} · {x.topic.toUpperCase()}
                    </b>
                    <span>
                      <Clock /> {x.wordCount} {ru ? "слов" : "words"} ·{" "}
                      {x.estimatedMinutes} {ru ? "мин" : "min"}
                    </span>
                  </div>
                  <h3>{x.title}</h3>
                  <p>{x.summary}</p>
                  <small>
                    {x.targetTerms.length}{" "}
                    {ru ? "целевых выражений" : "target expressions"}
                  </small>
                  <Link className="btn ghost" to={`/texts/${x.id}`}>
                    Start reading <ArrowRight />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </>
      ) : (
        <MyText />
      )}
    </>
  );
}
function MyText() {
  const { sets, terms, userTexts, saveUserText } = useStore();
  const [text, setText] = useState("");
  const [setId, setSetId] = useState(sets[0]?.id || "all");
  const [found, setFound] = useState<typeof terms>([]);
  const nav = useNavigate();
  function analyse() {
    const hay = text.toLowerCase();
    const pool =
      setId === "all"
        ? terms
        : terms.filter((t) =>
            sets.find((s) => s.id === setId)?.termIds.includes(t.id),
          );
    setFound(
      [...pool]
        .sort((a, b) => b.term.length - a.term.length)
        .filter((t) => hay.includes(t.term.toLowerCase())),
    );
  }
  function start() {
    const saved = saveUserText({
      text,
      termIds: found.map((x) => x.id),
    });
    nav(`/texts/${saved.id}`);
  }
  return (
    <>
      {userTexts.length > 0 && (
        <>
          <div className="results-line">
            <b>{userTexts.length} saved texts</b>
            <span>Your personal library</span>
          </div>
          <div className="texts-grid saved-texts-grid">
            {userTexts.map((x, i) => (
              <article key={x.id}>
                <div className={`text-cover cover-${i % 5}`}>
                  <span>My text</span>
                  <FileText />
                  <i>Saved</i>
                </div>
                <div className="text-card-body">
                  <div className="text-card-meta">
                    <b>MY TEXT</b>
                    <span>
                      <Clock /> {x.wordCount} words · {x.estimatedMinutes} min
                    </span>
                  </div>
                  <h3>{x.title}</h3>
                  <p>{x.text.slice(0, 120)}{x.text.length > 120 ? "…" : ""}</p>
                  <small>{x.termIds.length} matched expressions</small>
                  <Link className="btn ghost" to={`/texts/${x.id}`}>
                    Continue reading <ArrowRight />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
      <div className="my-text-layout">
      <section className="my-text-editor">
        <span className="kicker">YOUR TEXT, YOUR VOCABULARY</span>
        <h2>Turn anything you read into practice</h2>
        <p>
          Paste an English text and LexiLab will find expressions from your
          vocabulary—longest phrases first.
        </p>
        <label>
          Your English text
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setFound([]);
            }}
            rows={12}
            placeholder="Paste your English text here..."
          />
        </label>
        <label>
          Vocabulary source
          <select value={setId} onChange={(e) => setSetId(e.target.value)}>
            <option value="all">All My Vocabulary</option>
            {sets.map((s) => (
              <option value={s.id} key={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </label>
        <button className="btn" disabled={!text.trim()} onClick={analyse}>
          <Search />
          Find My Vocabulary
        </button>
      </section>
      <aside className="found-panel">
        {found.length ? (
          <>
            <span className="found-icon">
              <Sparkles />
            </span>
            <h3>Found {found.length} terms</h3>
            <p>These expressions are ready for context practice.</p>
            <div className="found-chips">
              {found.map((t) => (
                <span key={t.id}>
                  {t.term}
                  <small>{t.type}</small>
                </span>
              ))}
            </div>
            <button className="btn full" onClick={start}>
              Start Context Practice <ArrowRight />
            </button>
          </>
        ) : (
          <>
            <span className="found-icon muted">
              <Search />
            </span>
            <h3>Find vocabulary in context</h3>
            <p>
              Your matched words, phrases, phrasal verbs, idioms and
              collocations will appear here.
            </p>
          </>
        )}
      </aside>
      </div>
    </>
  );
}
