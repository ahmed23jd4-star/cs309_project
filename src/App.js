import React from "react";
import { Routes, Route, Link, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Register from "./components/Register";
import Login from "./components/Login";
import Profile from "./components/Profile";
import Home from "./pages/Home";
import ItemsList from "./pages/ItemsList";
import ItemDetails from "./pages/ItemDetails";
import CreateItem from "./pages/CreateItem";
import EditItem from "./pages/EditItem";
import CartPage from "./pages/CartPage";
import MyClaims from "./pages/MyClaims";
import StaffDashboard from "./pages/StaffDashboard";
import AdminPage from "./pages/AdminPage";
import { useAuth } from "./context/AuthContext";

const NotFound = () => (
  <div className="card">
    <h2>Page not found</h2>
    <p className="muted"><Link to="/">Back to home</Link></p>
  </div>
);

export default function App() {
  const { user } = useAuth();
  const adminPage = <ProtectedRoute roles={["admin"]}><AdminPage /></ProtectedRoute>;

  // The admin only has the code page and their profile.
  if (user?.role === "admin") {
    return (
      <>
        <Navbar />
        <main>
          <Routes>
            <Route path="/admin" element={adminPage} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/items" element={<ItemsList />} />
          <Route path="/items/new" element={<ProtectedRoute><CreateItem /></ProtectedRoute>} />
          <Route path="/items/:id" element={<ItemDetails />} />
          <Route path="/items/:id/edit" element={<ProtectedRoute><EditItem /></ProtectedRoute>} />
          <Route path="/cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
          <Route path="/claims" element={<ProtectedRoute><MyClaims /></ProtectedRoute>} />
          <Route path="/staff" element={<ProtectedRoute roles={["staff", "moderator"]}><StaffDashboard /></ProtectedRoute>} />
          <Route path="/admin" element={adminPage} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}
