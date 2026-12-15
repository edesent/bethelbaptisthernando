"use client";

import { Children, type ReactNode, useState } from "react";

export default function EventsTabs({ children }: { children: ReactNode }) {
  const [activeTab, setActiveTab] = useState<"calendar" | "gallery">("calendar");
  const [calendar, gallery] = Children.toArray(children);

  const tabClass = (active: boolean) =>
    `rounded-full px-8 py-3.5 text-base font-extrabold shadow-sm ring-1 transition sm:px-10 sm:py-4 sm:text-lg ${
      active
        ? "bg-ink text-white ring-ink"
        : "bg-white text-ink ring-ink/10 hover:bg-paper-deep"
    }`;

  return (
    <>
      <nav aria-label="Events page sections" className="sticky top-0 z-20 border-b border-ink/10 bg-paper/95 backdrop-blur">
        <div className="wrap flex gap-3 py-3">
          <button type="button" aria-pressed={activeTab === "calendar"} onClick={() => setActiveTab("calendar")} className={tabClass(activeTab === "calendar")}>Calendar</button>
          <button type="button" aria-pressed={activeTab === "gallery"} onClick={() => setActiveTab("gallery")} className={tabClass(activeTab === "gallery")}>Photo Gallery</button>
        </div>
      </nav>
      {activeTab === "calendar" ? calendar : gallery}
    </>
  );
}
