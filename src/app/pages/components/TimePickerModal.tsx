// components/TimePickerModal.tsx
"use client";

import React, { useState } from "react";
import { X } from "lucide-react";

interface TimePickerModalProps {
  selectedTime: string;
  onSelect: (time: string) => void;
  onClose: () => void;
}

export default function TimePickerModal({
  selectedTime,
  onSelect,
  onClose,
}: TimePickerModalProps) {
  const [hours, setHours] = useState(parseInt(selectedTime.split(":")[0]));
  const [minutes, setMinutes] = useState(parseInt(selectedTime.split(":")[1]));
  const [isAM, setIsAM] = useState(hours < 12);

  const handleHourSelect = (hour: number) => {
    setHours(hour);
  };

  const handleMinuteSelect = (minute: number) => {
    setMinutes(minute);
  };

  const handleConfirm = () => {
    const formattedHours = isAM
      ? hours === 12
        ? 0
        : hours
      : hours === 12
      ? 12
      : hours + 12;
    const timeString = `${formattedHours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}`;
    onSelect(timeString);
  };

  const renderNumbers = (
    start: number,
    end: number,
    selected: number,
    onSelect: (num: number) => void
  ) => {
    const numbers = [];
    for (let i = start; i <= end; i++) {
      numbers.push(
        <div
          key={i}
          className={`time-number ${selected === i ? "selected" : ""}`}
          onClick={() => onSelect(i)}
        >
          {i.toString().padStart(2, "0")}
        </div>
      );
    }
    return numbers;
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content time-picker">
        <div className="modal-header">
          <h3>Select Time</h3>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="time-selector">
          <div className="time-column">
            <div className="time-label">Hour</div>
            <div className="time-numbers">
              {renderNumbers(1, 12, hours, handleHourSelect)}
            </div>
          </div>

          <div className="time-column">
            <div className="time-label">Minute</div>
            <div className="time-numbers">
              {renderNumbers(0, 59, minutes, handleMinuteSelect)}
            </div>
          </div>

          <div className="time-column">
            <div className="time-label">AM/PM</div>
            <div className="am-pm-selector">
              <div
                className={`am-pm ${isAM ? "selected" : ""}`}
                onClick={() => setIsAM(true)}
              >
                AM
              </div>
              <div
                className={`am-pm ${!isAM ? "selected" : ""}`}
                onClick={() => setIsAM(false)}
              >
                PM
              </div>
            </div>
          </div>
        </div>

        <div className="selected-time">
          Selected: {hours.toString().padStart(2, "0")}:
          {minutes.toString().padStart(2, "0")} {isAM ? "AM" : "PM"}
        </div>

        <button className="confirm-btn" onClick={handleConfirm}>
          Confirm Time
        </button>
      </div>
    </div>
  );
}
