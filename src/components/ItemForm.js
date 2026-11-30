import React, { useState } from "react";
import Field from "./Field";
import ImageUpload from "./ImageUpload";
import { CATEGORIES, toInputDate } from "../utils/constants";
import { validateItem } from "../utils/itemValidators";

const empty = { type: "lost", title: "", category: "", description: "", location: "", date: "", image: null };

// Shared form for Create Item and Update Item.
export default function ItemForm({ initial, submitLabel, onSubmit }) {
  const [form, setForm] = useState(() => ({ ...empty, ...initial, date: toInputDate(initial?.date) }));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const found = validateItem(form);
    setErrors(found);
    setServerError("");
    if (Object.keys(found).length > 0) return;
    setBusy(true);
    try {
      await onSubmit(form);
    } catch (err) {
      setServerError(err.message);
      setErrors(err.errors);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      {serverError && <p className="alert">{serverError}</p>}
      <Field label="I want to report an item I…" name="type" error={errors.type}>
        <div className="toggle">
          {["lost", "found"].map((t) => (
            <label key={t} className={form.type === t ? "on" : ""}>
              <input type="radio" name="type" value={t} checked={form.type === t} onChange={onChange} />
              {t === "lost" ? "Lost" : "Found"}
            </label>
          ))}
        </div>
      </Field>
      <Field label="Title" name="title" value={form.title} onChange={onChange} error={errors.title} placeholder="e.g. Black Samsung phone" />
      <Field label="Category" name="category" error={errors.category}>
        <select id="category" name="category" value={form.category} onChange={onChange}>
          <option value="">Select category</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </Field>
      <Field label={`Description (${form.description.length}/1000)`} name="description" error={errors.description}>
        <textarea id="description" name="description" rows="4" value={form.description} onChange={onChange}
          placeholder="Colour, brand, marks or anything that helps identify it" />
      </Field>
      <div className="two-cols">
        <Field label="Location" name="location" value={form.location} onChange={onChange} error={errors.location} placeholder="e.g. Library, 2nd floor" />
        <Field label={form.type === "lost" ? "Date lost" : "Date found"} name="date" type="date" value={form.date}
          max={toInputDate(new Date())} onChange={onChange} error={errors.date} />
      </div>
      <Field label="Photo (optional)" name="image">
        <ImageUpload value={form.image} onChange={(id) => setForm((f) => ({ ...f, image: id }))} />
      </Field>
      <button className="btn" type="submit" disabled={busy}>{busy ? "Saving…" : submitLabel}</button>
    </form>
  );
}
