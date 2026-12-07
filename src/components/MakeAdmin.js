import React, { useState } from "react";
import { api } from "../api";

// Admin only: turn an existing account into another admin.
export default function MakeAdmin() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    if (!email.trim()) return setError("Enter the email of the account.");
    if (!window.confirm(`Make ${email.trim()} an admin? That account will only manage sign-up codes and admins.`)) return;
    setBusy(true);
    try {
      const data = await api("/admin/admins", { method: "POST", body: { email } });
      setMessage(data.message);
      setEmail("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card">
      <h4>Add an admin</h4>
      <p className="muted small">The person must register on the website first.</p>
      {message && <p className="note">{message}</p>}
      {error && <p className="alert">{error}</p>}
      <form onSubmit={onSubmit} noValidate>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Account email" aria-label="Account email" />
        <button className="btn" type="submit" disabled={busy}>Make admin</button>
      </form>
    </section>
  );
}
