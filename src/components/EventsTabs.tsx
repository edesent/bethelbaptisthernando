"use client";

import { Children, type ReactNode, useState } from "react";

export default function EventsTabs({ children }: { children: ReactNode }) {
  const [activeTab, setActiveTab] = useState<"calendar" | "gallery">("calendar");
  const [calendar, gallery] = Children.toArray(children);

  const tabClass = (active: boolean) =>
    `rounded-full border-2 px-8 py-4 text-lg font-black tracking-wide shadow-lg transition duration-200 sm:px-12 sm:py-5 sm:text-xl ${
      active
        ? "border-gold-deep bg-ink text-white ring-4 ring-gold-deep/20"
        : "border-gold-deep/40 bg-white text-ink hover:border-gold-deep hover:bg-paper-deep hover:shadow-xl"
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
