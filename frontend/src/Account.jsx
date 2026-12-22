import { useState, useEffect } from "react";
import axios from "axios";
import {
  Layers,
  Mail,
  LockKeyhole,
  UserRound,
  Eye,
  EyeOff,
  ArrowRight,
  LogOut,
} from "lucide-react";
import "./Account.css";

import { api, auth, session } from "./api";
function failure(error) {
  return (
    error.response?.data?.message ||
    "Unable to connect. Check the API and try again."
  );
}

export default function Account({ children }) {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState(location.hash);
  const [loading, setLoading] = useState(!!sessionStorage.getItem("ledger"));
  const [error, setError] = useState("");
  useEffect(() => {
    function navigate() {
      setPage(location.hash);
      setError("");
    }
    window.addEventListener("hashchange", navigate);
    const ids = [api, auth].map((client) =>
      client.interceptors.response.use(undefined, (err) => {
        if (
          err.response?.status === 401 &&
          err.config.headers.Authorization ===
            client.defaults.headers.common.Authorization &&
          err.config.headers.Authorization
        ) {
          session(null);
          setUser(null);
          setError("Your session expired. Please sign in again.");
        }
        return Promise.reject(err);
      }),
    );
    const token = sessionStorage.getItem("ledger");
    const controller = new AbortController();
    if (token) {
      session(token);
      auth
        .get("/profile", { signal: controller.signal })
        .then(({ data }) => setUser(data))
        .catch((err) => {
          if (!axios.isCancel(err)) setError(failure(err));
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }
    return () => {
      controller.abort();
      window.removeEventListener("hashchange", navigate);
      [api, auth].forEach((client, i) =>
        client.interceptors.response.eject(ids[i]),
      );
    };
  }, []);
  if (loading) return <p className="loading">Opening Ledger…</p>;
  async function submit(path, fields) {
    const { data } = await auth.post(path, fields);
    session(data.token);
    setUser(data.user);
    location.assign("#overview");
  }
  async function logout() {
    try {
      await auth.post("/logout");
    } catch {
      setError(
        "Signed out locally. The server session may remain active until it expires.",
      );
    }
    session(null);
    setUser(null);
    location.assign("#login");
  }
  if (user) return children(user, page, setUser, logout);
  const register = page === "#register";
  return (
    <div className="welcome">
      <div className="scene">
        <div className="brand">
          <span>
            <Layers />
          </span>
          Ledger
        </div>
        <div className="slogan">
          Your money,
          <br />
          in clear view.
        </div>
      </div>
      <div className="access">
        <div>
          <h1>{register ? "Create your profile" : "Welcome back"}</h1>
          <p>
            {register
              ? "Start tracking your income and expenses."
              : "Sign in to your Ledger account."}
          </p>
          <Details
            key={page}
            register={register}
            submit={submit}
            message={error}
          />
          <p>
            {register ? "Already have an account?" : "New to Ledger?"}{" "}
            <a href={register ? "#login" : "#register"}>
              {register ? "Sign in" : "Create a profile"}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

export function Profile({ user, update, logout }) {
  async function save(_, { name }) {
    const { data } = await auth.put("/profile", { name });
    update(data);
  }
  return (
    <section className="profile">
      <h2>Personal details</h2>
      <Details user={user} submit={save} />
      <button onClick={logout}>
        <LogOut />
        Sign out
      </button>
    </section>
  );
}

function Details({ register, user, submit, message }) {
  const [show, reveal] = useState(false);
  const [busy, wait] = useState(false);
  const [feedback, report] = useState(message);
  async function send(event) {
    event.preventDefault();
    wait(true);
    report("");
    try {
      await submit(
        register ? "/register" : "/login",
        Object.fromEntries(new FormData(event.currentTarget)),
      );
      if (user) report("Profile saved.");
    } catch (err) {
      report(failure(err));
    } finally {
      wait(false);
    }
  }
  return (
    <form onSubmit={send}>
      {(register || user) && (
        <label>
          Full name
          <div>
            <UserRound />
            <input
              name="name"
              required
              maxLength={60}
              autoComplete="name"
              defaultValue={user?.name}
              placeholder="Your full name"
            />
          </div>
        </label>
      )}
      <label>
        Email address
        <div>
          <Mail />
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            defaultValue={user?.email}
            readOnly={!!user}
          />
        </div>
      </label>
      {!user && (
        <div>
          <label htmlFor="password">Password</label>
          <div className="secret">
            <LockKeyhole />
            <input
              id="password"
              name="password"
              type={show ? "text" : "password"}
              autoComplete={register ? "new-password" : "current-password"}
              required
              minLength={8}
              maxLength={128}
              placeholder={
                register ? "At least 8 characters" : "Enter your password"
              }
            />
            <button
              type="button"
              aria-label={show ? "Hide password" : "Show password"}
              onClick={() => reveal(!show)}
            >
              {show ? <EyeOff /> : <Eye />}
            </button>
          </div>
        </div>
      )}
      {feedback && <div role="alert">{feedback}</div>}
      <button className="primary" disabled={busy}>
        {busy
          ? "Please wait…"
          : user
            ? "Save changes"
            : register
              ? "Create profile"
              : "Sign in"}
        <ArrowRight />
      </button>
    </form>
  );
}
