"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import "../app/styles/page.css"; // Adjust path as needed

const slides = [
  {
    img: "/Schedule.svg",
    title: "Manage your Task",
    description:
      "Organize all your to-do’s in lists and projects. Color tag them to set priorities and categories.",
  },
  {
    img: "/TimeManagement.svg",
    title: "Work on Time",
    description:
      "Organize all your to-do’s in lists and projects. Color tag them to set priorities and categories.",
  },
  {
    img: "/TaskList.svg",
    title: "Get reminder on time",
    description:
      "When you encounter a small task that takes less than 5 minutes to complete, just get it done.",
  },
];

export default function OnboardingPage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    timeoutRef.current = setTimeout(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4000);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [currentSlide]);

  const resetTimer = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  };

  const goToSlide = (index: number) => {
    resetTimer();
    setCurrentSlide(index);
  };

  const next = () => {
    resetTimer();
    setCurrentSlide((i) => (i + 1) % slides.length);
  };

  const prev = () => {
    resetTimer();
    setCurrentSlide((i) => (i - 1 + slides.length) % slides.length);
  };

  const isLast = currentSlide === slides.length - 1;

  return (
    <div className="onboarding-bg">
      <div className="carousel-container">
        <div className="slides-wrapper">
          {slides.map((slide, index) => (
            <div
              key={index}
              className="slide"
              style={{
                transform: `translateX(${(index - currentSlide) * 100}%)`,
              }}
            >
              <div className="illustration">
                <Image
                  src={slide.img}
                  alt={slide.title}
                  width={280}
                  height={280}
                  priority
                  className="illus-img"
                />
              </div>
              <h2 className="slide-title">{slide.title}</h2>
              <p className="slide-desc">{slide.description}</p>
            </div>
          ))}
        </div>

        <div className="dots">
          {slides.map((_, i) => (
            <span
              key={i}
              className={`dot ${i === currentSlide ? "active" : ""}`}
              onClick={() => goToSlide(i)}
            />
          ))}
        </div>

        {currentSlide > 0 && (
          <button onClick={prev} className="nav-arrow left-arrow">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M15 18L9 12L15 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
        {currentSlide < slides.length - 1 && (
          <button onClick={next} className="nav-arrow right-arrow">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M9 18L15 12L9 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}

        <div className="bottom-action">
          {isLast ? (
            <Link href="../../pages/SignUp">
              <button className="get-started-btn">Get Started</button>
            </Link>
          ) : (
            <>
              <Link href="../../pages/SignUp">
                <button className="sign-up-btn">Sign up</button>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
