import React, { useState } from "react";
import { api } from "../api";

export default function ReviewForm({ claimId, onDone }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (rating < 1) return setError("Choose 1 to 5 stars.");
    if (comment.length > 500) return setError("Comment must be 500 characters or fewer.");
    setBusy(true);
    setError("");
    try {
      const { review } = await api("/reviews", { method: "POST", body: { claimId, rating, comment } });
      onDone?.(review);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form className="review-form" onSubmit={submit} noValidate>
      <p><strong>How was your recovery experience?</strong></p>
      <div className="star-picker" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} className={n <= rating ? "on" : ""} onClick={() => setRating(n)}
            aria-label={`${n} star${n > 1 ? "s" : ""}`} aria-checked={n === rating} role="radio">★</button>
        ))}
      </div>
      <textarea rows="2" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Optional comment" aria-label="Comment" />
      {error && <small className="error">{error}</small>}
      <button className="btn small" type="submit" disabled={busy}>{busy ? "Sending…" : "Submit review"}</button>
    </form>
  );
}
