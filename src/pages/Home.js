import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ItemCard from "../components/ItemCard";
import ReviewsList from "../components/ReviewsList";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api("/items/stats").then(setStats).catch((err) => setError(err.message));
    api("/items?status=open&limit=6").then((d) => setRecent(d.items)).catch(() => {});
  }, []);

  const report = (type) => navigate(user ? `/items/new?type=${type}` : "/login", { state: { from: `/items/new?type=${type}` } });

  return (
    <div className="page">
      <section className="hero">
        <h1>Lost something on campus?</h1>
        <p>Post lost or found items, find matches, and get your belongings back after staff verify the claim.</p>
        <form className="hero-search" onSubmit={(e) => { e.preventDefault(); navigate(`/items?q=${encodeURIComponent(q)}`); }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search: phone, keys, ID card…" aria-label="Search" />
          <button className="btn" type="submit">Search</button>
        </form>
        <div className="row center-row">
          <button className="btn accent" onClick={() => report("lost")}>I lost something</button>
          <button className="btn light" onClick={() => report("found")}>I found something</button>
        </div>
      </section>

      {error && <p className="alert">{error}</p>}
      {stats && (
        <section className="stats">
          <div><strong>{stats.lost}</strong><span>Lost items open</span></div>
          <div><strong>{stats.found}</strong><span>Found items waiting</span></div>
          <div><strong>{stats.returned}</strong><span>Returned to owners</span></div>
        </section>
      )}

      <section className="section">
        <h3>How it works</h3>
        <ol className="steps">
          <li><b>Report</b> the item you lost (or found) with a photo.</li>
          <li><b>Match</b>: check the suggested matches and add likely ones to your claim list.</li>
          <li><b>Claim</b>: send your claims with proof of ownership.</li>
          <li><b>Verify</b>: staff check the claim and hand the item back.</li>
        </ol>
      </section>

      <section className="section">
        <div className="section-head">
          <h3>Latest posts</h3>
          <Link to="/items">See all →</Link>
        </div>
        {recent.length === 0 ? (
          <p className="muted">No open posts yet.</p>
        ) : (
          <div className="grid">{recent.map((item) => <ItemCard key={item._id} item={item} />)}</div>
        )}
      </section>

      <section className="section">
        <h3>Recovery stories</h3>
        <ReviewsList limit={4} showItem />
      </section>
    </div>
  );
}
