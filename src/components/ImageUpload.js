import React, { useEffect, useState } from "react";
import { api, imageUrl } from "../api";

const MAX_MB = 2;

// Deletes a photo nobody uses. The server refuses if a post uses it, so errors are ignored.
const discard = (image) => image && api(`/images/${String(image).split("/").pop()}`, { method: "DELETE" }).catch(() => {});
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];


export default function ImageUpload({ value, onChange }) {
  const [preview, setPreview] = useState(value ? imageUrl(value) : null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);


  useEffect(() => () => preview?.startsWith("blob:") && URL.revokeObjectURL(preview), [preview]);

  const onFile = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    if (!TYPES.includes(file.type)) return setError("Choose a JPG, PNG, WEBP or GIF image.");
    if (file.size > MAX_MB * 1024 * 1024) return setError(`Image must be ${MAX_MB} MB or smaller.`);

    setPreview(URL.createObjectURL(file));
    setBusy(true);
    try {
      const form = new FormData();
      form.append("image", file);
      const { path } = await api("/images", { method: "POST", form });
      onChange(path);
      discard(value); // the photo that was selected before this one
    } catch (err) {
      setError(err.message);
      setPreview(value ? imageUrl(value) : null);
    } finally {
      setBusy(false);
    }
  };

  const remove = () => {
    setPreview(null);
    onChange(null);
    discard(value);
  };

  return (
    <div className="upload">
      {preview ? (
        <div className="upload-preview">
          <img src={preview} alt="Selected item" />
          {busy && <span className="uploading">Uploading…</span>}
        </div>
      ) : (
        <div className="upload-empty">No photo selected</div>
      )}
      <div className="row">
        <label className="btn secondary file-btn">
          {preview ? "Change photo" : "Choose photo"}
          <input type="file" accept={TYPES.join(",")} onChange={onFile} disabled={busy} hidden />
        </label>
        {preview && !busy && <button type="button" className="btn secondary" onClick={remove}>Remove</button>}
      </div>
      <small className="muted">JPG, PNG, WEBP or GIF, up to {MAX_MB} MB.</small>
      {error && <small className="error">{error}</small>}
    </div>
  );
}
