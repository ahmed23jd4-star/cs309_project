import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, imageUrl } from "../api";
import { useCart } from "../context/CartContext";
import { CATEGORY_ICONS, formatDate } from "../utils/constants";

export default function CartPage() {
  const { items, remove, clear, refresh } = useCart();
  const navigate = useNavigate();
  const [selected, setSelected] = useState([]);
  const [message, setMessage] = useState("");
  const [lostItemId, setLostItemId] = useState("");
  const [myLost, setMyLost] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    refresh();
    api("/items?mine=true&type=lost&status=open&limit=50").then((d) => setMyLost(d.items)).catch(() => {});
  }, [refresh]);

  useEffect(() => {
    setSelected(items.map((i) => i._id));
  }, [items]);

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const send = async (e) => {
    e.preventDefault();
    setError("");
    if (selected.length === 0) return setError("Select at least one item.");
    if (message.trim().length < 10) return setError("Describe how you can prove these items are yours (at least 10 characters).");
    setBusy(true);
    try {
      const res = await api("/claims", { method: "POST", body: { itemIds: selected, message, lostItemId: lostItemId || null } });
      await refresh();
      navigate("/claims", { state: { sent: res.claims.length, skipped: res.skipped.length } });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="card">
        <h2>Your claim list is empty</h2>
        <p className="muted">Browse found items, or open your lost post to see matches, then click “Add to claim list”.</p>
        <Link className="btn" to="/items?type=found&status=open">Browse found items</Link>
      </div>
    );
  }

  return (
    <div className="page">
      <h2>Claim list ({items.length})</h2>
      <p className="muted">These are found items you think are yours. Select the ones to claim and tell staff how to verify you.</p>

      <div className="cart-list">
        {items.map((item) => (
          <div className="cart-row" key={item._id}>
            <input type="checkbox" checked={selected.includes(item._id)} onChange={() => toggle(item._id)} aria-label={`Select ${item.title}`} />
            <div className="cart-thumb">
              {item.image ? <img src={imageUrl(item.image)} alt="" /> : <span>{CATEGORY_ICONS[item.category] || "📦"}</span>}
            </div>
            <div className="grow">
              <Link to={`/items/${item._id}`}><strong>{item.title}</strong></Link>
              <p className="muted small">📍 {item.location} · found {formatDate(item.date)} · {item.category}</p>
            </div>
            <button className="btn secondary small" onClick={() => remove(item._id)}>Remove</button>
          </div>
        ))}
      </div>
      <button className="link-btn dark" onClick={clear}>Empty claim list</button>

      <form className="card wide flat" onSubmit={send} noValidate>
        <h3>Send ownership claims ({selected.length} selected)</h3>
        <div className="field">
          <label htmlFor="message">Proof of ownership</label>
          <textarea id="message" rows="4" value={message} onChange={(e) => setMessage(e.target.value)}
            placeholder="e.g. The phone lock screen shows my photo; the backpack has my name inside the front pocket." />
        </div>
        {myLost.length > 0 && (
          <div className="field">
            <label htmlFor="lostItemId">Link to my lost post (optional)</label>
            <select id="lostItemId" value={lostItemId} onChange={(e) => setLostItemId(e.target.value)}>
              <option value="">— None —</option>
              {myLost.map((i) => <option key={i._id} value={i._id}>{i.title}</option>)}
            </select>
          </div>
        )}
        {error && <p className="alert">{error}</p>}
        <button className="btn" type="submit" disabled={busy}>{busy ? "Sending…" : `Send ${selected.length} claim(s)`}</button>
      </form>
    </div>
  );
}
