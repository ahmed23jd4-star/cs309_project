import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ItemForm from "../components/ItemForm";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

export default function EditItem() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isModerator } = useAuth();
  const [item, setItem] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/items/${id}`).then((d) => setItem(d.item)).catch((err) => setError(err.message));
  }, [id]);

  const save = async (form) => {
    await api(`/items/${id}`, { method: "PUT", body: form });
    navigate(`/items/${id}`);
  };

  if (error) return <div className="card"><p className="alert">{error}</p></div>;
  if (!item) return <p className="muted center">Loading…</p>;

  const canEdit = item.owner?._id === user._id || isModerator;
  if (!canEdit) return <div className="card"><p className="alert">Only the person who posted this item (or a moderator) can edit it.</p></div>;
  if (item.status === "returned") return <div className="card"><p className="alert">This item was already returned and can no longer be edited.</p></div>;

  return (
    <div className="card wide">
      <h2>Edit post</h2>
      <p className="muted"><Link to={`/items/${id}`}>← Back to item</Link></p>
      <ItemForm initial={item} submitLabel="Save changes" onSubmit={save} />
    </div>
  );
}
