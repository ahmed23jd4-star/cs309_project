import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";


export default function AddToCartButton({ item, small }) {
  const { user } = useAuth();
  const { has, add, remove } = useCart();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const cls = `btn${small ? " small" : ""}`;

  if (!user) {
    return <Link className={cls} to="/login" state={{ from: location.pathname }}>Log in to claim</Link>;
  }
  if (item.type !== "found" || item.status !== "open" || item.owner?._id === user._id) return null;

  const inCart = has(item._id);
  const toggle = async () => {
    setBusy(true);
    setError("");
    try {
      if (inCart) await remove(item._id);
      else await add(item._id);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <span className="cart-btn">
      <button className={`${cls}${inCart ? " secondary" : " accent"}`} onClick={toggle} disabled={busy}>
        {inCart ? "✓ In claim list (remove)" : "+ Add to claim list"}
      </button>
      {error && <small className="error">{error}</small>}
    </span>
  );
}
