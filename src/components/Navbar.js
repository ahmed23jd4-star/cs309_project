import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, isStaff, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="nav">
      <Link to="/" className="brand">🎒 Campus Lost &amp; Found</Link>
      <nav>
        {user?.role === "admin" ? (
          <NavLink to="/admin">Sign-up code</NavLink>
        ) : (
          <>
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/items">Browse</NavLink>
            {user && <NavLink to="/items/new">Report item</NavLink>}
            {user && <NavLink to="/cart">Claim list{count > 0 && <span className="pill">{count}</span>}</NavLink>}
            {user && <NavLink to="/claims">My claims</NavLink>}
            {isStaff && <NavLink to="/staff">Staff</NavLink>}
          </>
        )}
        {user ? (
          <>
            <NavLink to="/profile">Profile</NavLink>
            <button className="link-btn" onClick={onLogout}>Log out</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
