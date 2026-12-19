import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { categories, day, money } from "./ledger";
export default function Editor({ item, remove, close, save }) {
  const dialog = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [type, setType] = useState(item.type || "expense");
  const title = remove
    ? "Delete transaction"
    : item._id
      ? "Edit transaction"
      : "Add transaction";
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  async function submit(e) {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    if (!remove && !values.description.trim())
      return setError("Enter a description.");
    setBusy(true);
    try {
      await save({ ...values, type, amount: Number(values.amount) });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Request failed. Check your connection and try again.",
      );
      setBusy(false);
    }
  }
  return (
    <dialog
      aria-labelledby="title"
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <form onSubmit={submit}>
        <div className="row">
          <h2 id="title">{title}</h2>
          <button
            type="button"
            aria-label="Close"
            disabled={busy}
            onClick={close}
          >
            <X />
          </button>
        </div>
        {remove ? (
          <p>
            Remove {item.description} ({money(item.paise)})? This cannot be
            undone.
          </p>
        ) : (
          <>
            <div className="tabs">
              {["expense", "income"].map((t) => (
                <button
                  type="button"
                  key={t}
                  aria-pressed={type === t}
                  onClick={() => setType(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            <label>
              Description
              <input
                name="description"
                placeholder="e.g. Weekly groceries"
                required
                maxLength={100}
                defaultValue={item.description}
              />
            </label>
            <label>
              Amount (₹)
              <input
                name="amount"
                type="number"
                placeholder="0.00"
                required
                min=".01"
                max="999999999.99"
                step=".01"
                defaultValue={item.amount}
              />
            </label>
            <label>
              Category
              <select name="category" defaultValue={item.category || "Other"}>
                {Object.keys(categories).map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Date
              <input
                name="date"
                type="date"
                required
                defaultValue={item.date || day(new Date())}
              />
            </label>
          </>
        )}
        {error && <span role="alert">{error}</span>}
        <div className="row">
          <button type="button" disabled={busy} onClick={close}>
            Cancel
          </button>
          <button disabled={busy} className={remove ? "danger" : "primary"}>
            {busy
              ? "Saving…"
              : remove
                ? "Delete"
                : item._id
                  ? "Save changes"
                  : title}
          </button>
        </div>
      </form>
    </dialog>
  );
}
