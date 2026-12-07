import React, { useCallback, useEffect, useState } from "react";
import { api } from "../api";

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

// Admin only: the current sign-up code with a countdown.
export default function SignupCodes() {
  const [current, setCurrent] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [error, setError] = useState("");

  // The server sends seconds left, so a wrong clock on this computer does not matter.
  const show = ({ code, secondsLeft }) => {
    setNow(Date.now());
    setCurrent({ code, deadline: Date.now() + secondsLeft * 1000 });
    setError("");
  };

  const load = useCallback(() => {
    api("/admin/code").then(show).catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    load();
    const tick = setInterval(() => setNow(Date.now()), 1000);
    const refresh = setInterval(load, 30000); // picks up a code renewed from somewhere else
    return () => {
      clearInterval(tick);
      clearInterval(refresh);
    };
  }, [load]);

  const expired = Boolean(current && current.deadline <= now);
  useEffect(() => {
    if (expired) load();
  }, [expired, load]);

  const renew = async () => {
    if (!window.confirm("Replace the code now? The old one stops working.")) return;
    try {
      show(await api("/admin/code", { method: "POST" }));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section>
      <h4>Sign-up code</h4>
      <p className="muted small">Give this code to a new staff member or moderator. It changes every 15 minutes.</p>
      {error && <p className="alert">{error}</p>}
      {current && (
        <div className="stats">
          <div>
            <strong>{current.code}</strong>
            <span>{clock(Math.max(0, Math.round((current.deadline - now) / 1000)))} left</span>
            <button type="button" className="btn secondary" style={{ display: "block", margin: "8px auto 0" }} onClick={renew}>
              New code
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
