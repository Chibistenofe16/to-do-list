// components/CategoryManager.tsx
"use client";

import React, { useState } from "react";
import { Tag, Plus, X } from "lucide-react";

interface CategoryManagerProps {
  categories: string[];
  onChange: (categories: string[]) => void;
}

export default function CategoryManager({
  categories,
  onChange,
}: CategoryManagerProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCategory, setNewCategory] = useState("");

  const handleAddCategory = () => {
    if (newCategory.trim() && !categories.includes(newCategory.trim())) {
      onChange([...categories, newCategory.trim()]);
      setNewCategory("");
      setShowAddModal(false);
    }
  };

  const handleRemoveCategory = (categoryToRemove: string) => {
    onChange(categories.filter((cat) => cat !== categoryToRemove));
  };

  return (
    <div className="category-manager">
      <div className="category-tags">
        {categories.map((category, index) => (
          <span key={category} className="category-tag">
            {category}
            <button
              className="remove-category"
              onClick={() => handleRemoveCategory(category)}
            >
              <X size={14} />
            </button>
          </span>
        ))}
        <button className="add-tag" onClick={() => setShowAddModal(true)}>
          <Plus className="icon" />
        </button>
      </div>

      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content small-modal">
            <div className="modal-header">
              <h3>Add New Category</h3>
              <button
                className="close-btn"
                onClick={() => setShowAddModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="form-group">
              <input
                type="text"
                placeholder="Enter category name"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAddCategory()}
                autoFocus
              />
            </div>

            <div className="modal-actions">
              <button
                className="btn-secondary"
                onClick={() => setShowAddModal(false)}
              >
                Cancel
              </button>
              <button className="btn-primary" onClick={handleAddCategory}>
                Add Category
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
