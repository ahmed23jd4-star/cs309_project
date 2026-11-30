import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, imageUrl } from "../api";
import { CATEGORY_ICONS, formatDate } from "../utils/constants";

const TABS = ["pending", "approved", "rejected"];

function ClaimCard({ claim, onDecided }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { item, claimant, lostItem } = claim;

  const decide = async (decision) => {
    if (decision === "rejected" && !note.trim() && !window.confirm("Reject without a note for the student?")) return;
    setBusy(true);
    setError("");
    try {
      await api(`/staff/claims/${claim._id}`, { method: "PATCH", body: { decision, note } });
      onDecided();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="claim staff">
      <div className="staff-grid">
        <div>
          <h4>Found item</h4>
          {item ? (
            <>
              <div className="cart-thumb big">
                {item.image ? <img src={imageUrl(item.image)} alt="" /> : <span>{CATEGORY_ICONS[item.category] || "📦"}</span>}
              </div>
              <Link to={`/items/${item._id}`}><strong>{item.title}</strong></Link>
              <p className="muted small">📍 {item.location} · {formatDate(item.date)}</p>
              <p className="muted small">Posted by {item.owner?.name}</p>
            </>
          ) : (
            <p className="muted">Item removed</p>
          )}
        </div>
        <div>
          <h4>Claimant</h4>
          <p><strong>{claimant?.name}</strong></p>
          <p className="muted small">{claimant?.email}<br />{claimant?.phone}</p>
          <h4>Proof given</h4>
          <p className="quote">{claim.message}</p>
          {lostItem && (
            <>
              <h4>Their lost post</h4>
              <Link to={`/items/${lostItem._id}`}>{lostItem.title}</Link>
              <p className="muted small">📍 {lostItem.location} · lost {formatDate(lostItem.date)}</p>
            </>
          )}
          <p className="muted small">Claim sent {formatDate(claim.createdAt)}</p>
        </div>
      </div>

      {claim.status === "pending" ? (
        <div className="decide">
          <textarea rows="2" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note for the student (e.g. bring your ID to office 12)" aria-label="Staff note" />
          {error && <small className="error">{error}</small>}
          <div className="row">
            <button className="btn" onClick={() => decide("approved")} disabled={busy}>✓ Verify &amp; mark returned</button>
            <button className="btn danger" onClick={() => decide("rejected")} disabled={busy}>✗ Reject</button>
          </div>
        </div>
      ) : (
        <p className="note">
          <span className={`status ${claim.status}`}>{claim.status}</span> by {claim.reviewedBy?.name || "staff"} on {formatDate(claim.decidedAt)}
          {claim.staffNote && <> — {claim.staffNote}</>}
        </p>
      )}
    </div>
  );
}

export default function StaffDashboard() {
  const [tab, setTab] = useState("pending");
  const [claims, setClaims] = useState(null);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    api(`/staff/claims?status=${tab}`).then((d) => setClaims(d.claims)).catch((err) => setError(err.message));
    api("/staff/stats").then(setStats).catch(() => {});
  }, [tab]);

  useEffect(() => {
    setClaims(null);
    load();
  }, [load]);

  return (
    <div className="page">
      <h2>Staff dashboard: ownership claims</h2>
      <p className="muted">Check each claim against the found item, then verify the return or reject it.</p>
      {stats && (
        <section className="stats">
          <div><strong>{stats.pending}</strong><span>Waiting for review</span></div>
          <div><strong>{stats.approved}</strong><span>Verified returns</span></div>
          <div><strong>{stats.rejected}</strong><span>Rejected</span></div>
        </section>
      )}
      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className={t === tab ? "on" : ""} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>
      {error && <p className="alert">{error}</p>}
      {!claims ? (
        <p className="muted center">Loading…</p>
      ) : claims.length === 0 ? (
        <p className="muted">No {tab} claims.</p>
      ) : (
        <div className="claims">{claims.map((c) => <ClaimCard key={c._id} claim={c} onDecided={load} />)}</div>
      )}
    </div>
  );
}
