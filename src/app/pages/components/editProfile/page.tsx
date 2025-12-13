// app/pages/editProfile/page.tsx
"use client";

import { ChevronLeft, Camera, User, Mail, Briefcase, Save } from "lucide-react";
import React, { useState, useEffect, useRef, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { useUserData } from "../../../../../hooks/useUserData";
import { createClient } from "../../../../../lib/supabase/client";
import "../app/styles/editProfile/page.css";

export default function EditProfilePage() {
  const router = useRouter();
  const { userData, getFirstName } = useUserData();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    occupation: "",
  });

  const [isSaving, setIsSaving] = useState(false);

  // Load real user data from Supabase + NextAuth
  useEffect(() => {
    if (userData) {
      const nameParts = userData.name?.split(" ") || ["", ""];
      setFormData({
        firstName: nameParts[0] || "",
        lastName: nameParts.slice(1).join(" ") || "",
        email: userData.email || "",
        occupation: "", // You can add this to users table later
      });
    }
  }, [userData]);

  const handleChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !userData) return;

    const { data, error } = await supabase.storage
      .from("avatars")
      .upload(`public/${userData.id}.png`, file, { upsert: true });

    if (error) {
      alert("Failed to upload image");
      return;
    }

    const {
      data: { publicUrl },
    } = supabase.storage
      .from("avatars")
      .getPublicUrl(`public/${userData.id}.png`);

    // Update user profile in DB
    await supabase
      .from("users")
      .update({ image: publicUrl })
      .eq("id", userData.id);

    alert("Profile picture updated!");
  };

  const handleSave = async () => {
    if (!userData) return;

    setIsSaving(true);

    const fullName = `${formData.firstName.trim()} ${formData.lastName.trim()}`;

    const { error } = await supabase
      .from("users")
      .update({
        name: fullName,
        email: formData.email.trim(),
        // occupation: formData.occupation, // add column later
      })
      .eq("id", userData.id);

    if (error) {
      alert("Failed to save profile");
    } else {
      alert("Profile updated!");
      router.back();
    }
    setIsSaving(false);
  };

  const getInitials = () => {
    return `${formData.firstName.charAt(0)}${formData.lastName.charAt(
      0
    )}`.toUpperCase();
  };

  return (
    <div className="edit-profile-container">
      <header className="edit-profile-header">
        <button onClick={() => router.back()} className="back-btn">
          <ChevronLeft size={24} />
        </button>
        <h1>Edit Profile</h1>
        <button onClick={handleSave} disabled={isSaving} className="save-btn">
          <Save size={18} /> {isSaving ? "Saving..." : "Save"}
        </button>
      </header>

      <div className="edit-profile-content">
        <div className="profile-image-section">
          <div className="profile-image-container">
            {userData?.image ? (
              <img
                src={userData.image}
                alt="Profile"
                className="profile-image"
              />
            ) : (
              <div className="profile-image-placeholder">{getInitials()}</div>
            )}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="change-image-btn"
            >
              <Camera size={20} />
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            style={{ display: "none" }}
          />
        </div>

        <div className="form-section">
          <div className="form-group">
            <label>First Name</label>
            <input
              value={formData.firstName}
              onChange={(e) => handleChange("firstName", e.target.value)}
              placeholder="First name"
            />
          </div>

          <div className="form-group">
            <label>Last Name</label>
            <input
              value={formData.lastName}
              onChange={(e) => handleChange("lastName", e.target.value)}
              placeholder="Last name"
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              placeholder="Email"
            />
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className="save-changes-btn"
        >
          Save Changes
        </button>
      </div>
    </div>
  );
}
