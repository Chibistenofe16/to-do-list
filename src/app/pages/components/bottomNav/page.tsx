// components/BottomNav.tsx
import Link from "next/link";
import React from "react";
import "../app/styles/bottomNav/page.css";
import { Home, PlusCircle, User, Calendar, BarChart3 } from "lucide-react";

interface BottomNavProps {
  current: "home" | "newTask" | "profile" | "calendar" | "progress";
}

export default function BottomNav({ current }: BottomNavProps) {
  return (
    <div className="bottom-nav">
      <div className="nav-content">
        <Link
          href="/pages/dashboard"
          className={`nav-item ${current === "home" ? "active" : ""}`}
        >
          <Home className="icon" />
          <span className="nav-label">Home</span>
        </Link>

        <Link
          href="/pages/components/calendar"
          className={`nav-item ${current === "calendar" ? "active" : ""}`}
        >
          <Calendar className="icon" />
          <span className="nav-label">Calendar</span>
        </Link>

        <Link href="/pages/components/newTask" className="fab-link">
          <div className="fab">
            <PlusCircle className="icon" />
          </div>
        </Link>

        <Link
          href="/pages/components/progress"
          className={`nav-item ${current === "progress" ? "active" : ""}`}
        >
          <BarChart3 className="icon" />
          <span className="nav-label">Progress</span>
        </Link>

        <Link
          href="/pages/profile"
          className={`nav-item ${current === "profile" ? "active" : ""}`}
        >
          <User className="icon" />
          <span className="nav-label">Profile</span>
        </Link>
      </div>
    </div>
  );
}
