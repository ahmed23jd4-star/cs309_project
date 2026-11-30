import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);

  const refresh = useCallback(async () => {
    if (!user) return setItems([]);
    try {
      const data = await api("/cart");
      setItems(data.items);
    } catch {
      setItems([]);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = useCallback(async (itemId) => {
    const data = await api("/cart", { method: "POST", body: { itemId } });
    setItems(data.items);
  }, []);

  const remove = useCallback(async (itemId) => {
    const data = await api(`/cart/${itemId}`, { method: "DELETE" });
    setItems(data.items);
  }, []);

  const clear = useCallback(async () => {
    const data = await api("/cart", { method: "DELETE" });
    setItems(data.items);
  }, []);

  const has = (itemId) => items.some((i) => i._id === itemId);

  return (
    <CartContext.Provider value={{ items, count: items.length, add, remove, clear, has, refresh }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
