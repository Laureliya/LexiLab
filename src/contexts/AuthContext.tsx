import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { auth, db, isFirebaseConfigured } from "../services/firebase";
export type UserProfile = {
  uid: string;
  name: string;
  displayName: string;
  email: string;
  level: string;
  preferredMeaningMode: string;
  preferredAccent: string;
};
type AuthState = {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  update: (patch: Partial<UserProfile>) => Promise<void>;
};
const C = createContext<AuthState | null>(null);
const demoKey = "ll-demo-user";
const emptyProfile = (uid: string, email: string, name = ""): UserProfile => ({
  uid,
  name,
  displayName: name,
  email,
  level: "",
  preferredMeaningMode: "both",
  preferredAccent: "british",
});
const toProfile = (
  uid: string,
  email: string,
  displayName = "",
  data: Partial<UserProfile> = {},
): UserProfile => {
  const name = data.name || data.displayName || displayName;
  return {
    ...emptyProfile(uid, email, name),
    ...data,
    name,
    displayName: data.displayName || name,
    email,
    uid,
  };
};
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) {
      const raw = localStorage.getItem(demoKey);
      setUser(raw ? (JSON.parse(raw) as UserProfile) : null);
      setLoading(false);
      return;
    }
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setLoading(false);
        return;
      }
      const snap = await getDoc(doc(db!, "users", firebaseUser.uid));
      const profile = snap.exists()
        ? toProfile(
            firebaseUser.uid,
            firebaseUser.email || "",
            firebaseUser.displayName || "",
            snap.data() as Partial<UserProfile>,
          )
        : emptyProfile(
            firebaseUser.uid,
            firebaseUser.email || "",
            firebaseUser.displayName || "",
          );
      setUser(profile);
      setLoading(false);
    });
  }, []);
  async function login(email: string, password: string) {
    if (isFirebaseConfigured && auth) {
      await signInWithEmailAndPassword(auth, email, password);
      return;
    }
    if (!email || password.length < 6)
      throw Error(
        "Enter a valid email and a password of at least 6 characters.",
      );
    const raw = localStorage.getItem(demoKey);
    const profile = raw ? (JSON.parse(raw) as UserProfile) : null;
    if (!profile || profile.email.toLowerCase() !== email.toLowerCase())
      throw Error("Account not found. Create an account first.");
    setUser(profile);
  }
  async function register(name: string, email: string, password: string) {
    if (!name.trim() || !email.includes("@") || password.length < 6)
      throw Error("Check your name, email and password.");
    if (isFirebaseConfigured && auth && db) {
      const credential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );
      await updateProfile(credential.user, { displayName: name.trim() });
      const profile = emptyProfile(credential.user.uid, email, name.trim());
      await setDoc(doc(db, "users", credential.user.uid), {
        uid: profile.uid,
        email: profile.email,
        displayName: profile.displayName,
        name: profile.name,
        level: profile.level,
        preferredMeaningMode: profile.preferredMeaningMode,
        preferredAccent: profile.preferredAccent,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setUser(profile);
      return;
    }
    const profile = emptyProfile(crypto.randomUUID(), email, name.trim());
    localStorage.setItem(demoKey, JSON.stringify(profile));
    setUser(profile);
  }
  async function logout() {
    if (isFirebaseConfigured && auth) await signOut(auth);
    else setUser(null);
  }
  async function update(patch: Partial<UserProfile>) {
    if (!user) return;
    const safe = { ...patch };
    delete safe.uid;
    delete safe.email;
    if (safe.name && !safe.displayName) safe.displayName = safe.name;
    const next = { ...user, ...safe };
    next.name = next.name || next.displayName;
    next.displayName = next.displayName || next.name;
    setUser(next);
    if (isFirebaseConfigured && db)
      await updateDoc(doc(db, "users", user.uid), {
        ...safe,
        updatedAt: serverTimestamp(),
      });
    else localStorage.setItem(demoKey, JSON.stringify(next));
  }
  return (
    <C.Provider value={{ user, loading, login, register, logout, update }}>
      {children}
    </C.Provider>
  );
}
export const useAuth = () => {
  const value = useContext(C);
  if (!value) throw Error("Auth missing");
  return value;
};
