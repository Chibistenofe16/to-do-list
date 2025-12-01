// components/CoworkerManager.tsx
"use client";

import React, { useState } from "react";
import { Plus, X, Search } from "lucide-react";

interface CoworkerManagerProps {
  coworkers: string[];
  onChange: (coworkers: string[]) => void;
}

export default function CoworkerManager({
  coworkers,
  onChange,
}: CoworkerManagerProps) {
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [searchEmail, setSearchEmail] = useState("");

  // Mock data for demonstration
  const availableUsers = [
    { id: "user4", name: "John Doe", email: "john@example.com", avatar: "JD" },
    {
      id: "user5",
      name: "Jane Smith",
      email: "jane@example.com",
      avatar: "JS",
    },
    {
      id: "user6",
      name: "Mike Johnson",
      email: "mike@example.com",
      avatar: "MJ",
    },
  ];

  const handleInvite = (userId: string) => {
    if (!coworkers.includes(userId)) {
      onChange([...coworkers, userId]);
    }
    setSearchEmail("");
    setShowInviteModal(false);
  };

  const handleRemoveCoworker = (coworkerToRemove: string) => {
    onChange(coworkers.filter((coworker) => coworker !== coworkerToRemove));
  };

  const getAvatarColor = (index: number) => {
    const colors = ["teal", "pink", "gray", "purple", "orange", "blue"];
    return colors[index % colors.length];
  };

  const getInitials = (userId: string) => {
    // In real app, you'd get this from user data
    return userId.replace("user", "U");
  };

  return (
    <div className="coworker-manager">
      <div className="coworker-row">
        <div className="avatars">
          {coworkers.map((coworker, index) => (
            <div
              key={coworker}
              className={`avatar ${getAvatarColor(index)}`}
              title={`User ${coworker}`}
            >
              {getInitials(coworker)}
              <button
                className="remove-avatar"
                onClick={() => handleRemoveCoworker(coworker)}
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
        <button className="invite-btn" onClick={() => setShowInviteModal(true)}>
          Invite more
        </button>
      </div>

      {showInviteModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Invite Coworkers</h3>
              <button
                className="close-btn"
                onClick={() => setShowInviteModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="search-section">
              <div className="search-input">
                <Search size={18} />
                <input
                  type="email"
                  placeholder="Search by email address"
                  value={searchEmail}
                  onChange={(e) => setSearchEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="user-list">
              <h4>Suggested Teammates</h4>
              {availableUsers.map((user) => (
                <div key={user.id} className="user-item">
                  <div className="user-avatar">{user.avatar}</div>
                  <div className="user-info">
                    <div className="user-name">{user.name}</div>
                    <div className="user-email">{user.email}</div>
                  </div>
                  <button
                    className="invite-user-btn"
                    onClick={() => handleInvite(user.id)}
                    disabled={coworkers.includes(user.id)}
                  >
                    {coworkers.includes(user.id) ? "Added" : "Invite"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
