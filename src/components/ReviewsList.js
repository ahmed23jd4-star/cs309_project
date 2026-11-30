import React, { useEffect, useState } from "react";
import { api, toQuery } from "../api";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../utils/constants";

export const Stars = ({ value }) => (
  <span className="stars" aria-label={`${value} out of 5 stars`}>
    {"★".repeat(value)}<span className="off">{"★".repeat(5 - value)}</span>
  </span>
);


export default function ReviewsList({ itemId, limit = 10, showItem = false }) {
  const [data, setData] = useState(null);
  const { isModerator } = useAuth();

  const removeReview = async (id) => {
    if (!window.confirm("Delete this review? The author will be able to write a new one.")) return;
    try {
      await api(`/reviews/${id}`, { method: "DELETE" });
      setData((d) => ({ ...d, reviews: d.reviews.filter((r) => r._id !== id) }));
    } catch (err) {
      window.alert(err.message);
    }
  };

  useEffect(() => {
    api(`/reviews${toQuery({ item: itemId, limit })}`).then(setData).catch(() => setData({ reviews: [], average: null }));
  }, [itemId, limit]);

  if (!data) return <p className="muted">Loading reviews…</p>;
  if (data.reviews.length === 0) return <p className="muted">No reviews yet.</p>;

  return (
    <div className="reviews">
      {itemId && data.average && (
        <p className="muted">Average rating: <Stars value={Math.round(data.average)} /> {data.average} / 5</p>
      )}
      {data.reviews.map((r) => (
        <div className="review" key={r._id}>
          <div className="review-head">
            <Stars value={r.rating} />
            <strong>{r.author?.name || "User"}</strong>
            <span className="muted small">{formatDate(r.createdAt)}</span>
          </div>
          {showItem && r.item && <p className="muted small">Recovered: {r.item.title}</p>}
          {r.comment && <p>{r.comment}</p>}
          {isModerator && <button className="btn danger small" onClick={() => removeReview(r._id)}>Delete review</button>}
        </div>
      ))}
    </div>
  );
}
