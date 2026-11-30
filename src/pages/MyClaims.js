import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import ReviewForm from "../components/ReviewForm";
import { api } from "../api";
import { formatDate } from "../utils/constants";

export default function MyClaims() {
  const location = useLocation();
  const [claims, setClaims] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(
    () => api("/claims/mine").then((d) => setClaims(d.claims)).catch((err) => setError(err.message)),
    []
  );
  useEffect(() => {
    load();
  }, [load]);

  const cancel = async (id) => {
    if (!window.confirm("Cancel this claim?")) return;
    try {
      await api(`/claims/${id}`, { method: "DELETE" });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const markReviewed = (id) => setClaims((list) => list.map((c) => (c._id === id ? { ...c, reviewed: true } : c)));

  const sent = location.state?.sent;

  return (
    <div className="page">
      <h2>My claims</h2>
      {sent > 0 && (
        <p className="success">
          {sent} claim(s) sent. Staff will verify them.{location.state.skipped > 0 && ` ${location.state.skipped} item(s) were skipped.`}
        </p>
      )}
      {error && <p className="alert">{error}</p>}
      {!claims ? (
        <p className="muted center">Loading…</p>
      ) : claims.length === 0 ? (
        <p className="muted">You have not sent any claims yet. <Link to="/cart">Open your claim list</Link></p>
      ) : (
        <div className="claims">
          {claims.map((c) => (
            <div className="claim" key={c._id}>
              <div className="claim-head">
                {c.item ? <Link to={`/items/${c.item._id}`}><strong>{c.item.title}</strong></Link> : <strong>Item removed</strong>}
                <span className={`status ${c.status}`}>{c.status}</span>
              </div>
              <p className="muted small">Sent {formatDate(c.createdAt)}{c.lostItem && ` · linked to “${c.lostItem.title}”`}</p>
              <p className="quote">{c.message}</p>
              {c.staffNote && <p className="note"><b>Staff note:</b> {c.staffNote}</p>}
              {c.status === "approved" && <p className="success small">Verified! Collect your item from the lost &amp; found office.</p>}
              {c.status === "pending" && <button className="btn secondary small" onClick={() => cancel(c._id)}>Cancel claim</button>}
              {c.status === "approved" && !c.reviewed && <ReviewForm claimId={c._id} onDone={() => markReviewed(c._id)} />}
              {c.status === "approved" && c.reviewed && <p className="muted small">Thanks for your review!</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
