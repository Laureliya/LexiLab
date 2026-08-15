import { Save } from "lucide-react";
import { FormEvent } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
export default function Profile() {
  const { user, update } = useAuth();
  const toast = useToast();
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    void update({ name: String(f.get("name")), level: String(f.get("level")), preferredMeaningMode: String(f.get("preferredMeaningMode")), preferredAccent: String(f.get("preferredAccent")) });
    toast("Changes saved");
  }
  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">MAKE LEXILAB YOURS</span>
          <h1>Profile & settings</h1>
          <p>Set up your learning preferences.</p>
        </div>
      </div>
      <form className="settings-card" onSubmit={submit}>
        <div className="settings-avatar">{user?.name[0]}</div>
        <div>
          <h2>Personal details</h2>
          <p>This is how you appear in your learning space.</p>
          <label>
            Name
            <input name="name" defaultValue={user?.name} />
          </label>
          <label>
            Email
            <input value={user?.email} disabled />
          </label>
          <label>
            Current English level
            <select name="level" defaultValue={user?.level}>
              <option value="">Choose your level</option>
              {["A1", "A2", "B1", "B2", "C1", "C2"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        </div>
        <hr />
        <div>
          <h2>Learning preferences</h2>
          <label>
            Show meanings as
            <select name="preferredMeaningMode" defaultValue={user?.preferredMeaningMode || "both"}>
              <option value="both">Translation + definition</option>
              <option value="translation">Translation only</option>
              <option value="definition">English definition only</option>
            </select>
          </label>
          <label>
            Pronunciation accent
            <select name="preferredAccent" defaultValue={user?.preferredAccent || "british"}>
              <option value="british">British English</option>
              <option value="american">American English</option>
            </select>
          </label>
        </div>
        <button className="btn">
          <Save />
          Save changes
        </button>
      </form>
    </>
  );
}
