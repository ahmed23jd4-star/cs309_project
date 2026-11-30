import React from "react";
import { Link } from "react-router-dom";
import { imageUrl } from "../api";
import { CATEGORY_ICONS, formatDate } from "../utils/constants";

export default function ItemCard({ item, children }) {
  return (
    <div className="item-card">
      <Link to={`/items/${item._id}`} className="item-thumb">
        {item.image ? (
          <img src={imageUrl(item.image)} alt={item.title} loading="lazy" />
        ) : (
          <span className="placeholder">{CATEGORY_ICONS[item.category] || "📦"}</span>
        )}
        <span className={`tag ${item.type}`}>{item.type}</span>
        {item.status === "returned" && <span className="tag returned">returned</span>}
      </Link>
      <div className="item-body">
        <Link to={`/items/${item._id}`} className="item-title">{item.title}</Link>
        <p className="muted small">📍 {item.location} · {formatDate(item.date)}</p>
        <p className="muted small">{item.category}</p>
        {children}
      </div>
    </div>
  );
}
