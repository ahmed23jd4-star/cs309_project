import React from "react";
import SignupCodes from "../components/SignupCodes";
import MakeAdmin from "../components/MakeAdmin";

export default function AdminPage() {
  return (
    <div className="page">
      <h2>Admin</h2>
      <SignupCodes />
      <MakeAdmin />
    </div>
  );
}
