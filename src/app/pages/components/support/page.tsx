// app/support/page.tsx (updated version with settings)
"use client";

import {
  ChevronLeft,
  LifeBuoy,
  MessageCircle,
  Phone,
  Mail,
  FileText,
  ToggleLeft,
} from "lucide-react";
import React from "react";
import { useRouter } from "next/navigation";
import { useSettings } from "../settingsContext/page";
import "../app/styles/support/page.css";

export default function SupportPage() {
  const router = useRouter();
  const { settings, updateHelpSupport } = useSettings();

  const handleBack = () => {
    router.back();
  };

  const toggleHelpSupport = () => {
    updateHelpSupport(!settings.helpSupport.enabled);
  };

  const supportOptions = [
    {
      icon: MessageCircle,
      title: "Chat Support",
      description: "Get instant help from our support team",
      action: "Start Chat",
    },
    {
      icon: Phone,
      title: "Phone Support",
      description: "Call us for immediate assistance",
      action: "Call Now",
    },
    {
      icon: Mail,
      title: "Email Support",
      description: "Send us an email with your questions",
      action: "Send Email",
    },
    {
      icon: FileText,
      title: "Knowledge Base",
      description: "Browse our helpful articles and guides",
      action: "Browse Articles",
    },
  ];

  const faqs = [
    {
      question: "How do I create a new task?",
      answer:
        "Go to the Tasks tab and click the '+' button to create a new task.",
    },
    {
      question: "Can I assign tasks to multiple people?",
      answer:
        "Yes, you can assign tasks to multiple team members in the task settings.",
    },
    {
      question: "How do I change my notification settings?",
      answer:
        "Go to Profile → Notifications to customize your notification preferences.",
    },
  ];

  return (
    <div className="support-container">
      <header className="support-header">
        <button className="back-btn" onClick={handleBack}>
          <ChevronLeft size={24} />
        </button>
        <h1>Help & Support</h1>
      </header>

      <div className="support-content">
        <div className="support-hero">
          <LifeBuoy className="hero-icon" size={40} />
          <h2>How can we help you?</h2>
          <p>We're here to assist you with any questions or issues</p>
        </div>

        {/* Help & Support Toggle Setting */}
        <div className="support-setting">
          <div className="setting-info">
            <ToggleLeft size={20} />
            <div>
              <h3>Enable Help & Support</h3>
              <p>Turn on/off help and support features</p>
            </div>
          </div>
          <div
            className={`toggle ${settings.helpSupport.enabled ? "active" : ""}`}
            onClick={toggleHelpSupport}
          >
            <div className="toggle-knob"></div>
          </div>
        </div>

        <div className="support-options">
          {supportOptions.map((option, index) => (
            <div key={index} className="support-card">
              <div className="support-icon">
                <option.icon size={24} />
              </div>
              <div className="support-info">
                <h3>{option.title}</h3>
                <p>{option.description}</p>
              </div>
              <button className="support-action">{option.action}</button>
            </div>
          ))}
        </div>

        <div className="faq-section">
          <h3>Frequently Asked Questions</h3>
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <div key={index} className="faq-item">
                <h4>{faq.question}</h4>
                <p>{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="contact-info">
          <h3>Contact Information</h3>
          <div className="contact-details">
            <div className="contact-item">
              <span>Email</span>
              <span>support@taskapp.com</span>
            </div>
            <div className="contact-item">
              <span>Phone</span>
              <span>+1 (555) 123-4567</span>
            </div>
            <div className="contact-item">
              <span>Hours</span>
              <span>24/7 Support Available</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
