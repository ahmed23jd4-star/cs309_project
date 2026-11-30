import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import ItemForm from "../components/ItemForm";
import { api } from "../api";

export default function CreateItem() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const type = params.get("type") === "found" ? "found" : "lost";

  const create = async (form) => {
    const { item } = await api("/items", { method: "POST", body: form });
    navigate(`/items/${item._id}`, { state: { created: true } });
  };

  return (
    <div className="card wide">
      <h2>Report an item</h2>
      <p className="muted">Lost something, or found something that is not yours? Post it here.</p>
      <ItemForm key={type} initial={{ type }} submitLabel="Publish post" onSubmit={create} />
    </div>
  );
}
