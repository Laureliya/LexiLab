import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { libraryTerms as localLibraryTerms } from "./data/librarySeed";
import { libraryTexts as localLibraryTexts } from "./data/textsSeed";
import { db, isFirebaseConfigured } from "./services/firebase";
import { useAuth } from "./contexts/AuthContext";
import type { LibraryText, Session, Term, VocabSet } from "./types";
type Store = {
  terms: Term[];
  sets: VocabSet[];
  sessions: Session[];
  libraryTexts: LibraryText[];
  loading: boolean;
  addSet: (x: Omit<VocabSet, "id" | "createdAt" | "userId">) => VocabSet;
  deleteSet: (id: string) => void;
  addTerm: (setId: string, t: Omit<Term, "id" | "userId">) => void;
  addLibrary: (setId: string, id: string) => void;
  saveSession: (s: Omit<Session, "id" | "createdAt" | "userId">) => void;
};
const C = createContext<Store | null>(null);
const demoLoad = <T,>(key: string, fallback: T): T => {
  try {
    return JSON.parse(localStorage.getItem(key) || "") as T;
  } catch {
    return fallback;
  }
};
export function StoreProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [library, setLibrary] = useState<Term[]>(localLibraryTerms);
  const [libraryTexts, setLibraryTexts] =
    useState<LibraryText[]>(localLibraryTexts);
  const [ownTerms, setOwnTerms] = useState<Term[]>([]);
  const [sets, setSets] = useState<VocabSet[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    setOwnTerms([]);
    setSets([]);
    setSessions([]);
    if (!user) return;
    if (!isFirebaseConfigured || !db) {
      setOwnTerms(demoLoad(`ll-demo-terms-${user.uid}`, []));
      setSets(demoLoad(`ll-demo-sets-${user.uid}`, []));
      setSessions(demoLoad(`ll-demo-sessions-${user.uid}`, []));
      return;
    }
    setLoading(true);
    const own = (name: string) =>
      query(collection(db!, name), where("userId", "==", user.uid));
    const u0 = onSnapshot(collection(db, "libraryTerms"), (snap) =>
      setLibrary(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Term)),
    );
    const uText = onSnapshot(collection(db, "libraryTexts"), (snap) =>
      setLibraryTexts(
        snap.docs.map((d) => ({ id: d.id, ...d.data() }) as LibraryText),
      ),
    );
    const u1 = onSnapshot(own("terms"), (snap) =>
      setOwnTerms(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Term)),
    );
    const u2 = onSnapshot(own("sets"), (snap) => {
      setSets(
        snap.docs
          .map((d) => ({ id: d.id, ...d.data() }) as VocabSet)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      );
      setLoading(false);
    });
    const u3 = onSnapshot(own("sessions"), (snap) => {
      setSessions(
        snap.docs
          .map((d) => ({ id: d.id, ...d.data() }) as Session)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      );
    });
    return () => {
      u0();
      uText();
      u1();
      u2();
      u3();
    };
  }, [user]);
  const persist = (key: string, value: unknown) => {
    if (user) localStorage.setItem(`${key}-${user.uid}`, JSON.stringify(value));
  };
  const value = useMemo<Store>(
    () => ({
      terms: [...library, ...ownTerms],
      libraryTexts,
      sets,
      sessions,
      loading,
      addSet: (x) => {
        if (!user) throw Error("Authentication required");
        const id =
          isFirebaseConfigured && db
            ? doc(collection(db, "sets")).id
            : crypto.randomUUID();
        const item: VocabSet = {
          ...x,
          id,
          userId: user.uid,
          createdAt: new Date().toISOString(),
        };
        setSets((v) => [item, ...v]);
        if (isFirebaseConfigured && db) void setDoc(doc(db, "sets", id), item);
        else persist("ll-demo-sets", [item, ...sets]);
        return item;
      },
      deleteSet: (id) => {
        const next = sets.filter((x) => x.id !== id);
        setSets(next);
        if (isFirebaseConfigured && db) void deleteDoc(doc(db, "sets", id));
        else persist("ll-demo-sets", next);
      },
      addTerm: (setId, t) => {
        if (!user) return;
        const id =
          isFirebaseConfigured && db
            ? doc(collection(db, "terms")).id
            : crypto.randomUUID();
        const item: Term = { ...t, id, userId: user.uid };
        const nextTerms = [...ownTerms, item];
        const nextSets = sets.map((s) =>
          s.id === setId ? { ...s, termIds: [...s.termIds, id] } : s,
        );
        setOwnTerms(nextTerms);
        setSets(nextSets);
        if (isFirebaseConfigured && db) {
          void setDoc(doc(db, "terms", id), item);
          void updateDoc(doc(db, "sets", setId), {
            termIds: nextSets.find((s) => s.id === setId)?.termIds || [],
          });
        } else {
          persist("ll-demo-terms", nextTerms);
          persist("ll-demo-sets", nextSets);
        }
      },
      addLibrary: (setId, id) => {
        const next = sets.map((s) =>
          s.id === setId && !s.termIds.includes(id)
            ? { ...s, termIds: [...s.termIds, id] }
            : s,
        );
        setSets(next);
        if (isFirebaseConfigured && db)
          void updateDoc(doc(db, "sets", setId), {
            termIds: next.find((s) => s.id === setId)?.termIds || [],
          });
        else persist("ll-demo-sets", next);
      },
      saveSession: (s) => {
        if (!user) return;
        const id =
          isFirebaseConfigured && db
            ? doc(collection(db, "sessions")).id
            : crypto.randomUUID();
        const item: Session = {
          ...s,
          id,
          userId: user.uid,
          createdAt: new Date().toISOString(),
        };
        const next = [item, ...sessions];
        setSessions(next);
        if (isFirebaseConfigured && db)
          void setDoc(doc(db, "sessions", id), item);
        else persist("ll-demo-sessions", next);
      },
    }),
    [library, libraryTexts, ownTerms, sets, sessions, loading, user],
  );
  return <C.Provider value={value}>{children}</C.Provider>;
}
export const useStore = () => {
  const value = useContext(C);
  if (!value) throw Error("Store missing");
  return value;
};
