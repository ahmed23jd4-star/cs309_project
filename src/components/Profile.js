import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Field from "./Field";
import ItemCard from "./ItemCard";
import { validateProfile } from "../utils/validators";
import { useAuth } from "../context/AuthContext";
import { api } from "../api";

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({ name: user.name, phone: user.phone, bio: user.bio || "" });
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [myItems, setMyItems] = useState([]);

  useEffect(() => {
    api("/items?mine=true&limit=50").then((d) => setMyItems(d.items)).catch(() => setMyItems([]));
  }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSave = async (e) => {
    e.preventDefault();
    const found = validateProfile(form);
    setErrors(found);
    setServerError("");
    if (Object.keys(found).length > 0) return;
    setBusy(true);
    try {
      await updateProfile(form);
      setEditing(false);
      setSaved(true);
    } catch (err) {
      setServerError(err.message);
      setErrors(err.errors);
    } finally {
      setBusy(false);
    }
  };

  const onCancel = () => {
    setForm({ name: user.name, phone: user.phone, bio: user.bio || "" });
    setErrors({});
    setServerError("");
    setEditing(false);
  };

  const initials = user.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="page">
      <div className="card wide">
        <div className="profile-head">
          <div className="avatar">{initials}</div>
          <div>
            <h2>{user.name}</h2>
            <span className="badge">{user.role}</span>
          </div>
        </div>

        {saved && !editing && <p className="success">Profile updated successfully.</p>}
        {serverError && <p className="alert">{serverError}</p>}

        {!editing ? (
          <>
            <dl className="details">
              <dt>Email</dt><dd>{user.email}</dd>
              <dt>Phone</dt><dd>{user.phone}</dd>
              <dt>Bio</dt><dd>{user.bio || "—"}</dd>
            </dl>
            <button className="btn" onClick={() => { setSaved(false); setEditing(true); }}>
              Edit profile
            </button>
          </>
        ) : (
          <form onSubmit={onSave} noValidate>
            <Field label="Full name" name="name" value={form.name} onChange={onChange} error={errors.name} />
            <Field label="Email (cannot be changed)" name="email" value={user.email} disabled />
            <Field label="Phone" name="phone" value={form.phone} onChange={onChange} error={errors.phone} />
            <Field label={`Bio (${form.bio.length}/160)`} name="bio" error={errors.bio}>
              <textarea id="bio" name="bio" rows="3" value={form.bio} onChange={onChange} />
            </Field>
            <div className="row">
              <button className="btn" type="submit" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
              <button className="btn secondary" type="button" onClick={onCancel}>Cancel</button>
            </div>
          </form>
        )}
      </div>

      <section className="section">
        <div className="section-head">
          <h3>My posts ({myItems.length})</h3>
          <Link className="btn small" to="/items/new">Report an item</Link>
        </div>
        {myItems.length === 0 ? (
          <p className="muted">You have not posted anything yet.</p>
        ) : (
          <div className="grid">{myItems.map((item) => <ItemCard key={item._id} item={item} />)}</div>
        )}
      </section>
    </div>
  );
}
