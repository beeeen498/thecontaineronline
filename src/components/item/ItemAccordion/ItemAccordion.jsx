"use client";

import { useState } from "react";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";

// ─── ItemAccordion ────────────────────────────────────────────
// A fold-out section (return policy, care). Styles: ItemPage.scss.
export default function ItemAccordion({ title, children }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="item-page__accordion">
      <button className="item-page__accordion-header" onClick={() => setIsOpen((prev) => !prev)}>
        <span className="item-page__accordion-title">{title}</span>
        {isOpen ? <IoIosArrowUp size={14} /> : <IoIosArrowDown size={14} />}
      </button>
      {isOpen && <div className="item-page__accordion-content">{children}</div>}
    </div>
  );
}
