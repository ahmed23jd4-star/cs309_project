import React, { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import DeleteItemButton from "../components/DeleteItemButton";
import AddToCartButton from "../components/AddToCartButton";
import MatchesList from "../components/MatchesList";
import ReviewsList from "../components/ReviewsList";
import { api, imageUrl } from "../api";
import { useAuth } from "../context/AuthContext";
import { CATEGORY_ICONS, formatDate } from "../utils/constants";

export default function ItemDetails() {
  const { id } = useParams();
  const location = useLocation();
  const { user, isModerator } = useAuth();
  const [item, setItem] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setItem(null);
    setError("");
    api(`/items/${id}`).then((d) => setItem(d.item)).catch((err) => setError(err.message));
  }, [id]);

  if (error) return <div className="card"><p className="alert">{error}</p><Link to="/items">← Back to list</Link></div>;
  if (!item) return <p className="muted center">Loading…</p>;

  const isOwner = user && item.owner?._id === user._id;
  const canManage = (isOwner || isModerator) && item.status === "open";

  return (
    <div className="page">
      <p><Link to="/items">← Back to list</Link></p>
      {location.state?.created && <p className="success">Your post is live. Check the suggested matches below.</p>}

      <div className="details-layout">
        <div className="details-photo">
          {item.image ? (
            <img src={imageUrl(item.image)} alt={item.title} />
          ) : (
            <span className="placeholder big">{CATEGORY_ICONS[item.category] || "📦"}</span>
          )}
        </div>
        <div className="card wide flat">
          <div className="row wrap">
            <span className={`tag static ${item.type}`}>{item.type}</span>
            <span className={`tag static ${item.status}`}>{item.status}</span>
            <span className="badge">{item.category}</span>
          </div>
          <h2>{item.title}</h2>
          <p className="description">{item.description}</p>
          <dl className="details">
            <dt>Location</dt><dd>{item.location}</dd>
            <dt>{item.type === "lost" ? "Lost on" : "Found on"}</dt><dd>{formatDate(item.date)}</dd>
            <dt>Posted by</dt><dd>{item.owner?.name || "—"}{item.owner?.role && item.owner.role !== "student" ? ` (${item.owner.role})` : ""}</dd>
            <dt>Posted</dt><dd>{formatDate(item.createdAt)}</dd>
          </dl>

          <div className="row wrap">
            {item.type === "found" && item.status === "open" && !isOwner && <AddToCartButton item={item} />}
            {canManage && <Link className="btn secondary" to={`/items/${item._id}/edit`}>Edit</Link>}
            {(isOwner || isModerator) && <DeleteItemButton item={item} />}
          </div>
          {item.type === "found" && item.status === "open" && !isOwner && (
            <p className="muted small">Think this is yours? Add it to your claim list, then send a claim with proof of ownership.</p>
          )}
        </div>
      </div>

      {item.status === "open" && <MatchesList item={item} viewerIsOwner={Boolean(isOwner)} />}

      <section className="section">
        <h3>Recovery reviews</h3>
        <ReviewsList itemId={item._id} />
      </section>
    </div>
  );
}
