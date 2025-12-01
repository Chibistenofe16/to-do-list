// app/edit-profile/page.tsx
"use client";

import { ChevronLeft, Camera, User, Mail, Briefcase, Save } from "lucide-react";
import React, { useState, useRef, ChangeEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSettings } from "../settingsContext/page";
import { useToast } from "../toastContext/page";
import { useUserData } from "../../hooks/useUserData";
import "../app/styles/editProfile/page.css";

export default function EditProfilePage() {
  const router = useRouter();
  const { settings, updateUserProfile } = useSettings();
  const { addToast } = useToast();
  const { userData, updateUserData } = useUserData();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize form with actual user data
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    occupation: "",
  });

  const [isSaving, setIsSaving] = useState(false);

  // Load user data when component mounts
  useEffect(() => {
    if (userData) {
      const nameParts = userData.name.split(" ");
      setFormData({
        firstName: nameParts[0] || "",
        lastName: nameParts.slice(1).join(" ") || "",
        email: userData.email || "",
        occupation: settings.userProfile.occupation || "Electrical Engineer",
      });
    } else if (settings.userProfile) {
      setFormData({
        firstName: settings.userProfile.firstName,
        lastName: settings.userProfile.lastName,
        email: settings.userProfile.email,
        occupation: settings.userProfile.occupation,
      });
    }
  }, [userData, settings.userProfile]);

  const handleBack = () => {
    router.back();
  };

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check if file is an image
      if (!file.type.startsWith("image/")) {
        addToast("Please select an image file", "error");
        return;
      }

      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        addToast("Image size should be less than 5MB", "error");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const imageDataUrl = e.target?.result as string;

        // Immediately update the settings with new profile image
        updateUserProfile({
          profileImage: imageDataUrl,
        });

        addToast("Profile picture updated successfully!", "success");
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const getInitials = () => {
    return `${formData.firstName.charAt(0)}${formData.lastName.charAt(
      0
    )}`.toUpperCase();
  };

  const handleSave = async () => {
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      addToast("First name and last name are required", "error");
      return;
    }

    if (!formData.email.trim()) {
      addToast("Email address is required", "error");
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      addToast("Please enter a valid email address", "error");
      return;
    }

    setIsSaving(true);

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Combine first and last name for full name
      const fullName = `${formData.firstName.trim()} ${formData.lastName.trim()}`;

      // Update user data in our custom hook
      if (userData) {
        updateUserData({
          name: fullName,
          email: formData.email.trim(),
        });
      }

      // Update settings profile (INCLUDING profileImage from settings)
      updateUserProfile({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        occupation: formData.occupation.trim(),
        profileImage: settings.userProfile.profileImage, // Keep existing image
      });

      addToast("Profile updated successfully!", "success");
      router.back();
    } catch (error) {
      console.error("Error updating profile:", error);
      addToast("Failed to update profile. Please try again.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    // Reset form to original values
    if (userData) {
      const nameParts = userData.name.split(" ");
      setFormData({
        firstName: nameParts[0] || "",
        lastName: nameParts.slice(1).join(" ") || "",
        email: userData.email || "",
        occupation: settings.userProfile.occupation,
      });
    } else {
      setFormData({
        firstName: settings.userProfile.firstName,
        lastName: settings.userProfile.lastName,
        email: settings.userProfile.email,
        occupation: settings.userProfile.occupation,
      });
    }
    router.back();
  };

  return (
    <div className="edit-profile-container">
      <header className="edit-profile-header">
        <button className="back-btn" onClick={handleBack}>
          <ChevronLeft size={24} />
        </button>
        <h1>Edit Profile</h1>
        <button className="save-btn" onClick={handleSave} disabled={isSaving}>
          {isSaving ? "Saving..." : "Save"}
        </button>
      </header>

      <div className="edit-profile-content">
        {/* Profile Image Section - Use settings.userProfile.profileImage */}
        <div className="profile-image-section">
          <div className="profile-image-container">
            {settings.userProfile.profileImage ? (
              <img
                src={settings.userProfile.profileImage}
                alt="Profile"
                className="profile-image"
              />
            ) : (
              <div className="profile-image-placeholder">{getInitials()}</div>
            )}
            <button className="change-image-btn" onClick={triggerFileInput}>
              <Camera size={20} />
            </button>
          </div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            style={{ display: "none" }}
          />
          <p className="image-help-text">
            Click the camera icon to change your profile picture
          </p>
        </div>

        {/* Form Section */}
        <div className="form-section">
          <div className="form-group">
            <label htmlFor="firstName">
              <User size={18} />
              First Name *
            </label>
            <input
              id="firstName"
              type="text"
              placeholder="Enter your first name"
              value={formData.firstName}
              onChange={(e) => handleInputChange("firstName", e.target.value)}
              disabled={isSaving}
            />
          </div>

          <div className="form-group">
            <label htmlFor="lastName">
              <User size={18} />
              Last Name *
            </label>
            <input
              id="lastName"
              type="text"
              placeholder="Enter your last name"
              value={formData.lastName}
              onChange={(e) => handleInputChange("lastName", e.target.value)}
              disabled={isSaving}
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">
              <Mail size={18} />
              Email Address *
            </label>
            <input
              id="email"
              type="email"
              placeholder="Enter your email address"
              value={formData.email}
              onChange={(e) => handleInputChange("email", e.target.value)}
              disabled={isSaving}
            />
          </div>

          <div className="form-group">
            <label htmlFor="occupation">
              <Briefcase size={18} />
              Occupation
            </label>
            <input
              id="occupation"
              type="text"
              placeholder="Enter your occupation"
              value={formData.occupation}
              onChange={(e) => handleInputChange("occupation", e.target.value)}
              disabled={isSaving}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="action-buttons">
          <button
            className="cancel-btn"
            onClick={handleCancel}
            disabled={isSaving}
          >
            Cancel
          </button>
          <button
            className="save-changes-btn"
            onClick={handleSave}
            disabled={isSaving}
          >
            <Save size={18} />
            {isSaving ? "Saving Changes..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
