import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  SpellCheck2,
  Volume2,
  X,
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useStore } from "../store";
import { useSpeech } from "../hooks/useSpeech";
import { useToast } from "../contexts/ToastContext";
import type { Level, Term, TermType } from "../types";
type Mode = "read" | "gaps" | "choice" | "meaning" | "check";
type CustomText = { text: string; termIds: string[] };
const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export default function TextReader() {
  const { textId } = useParams();
  const { terms, sets, libraryTexts, userTexts, addLibrary, addTerm, saveSession } =
    useStore();
  const userItem = userTexts.find((x) => x.id === textId);
  const legacyCustom = textId === "my-text";
  const saved: CustomText | null = legacyCustom
    ? (JSON.parse(
        sessionStorage.getItem("ll-custom-text") || '{"text":"","termIds":[]}',
      ) as CustomText)
    : null;
  const item = libraryTexts.find((x) => x.id === textId);
  const custom = Boolean(userItem) || legacyCustom;
  const text = userItem?.text || saved?.text || item?.text || "";
  const targets: Term[] = userItem
    ? terms.filter((t) => userItem.termIds.includes(t.id))
    : legacyCustom && saved
      ? terms.filter((t) => saved.termIds.includes(t.id))
      : item?.targetTerms
          .map((name) =>
            terms.find((t) => t.term.toLowerCase() === name.toLowerCase()),
          )
          .filter((term): term is Term => Boolean(term)) || [];
  const [mode, setMode] = useState<Mode>("read");
  const [active, setActive] = useState<Term | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const say = useSpeech();
  const toast = useToast();
  const nav = useNavigate();
  const sentences = text.split(/(?<=[.!?])\s+/);
  const localQuestions = useMemo(() => buildLocalQuestions(text), [text]);
  const bank = [...targets].sort((a, b) => a.term.localeCompare(b.term));
  const highlighted = renderText(text, targets, (t) => setActive(t), false);
  const hidden = renderText(
    text,
    targets,
    () => {},
    true,
    answers,
    setAnswers,
    checked,
  );
  if (!text)
    return (
      <div className="empty">
        <BookOpen />
        <h2>No text to practise</h2>
        <Link className="btn" to="/texts">
          Back to Context Lab
        </Link>
      </div>
    );
  function finish() {
    const vals = Object.entries(answers);
    const correct = vals.filter(
      ([id, v]) =>
        targets.find((t) => t.id === id)?.term.toLowerCase() ===
        v.trim().toLowerCase(),
    ).length;
    const total = Math.max(targets.length, 1);
    saveSession({
      setId: userItem?.id || (legacyCustom ? "context-custom" : item!.id),
      mode: `context-${mode}`,
      correct,
      incorrect: total - correct,
      score: Math.round((correct / total) * 100),
    });
    toast("Context session saved");
    nav("/progress", {
      state: { result: { correct, wrong: total - correct, total } },
    });
  }
  return (
    <>
      <Link className="back static" to="/texts">
        <ArrowLeft />
        Context Lab
      </Link>
      <div className="reader-head">
        <div>
          <span className="level-chip">{custom ? "MY TEXT" : item?.level}</span>
          <span>{custom ? "Personal practice" : item?.topic}</span>
          <h1>{userItem?.title || (custom ? "My Context Practice" : item?.title)}</h1>
          <div>
            <Clock /> {text.trim().split(/\s+/).length} words ·{" "}
            {Math.max(1, Math.ceil(text.trim().split(/\s+/).length / 70))} min{" "}
            <button
              className="icon-btn"
              onClick={() => say(text)}
              aria-label="Read text aloud"
            >
              <Volume2 />
            </button>
          </div>
        </div>
        <button className="btn ghost" onClick={() => setAddOpen(true)}>
          <Plus />
          Add vocabulary from this text
        </button>
      </div>
      <div className="reader-modes">
        {(
          [
            ["read", "Highlight vocabulary", Eye],
            ["gaps", "Fill the gaps", EyeOff],
            ["choice", "Choose in context", Check],
            ["meaning", "Meaning in context", SpellCheck2],
            ["check", "Reading check", BookOpen],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            className={mode === id ? "active" : ""}
            onClick={() => {
              setMode(id);
              setChecked(false);
            }}
            key={id}
          >
            <Icon />
            {label}
          </button>
        ))}
      </div>
      <main className="reader-layout">
        <article className="reading-paper">
          {mode === "read" && (
            <>
              <div className="reading-tip">
                <Eye />
                Highlighted expressions are clickable. Open one to check its
                meaning and add it to a set.
              </div>
              <div className="reading-text">{highlighted}</div>
            </>
          )}
          {mode === "gaps" && (
            <>
              <div className="word-bank">
                <b>Word bank</b>
                {bank.map((t) => (
                  <span
                    key={t.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", t.term);
                      e.dataTransfer.effectAllowed = "copy";
                    }}
                    onClick={() => {
                      const empty = targets.find((x) => !answers[x.id]);
                      if (empty) setAnswers({ ...answers, [empty.id]: t.term });
                    }}
                    title="Drag into a gap or tap to fill the next one"
                  >
                    {t.term}
                  </span>
                ))}
              </div>
              <div className="reading-text gaps-text">{hidden}</div>
              <div className="practice-actions">
                <button
                  className="btn ghost"
                  onClick={() => {
                    setAnswers({});
                    setChecked(false);
                  }}
                >
                  <RotateCcw />
                  Reset
                </button>
                <button className="btn" onClick={() => setChecked(true)}>
                  Check answers <Check />
                </button>
              </div>
              {checked && (
                <button className="btn full result-action" onClick={finish}>
                  Save result & view progress <ChevronRight />
                </button>
              )}
            </>
          )}
          {mode === "choice" && (
            <ChoicePractice
              text={text}
              terms={targets}
              onComplete={(result) => {
                saveSession({
                  setId:
                    userItem?.id ||
                    (legacyCustom ? "context-custom" : item!.id),
                  mode: "context-choice",
                  correct: result.correct,
                  incorrect: result.incorrect,
                  score: Math.round((result.correct / result.total) * 100),
                });
                toast("Context session saved");
                nav("/progress", {
                  state: {
                    result: {
                      correct: result.correct,
                      wrong: result.incorrect,
                      total: result.total,
                    },
                  },
                });
              }}
            />
          )}
          {mode === "meaning" && (
            <MeaningPractice
              text={text}
              terms={targets}
              onComplete={(result) => {
                saveSession({
                  setId:
                    userItem?.id ||
                    (legacyCustom ? "context-custom" : item!.id),
                  mode: "context-meaning",
                  correct: result.correct,
                  incorrect: result.incorrect,
                  score: Math.round((result.correct / result.total) * 100),
                });
                toast("Context session saved");
                nav("/progress", {
                  state: {
                    result: {
                      correct: result.correct,
                      wrong: result.incorrect,
                      total: result.total,
                    },
                  },
                });
              }}
            />
          )}{" "}
          {mode === "check" && (
            <ReadingCheck
              questions={
                item?.questions?.length ? item.questions : localQuestions
              }
              finish={finish}
            />
          )}
        </article>
        <aside className="reader-aside">
          <span className="kicker">TARGET VOCABULARY</span>
          <h3>{targets.length} expressions to notice</h3>
          {targets.map((t) => (
            <button key={t.id} onClick={() => setActive(t)}>
              <span>{t.term}</span>
              <small>
                {t.type} · {t.level}
              </small>
            </button>
          ))}
        </aside>
      </main>
      {active && (
        <div className="vocab-pop">
          <button onClick={() => setActive(null)}>
            <X />
          </button>
          <div>
            <h3>{active.term}</h3>
            <button className="icon-btn" onClick={() => say(active.term)}>
              <Volume2 />
            </button>
          </div>
          <small>
            {active.type.toUpperCase()} · {active.level}
          </small>
          <b>{active.translation}</b>
          <p>{active.definition}</p>
          <blockquote>{active.example}</blockquote>
          <label>
            Add to set
            <select id="addTarget">
              {sets.map((s) => (
                <option value={s.id} key={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </label>
          <button
            className="btn full"
            onClick={() => {
              const id = (
                document.getElementById("addTarget") as HTMLSelectElement
              ).value;
              if (terms.some((t) => t.id === active.id))
                addLibrary(id, active.id);
              else {
                const { id: _id, userId: _userId, ...newTerm } = active;
                addTerm(id, newTerm);
              }
              toast("Added to My Vocabulary");
              setActive(null);
            }}
          >
            <Plus />
            Add to My Vocabulary
          </button>
        </div>
      )}
      {addOpen && <AddFromText close={() => setAddOpen(false)} text={text} />}
    </>
  );
}
function renderText(
  text: string,
  targets: Term[],
  open: (t: Term) => void,
  blanks = false,
  answers: Record<string, string> = {},
  setAnswers?: (x: Record<string, string>) => void,
  checked = false,
) {
  const sorted = [...targets].sort((a, b) => b.term.length - a.term.length);
  if (!sorted.length) return text;
  const map = new Map(sorted.map((t) => [t.term.toLowerCase(), t]));
  const parts = text.split(
    new RegExp(`(${sorted.map((t) => esc(t.term)).join("|")})`, "gi"),
  );
  return parts.map((part, i) => {
    const t = map.get(part.toLowerCase());
    if (!t) return part;
    if (blanks)
      return (
        <span className="inline-answer" key={i}>
          <input
            aria-label={`Answer for ${t.term}`}
            value={answers[t.id] || ""}
            onChange={(e) =>
              setAnswers?.({ ...answers, [t.id]: e.target.value })
            }
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = "copy";
            }}
            onDrop={(e) => {
              e.preventDefault();
              setAnswers?.({
                ...answers,
                [t.id]: e.dataTransfer.getData("text/plain"),
              });
            }}
            className={
              checked
                ? answers[t.id]?.trim().toLowerCase() === t.term.toLowerCase()
                  ? "correct"
                  : "incorrect"
                : ""
            }
            placeholder="________"
          />
          {checked &&
            answers[t.id]?.trim().toLowerCase() !== t.term.toLowerCase() && (
              <small>{t.term}</small>
            )}
        </span>
      );
    return (
      <button className="target-word" onClick={() => open(t)} key={i}>
        {part}
      </button>
    );
  });
}
function contextSentencesFor(text: string, terms: Term[]) {
  const used = new Set<string>();
  return terms.map((t) => {
    const matches = text
      .split(/(?<=[.!?])\s+/)
      .filter((s) => s.toLowerCase().includes(t.term.toLowerCase()));
    const fresh = matches.find((s) => !used.has(s));
    const sentence = fresh || matches[0] || t.example || t.term;
    used.add(sentence);
    return sentence;
  });
}
function shuffleTerms(list: Term[], count: number) {
  return [...list].sort(() => Math.random() - 0.5).slice(0, count);
}
function ChoicePractice({
  text,
  terms,
  onComplete,
}: {
  text: string;
  terms: Term[];
  onComplete: (result: {
    correct: number;
    incorrect: number;
    total: number;
  }) => void;
}) {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const target = terms[idx];
  const contextSentences = useMemo(
    () => contextSentencesFor(text, terms),
    [text, terms],
  );
  const options = useMemo(() => {
    if (!target) return [];
    const distractors = shuffleTerms(
      terms.filter((x) => x.id !== target.id),
      3,
    );
    return shuffleTerms([target, ...distractors], distractors.length + 1);
  }, [target, terms, idx]);
  if (!terms.length)
    return <p>No matched vocabulary in this text.</p>;
  if (!target) return null;
  const contextSentence = contextSentences[idx];
  const isLast = idx + 1 >= terms.length;
  function check() {
    const ok = selected === target!.id;
    if (ok) setCorrect((value) => value + 1);
    else setWrong((value) => value + 1);
    setRevealed(true);
  }
  function advance() {
    if (isLast) {
      onComplete({
        correct,
        incorrect: wrong,
        total: terms.length,
      });
      return;
    }
    setIdx((value) => value + 1);
    setSelected("");
    setRevealed(false);
  }
  return (
    <div className="context-quiz" key={target.id}>
      <span className="kicker">CHOOSE IN CONTEXT</span>
      <p>
        Question {idx + 1} of {terms.length}
      </p>
      <h2>{contextSentence}</h2>
      <p>Which expression is being used?</p>
      {options.map((t) => (
        <button
          className={selected === t.id ? "selected" : ""}
          onClick={() => !revealed && setSelected(t.id)}
          disabled={revealed}
          key={t.id}
        >
          {t.term}
        </button>
      ))}
      {!revealed ? (
        <button className="btn" disabled={!selected} onClick={check}>
          Check answer
        </button>
      ) : (
        <>
          <div className="correct-note">
            <Check />
            {selected === target.id
              ? "Correct — well noticed in context."
              : `The answer is “${target.term}”.`}
          </div>
          <button className="btn" onClick={advance}>
            {isLast ? "Save result & view progress" : "Next expression"}{" "}
            <ChevronRight />
          </button>
        </>
      )}
    </div>
  );
}
function MeaningPractice({
  text,
  terms,
  onComplete,
}: {
  text: string;
  terms: Term[];
  onComplete: (result: {
    correct: number;
    incorrect: number;
    total: number;
  }) => void;
}) {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const target = terms[idx];
  const contextSentences = useMemo(
    () => contextSentencesFor(text, terms),
    [text, terms],
  );
  const options = useMemo(() => {
    if (!target) return [];
    const distractors = shuffleTerms(
      terms.filter((x) => x.id !== target.id),
      3,
    );
    return shuffleTerms([target, ...distractors], distractors.length + 1);
  }, [target, terms, idx]);
  if (!terms.length) return <p>No matched vocabulary in this text.</p>;
  if (!target) return null;
  const contextSentence = contextSentences[idx];
  const isLast = idx + 1 >= terms.length;
  function check() {
    const ok = selected === target!.id;
    if (ok) setCorrect((value) => value + 1);
    else setWrong((value) => value + 1);
    setRevealed(true);
  }
  function advance() {
    if (isLast) {
      onComplete({
        correct,
        incorrect: wrong,
        total: terms.length,
      });
      return;
    }
    setIdx((value) => value + 1);
    setSelected("");
    setRevealed(false);
  }
  return (
    <div className="context-quiz" key={target.id}>
      <span className="kicker">MEANING IN CONTEXT</span>
      <p>
        Question {idx + 1} of {terms.length}
      </p>
      <h2>“{contextSentence}”</h2>
      <p>
        What does <mark>{target.term}</mark> mean here?
      </p>
      {options.map((t) => (
        <button
          key={t.id}
          className={selected === t.id ? "selected" : ""}
          disabled={revealed}
          onClick={() => !revealed && setSelected(t.id)}
        >
          {t.definition}
        </button>
      ))}
      {!revealed ? (
        <button className="btn" disabled={!selected} onClick={check}>
          Check answer
        </button>
      ) : (
        <>
          <div className="correct-note">
            <Check />
            {selected === target.id
              ? "Exactly — context gives the expression its precise meaning."
              : `The correct meaning is: ${target.definition}`}
          </div>
          <button className="btn" onClick={advance}>
            {isLast ? "Save result & view progress" : "Next expression"}{" "}
            <ChevronRight />
          </button>
        </>
      )}
    </div>
  );
}
function buildLocalQuestions(text: string) {
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 6);
  const pool = [
    ...new Set(
      (text.match(/[A-Za-zА-Яа-яЁё'-]{5,}/g) || []).map((w) =>
        w.replace(/[^A-Za-zА-Яа-яЁё'-]/g, ""),
      ),
    ),
  ];
  return sentences.slice(0, 3).map((sentence, index) => {
    const words = sentence.match(/[A-Za-zА-Яа-яЁё'-]{5,}/g) || [];
    const answer: string =
      [...words].sort((a, b) => b.length - a.length)[0] || "context";
    const distractors = pool
      .filter(
        (w) =>
          w.toLowerCase() !== answer?.toLowerCase() &&
          !sentence.toLowerCase().includes(w.toLowerCase()),
      )
      .slice(index * 3, index * 3 + 3);
    const options: string[] = [answer, ...distractors];
    while (options.length < 4)
      options.push(
        ["context", "meaning", "practice"][options.length - 1] || "language",
      );
    const shift = index % options.length;
    const rotated = [...options.slice(shift), ...options.slice(0, shift)];
    return {
      question: `Which word completes the sentence: “${sentence.replace(new RegExp(esc(answer), "i"), "_____")}”`,
      options: rotated,
      correctIndex: rotated.indexOf(answer),
    };
  });
}
function ReadingCheck({
  questions,
  finish,
}: {
  questions: { question: string; options: string[]; correctIndex: number }[];
  finish: () => void;
}) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  if (!questions.length)
    return (
      <div className="empty">
        <BookOpen />
        <h3>Reading check is available for ready-made texts</h3>
      </div>
    );
  return (
    <div className="reading-check">
      <span className="kicker">COMPREHENSION</span>
      <h2>Check the big picture</h2>
      {questions.map((q, i) => (
        <fieldset key={q.question}>
          <legend>
            {i + 1}. {q.question}
          </legend>
          {q.options.map((o, j) => (
            <label key={o}>
              <input
                type="radio"
                name={`q${i}`}
                onChange={() => setAnswers({ ...answers, [i]: j })}
              />
              {o}
            </label>
          ))}
        </fieldset>
      ))}
      <button
        className="btn"
        disabled={Object.keys(answers).length < questions.length}
        onClick={finish}
      >
        Complete text
      </button>
    </div>
  );
}
function AddFromText({ close, text }: { close: () => void; text: string }) {
  const { sets, addTerm } = useStore();
  const toast = useToast();
  const [term, setTerm] = useState("");
  const example = useMemo(
    () =>
      text
        .split(/(?<=[.!?])\s+/)
        .find((s) => term && s.toLowerCase().includes(term.toLowerCase())) ||
      "",
    [term, text],
  );
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    addTerm(String(f.get("set")), {
      term,
      type: String(f.get("type")) as TermType,
      translation: String(f.get("translation")),
      definition: String(f.get("definition")),
      example: String(f.get("example")),
      level: "B1" as Level,
      topic: "From text",
      status: "new",
    });
    toast("Term added from text");
    close();
  }
  return (
    <div className="modal-backdrop">
      <form className="modal" onSubmit={submit}>
        <button className="modal-close" type="button" onClick={close}>
          ×
        </button>
        <span className="kicker">CAPTURE FROM CONTEXT</span>
        <h2>Add vocabulary from this text</h2>
        <label>
          Term
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            required
          />
        </label>
        <label>
          Type
          <select name="type">
            <option>word</option>
            <option>phrase</option>
            <option>phrasal verb</option>
            <option>idiom</option>
            <option>collocation</option>
          </select>
        </label>
        <label>
          Translation
          <input name="translation" required />
        </label>
        <label>
          English definition
          <input name="definition" required />
        </label>
        <label>
          Example
          <input name="example" defaultValue={example} />
        </label>
        <label>
          Save to set
          <select name="set">
            {sets.map((s) => (
              <option value={s.id} key={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </label>
        <button className="btn full">Add term</button>
      </form>
    </div>
  );
}
