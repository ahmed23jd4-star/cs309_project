import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

// Asks for confirmation before deleting, then goes back to the list.
export default function DeleteItemButton({ item }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const remove = async () => {
    setBusy(true);
    setError("");
    try {
      await api(`/items/${item._id}`, { method: "DELETE" });
      navigate("/items", { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  if (!confirming) {
    return <button className="btn danger" onClick={() => setConfirming(true)}>Delete</button>;
  }
  return (
    <div className="confirm">
      <p>Delete “{item.title}”? This cannot be undone and any pending claims on it will be closed.</p>
      {error && <p className="error">{error}</p>}
      <div className="row">
        <button className="btn danger" onClick={remove} disabled={busy}>{busy ? "Deleting…" : "Yes, delete"}</button>
        <button className="btn secondary" onClick={() => setConfirming(false)} disabled={busy}>Cancel</button>
      </div>
    </div>
  );
}
