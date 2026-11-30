import React, { useEffect, useState } from "react";
import ItemCard from "./ItemCard";
import AddToCartButton from "./AddToCartButton";
import { api } from "../api";

export default function MatchesList({ item, viewerIsOwner }) {
  const [matches, setMatches] = useState(null);

  useEffect(() => {
    api(`/items/${item._id}/matches`).then((d) => setMatches(d.matches)).catch(() => setMatches([]));
  }, [item._id]);

  if (!matches) return null;

  const title = item.type === "lost" ? "Possible matches among found items" : "People who may have lost this";

  return (
    <section className="section">
      <h3>{title}</h3>
      {matches.length === 0 ? (
        <p className="muted">No matches yet. We will show them here as soon as someone posts a similar item.</p>
      ) : (
        <div className="grid">
          {matches.map(({ item: m, score, reasons }) => (
            <ItemCard key={m._id} item={m}>
              <p className="match-score" title={reasons.join(" · ")}>Match score {score} · {reasons.slice(1).join(" · ") || "Same category"}</p>
              {viewerIsOwner && m.type === "found" && <AddToCartButton item={m} small />}
            </ItemCard>
          ))}
        </div>
      )}
    </section>
  );
}
