import React, { useState } from "react";
import { CATEGORIES } from "../utils/constants";

export default function SearchBar({ initial, onSearch, showMine }) {
  const [f, setF] = useState(initial);
  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setF({ ...f, [name]: type === "checkbox" ? (checked ? "true" : "") : value });
  };
  const submit = (e) => {
    e.preventDefault();
    onSearch(f);
  };
  const reset = () => {
    const cleared = Object.fromEntries(Object.keys(f).map((k) => [k, ""]));
    setF(cleared);
    onSearch(cleared);
  };

  return (
    <form className="search" onSubmit={submit}>
      <input name="q" value={f.q} onChange={onChange} placeholder="Search by title, description or place…" aria-label="Search" />
      <select name="type" value={f.type} onChange={onChange} aria-label="Type">
        <option value="">Lost &amp; found</option>
        <option value="lost">Lost</option>
        <option value="found">Found</option>
      </select>
      <select name="category" value={f.category} onChange={onChange} aria-label="Category">
        <option value="">All categories</option>
        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
      <select name="status" value={f.status} onChange={onChange} aria-label="Status">
        <option value="">Any status</option>
        <option value="open">Still open</option>
        <option value="returned">Returned</option>
      </select>
      <input name="location" value={f.location} onChange={onChange} placeholder="Location" aria-label="Location" />
      <label className="inline">From <input type="date" name="from" value={f.from} onChange={onChange} /></label>
      <label className="inline">To <input type="date" name="to" value={f.to} onChange={onChange} /></label>
      {showMine && (
        <label className="inline"><input type="checkbox" name="mine" checked={f.mine === "true"} onChange={onChange} /> My posts</label>
      )}
      <div className="row">
        <button className="btn" type="submit">Search</button>
        <button className="btn secondary" type="button" onClick={reset}>Clear</button>
      </div>
    </form>
  );
}
