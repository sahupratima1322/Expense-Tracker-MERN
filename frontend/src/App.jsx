import { useEffect, useState } from "react";
import axios from "axios";
import {
  Layers,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  Search,
  Pencil,
  Trash2,
  CalendarDays,
} from "lucide-react";
import Editor from "./Editor";
import { categories, money, normalize, summarize } from "./ledger";
import "./App.css";

import Account, { Profile } from "./Account";
import { api } from "./api";
function Breakdown({ groups, expense }) {
  const entries = Object.entries(groups).sort((a, b) => b[1] - a[1]);
  let start = 0;
  const stops = entries.map(([name, value]) => {
    const end = start + (value / expense) * 100;
    const stop = categories[name][1] + " " + start + "% " + end + "%";
    start = end;
    return stop;
  });
  return (
    <aside>
      <h2>Spending by category</h2>
      <div
        className="ring"
        style={{
          background: expense
            ? "conic-gradient(" + stops.join(",") + ")"
            : "#edf1f3",
        }}
      >
        <div>
          <small>Total spent</small>
          <strong>{money(expense)}</strong>
        </div>
      </div>
      {!expense && <p>Add an expense to see your breakdown.</p>}
      {entries.map(([name, value]) => (
        <div className="legend" key={name}>
          <i style={{ background: categories[name][1] }} />
          {name}
          <small>{Math.round((value / expense) * 100)}%</small>
          <b>{money(value)}</b>
        </div>
      ))}
    </aside>
  );
}
function Entry({ item, open }) {
  const [Icon, color] = categories[item.category];
  return (
    <div className="entry">
      <span className="badge" style={{ color, background: color + "17" }}>
        <Icon />
      </span>
      <div className="details">
        <b>{item.description}</b>
        <small>
          {item.category} ·{" "}
          {new Date(item.date + "T12:00").toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </small>
      </div>
      <b className={item.type}>
        {item.type === "income" ? "+" : "−"}
        {money(item.paise)}
      </b>
      <button
        aria-label={"Edit " + item.description}
        onClick={() => open({ item })}
      >
        <Pencil />
      </button>
      <button
        aria-label={"Delete " + item.description}
        onClick={() => open({ item, remove: true })}
      >
        <Trash2 />
      </button>
    </div>
  );
}
export default function App() {
  return (
    <Account>
      {(user, page, update, logout) => (
        <Dashboard user={user} page={page} update={update} logout={logout} />
      )}
    </Account>
  );
}

function Dashboard({ user, page, update, logout }) {
  const profile = page === "#profile";
  const history = page === "#transactions";
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, retry] = useState(0);
  const [query, search] = useState("");
  const [filter, select] = useState("all");
  const [month, period] = useState("");
  const [editor, open] = useState(null);
  const [notice, notify] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    api
      .get("", { signal: controller.signal })
      .then(({ data }) => {
        setRows(data.map(normalize));
        setStatus("ready");
      })
      .catch((err) => {
        if (!axios.isCancel(err)) setStatus("error");
      });
    return () => controller.abort();
  }, [attempt]);
  useEffect(() => {
    const timer = setTimeout(() => notify(""), 3500);
    return () => clearTimeout(timer);
  }, [notice]);
  async function save(values) {
    const id = editor.item._id;
    if (editor.remove) {
      await api.delete("/" + id);
      setRows((prev) => prev.filter((r) => r._id !== id));
      notify("Transaction deleted");
    } else {
      const { data } = id
        ? await api.put("/" + id, values)
        : await api.post("", values);
      setRows((prev) => [
        normalize(data.transaction),
        ...prev.filter((r) => r._id !== id),
      ]);
      search("");
      select("all");
      if (month) period(values.date.slice(0, 7));
      notify(id ? "Changes saved" : "Transaction added");
    }
    open(null);
  }
  const months = [...new Set(rows.map((r) => r.date.slice(0, 7)))]
    .sort()
    .reverse();
  const selected = months.includes(month) ? month : "";
  const current = rows.filter((r) => r.date.startsWith(selected));
  const totals = summarize(current);
  const visible = current
    .filter(
      (r) =>
        (filter === "all" || r.type === filter) &&
        (r.description + " " + r.category)
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <header>
        <div className="row wrap">
          <div className="brand">
            <span>
              <Layers />
            </span>
            Ledger
          </div>
          <nav>
            <a
              href="#overview"
              aria-current={!profile && !history ? "page" : undefined}
            >
              Overview
            </a>
            <a href="#transactions" aria-current={history ? "page" : undefined}>
              Transactions
            </a>
            <a href="#profile" aria-current={profile ? "page" : undefined}>
              Profile
            </a>
          </nav>
          <button
            className="primary"
            disabled={status !== "ready"}
            onClick={() => open({ item: {} })}
          >
            <Plus />
            Add transaction
          </button>
        </div>
      </header>
      <main className="wrap">
        <div className="row heading">
          <h1>
            {profile ? "My profile" : history ? "Transactions" : "Overview"}
          </h1>
          {profile ? (
            <b>{user.name}</b>
          ) : (
            <label className="control">
              <CalendarDays />
              <select
                aria-label="Period"
                value={selected}
                onChange={(e) => period(e.target.value)}
              >
                <option value="">All time</option>
                {months.map((m) => (
                  <option key={m} value={m}>
                    {new Date(m + "-01T12:00").toLocaleDateString("en-GB", {
                      month: "long",
                      year: "numeric",
                    })}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        {profile ? (
          <Profile user={user} update={update} logout={logout} />
        ) : status === "loading" ? (
          <p>Loading transactions…</p>
        ) : status === "error" ? (
          <section role="alert">
            Couldn’t load transactions. Check that the API and MongoDB are
            running.
            <button
              onClick={() => {
                setStatus("loading");
                retry(attempt + 1);
              }}
            >
              Try again
            </button>
          </section>
        ) : (
          <>
            {!history && (
              <div className="cards">
                {[
                  ["Balance", totals.income - totals.expense, Wallet],
                  ["Income", totals.income, ArrowDownLeft],
                  ["Expenses", totals.expense, ArrowUpRight],
                ].map(([label, value, Icon]) => (
                  <article key={label}>
                    <div>
                      <span className="badge">
                        <Icon />
                      </span>
                      {label}
                    </div>
                    <strong>{money(value)}</strong>
                  </article>
                ))}
              </div>
            )}
            <div className={history ? "" : "panels"}>
              <section>
                <div className="row">
                  <h2>
                    {history ? "All entries" : "Recent transactions"}{" "}
                    <span>{history ? visible.length : current.length}</span>
                  </h2>
                </div>
                {!history && <a href="#transactions">View all</a>}
                {history && (
                  <div className="tools">
                    <label className="control">
                      <Search />
                      <input
                        type="search"
                        aria-label="Search transactions"
                        placeholder="Search transactions"
                        value={query}
                        onChange={(e) => search(e.target.value)}
                      />
                    </label>
                    <div className="tabs">
                      {["all", "income", "expense"].map((t) => (
                        <button
                          key={t}
                          aria-pressed={filter === t}
                          onClick={() => select(t)}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {(history
                  ? visible
                  : current
                      .toSorted((a, b) => b.date.localeCompare(a.date))
                      .slice(0, 5)
                ).map((item) => (
                  <Entry key={item._id} item={item} open={open} />
                ))}
                {!(history ? visible : current).length && (
                  <div className="empty">
                    <Wallet />
                    <h2>
                      {rows.length
                        ? "No matching transactions"
                        : "Start your ledger"}
                    </h2>
                    {rows.length ? (
                      <button
                        onClick={() => {
                          search("");
                          select("all");
                        }}
                      >
                        Clear filters
                      </button>
                    ) : (
                      <>
                        <p>
                          Record your first income or expense to see your
                          balance.
                        </p>
                        <button
                          className="primary"
                          onClick={() => open({ item: {} })}
                        >
                          Add your first transaction
                        </button>
                      </>
                    )}
                  </div>
                )}
              </section>
              {!history && <Breakdown {...totals} />}
            </div>
          </>
        )}
      </main>
      {editor && <Editor {...editor} save={save} close={() => open(null)} />}
      {notice && <div role="status">{notice}</div>}
    </>
  );
}
