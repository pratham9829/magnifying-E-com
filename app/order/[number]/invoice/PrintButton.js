"use client";

import Icon from "@/components/Icon";

export default function PrintButton() {
  return (
    <button className="btn btn-primary btn-sm" onClick={() => window.print()}>
      <Icon name="receipt" size={15} /> Print / save as PDF
    </button>
  );
}
