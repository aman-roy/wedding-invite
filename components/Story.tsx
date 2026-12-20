"use client";

import { useEffect, useState } from "react";
import { WEDDING } from "@/lib/wedding";

/** "Our story": a card of short chapters about the couple. */
export default function Story({ onClose }: { onClose: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const close = () => {
    setLeaving(true);
    setTimeout(onClose, 240);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={`cu ${leaving ? "leaving" : ""}`} onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <button className="cu-x" aria-label="Close" onClick={close}>
        <svg viewBox="0 0 40 40" width="32" height="32" aria-hidden="true">
          <path d="M10 10 C 18 17, 24 24, 31 30" />
          <path d="M30 9 C 23 17, 17 23, 9 31" />
        </svg>
      </button>
      <article className="ev-card ev-story">
        <div className="ev-inner">
          <div className="ev-hosts">{WEDDING.couple.join(" & ")}</div>
          <h2 className="ev-name">Our story</h2>
          <div className="ev-rule" aria-hidden="true" />
          {WEDDING.story.map((c) => (
            <section key={c.title} className="story-chapter">
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}
