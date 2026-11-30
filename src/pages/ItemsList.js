import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ItemCard from "../components/ItemCard";
import SearchBar from "../components/SearchBar";
import { api, toQuery } from "../api";
import { useAuth } from "../context/AuthContext";

const KEYS = ["q", "type", "category", "status", "location", "from", "to", "mine"];

export default function ItemsList() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const filters = Object.fromEntries(KEYS.map((k) => [k, params.get(k) || ""]));
  const page = Number(params.get("page")) || 1;
  const queryString = params.toString();

  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    api(`/items?${queryString}`)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [queryString]);

  const search = (f) => setParams(new URLSearchParams(toQuery(f)));
  const goTo = (p) => {
    const next = new URLSearchParams(params);
    next.set("page", p);
    setParams(next);
  };

  return (
    <div className="page">
      <h2>Browse lost &amp; found items</h2>
      <SearchBar key={queryString} initial={filters} onSearch={search} showMine={Boolean(user)} />
      {error && <p className="alert">{error}</p>}
      {loading ? (
        <p className="muted center">Loading…</p>
      ) : data.items.length === 0 ? (
        <p className="muted center">No items match your search.</p>
      ) : (
        <>
          <p className="muted">{data.total} item(s) found</p>
          <div className="grid">{data.items.map((item) => <ItemCard key={item._id} item={item} />)}</div>
          {data.pages > 1 && (
            <div className="pager">
              <button className="btn secondary" disabled={page <= 1} onClick={() => goTo(page - 1)}>← Previous</button>
              <span>Page {page} of {data.pages}</span>
              <button className="btn secondary" disabled={page >= data.pages} onClick={() => goTo(page + 1)}>Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
