// app/(dashboard)/page.tsx
import React from "react";
import Dashboard from "../components/dashboard/page";
import BottomNav from "../components/bottomNav/page";
import "../app/styles/dashboard/page.css";

export default function DashboardPage() {
  return (
    <>
      <Dashboard />
      <BottomNav current="home" />
    </>
  );
}
