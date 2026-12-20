"use client";

import { useEffect, useState } from "react";
import { WEDDING } from "@/lib/wedding";

/** Days, hours, minutes and seconds until the wedding (WEDDING.countdown in lib/wedding.ts). */
export default function Countdown({ hidden = false }: { hidden?: boolean }) {
  // null until the page is in the browser: the time isn't known when the site is built
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (now === null) return null;

  const left = Math.floor((new Date(WEDDING.countdown.at).getTime() - now) / 1000);
  const cls = `countdown ${hidden ? "is-hidden" : ""}`;
  if (left <= 0)
    return (
      <div className={cls}>
        <div className="cd-label">{WEDDING.countdown.after}</div>
      </div>
    );

  const units: [number, string][] = [
    [Math.floor(left / 86400), "days"],
    [Math.floor(left / 3600) % 24, "hours"],
    [Math.floor(left / 60) % 60, "min"],
    [left % 60, "sec"],
  ];
  return (
    <div className={cls} role="timer" aria-label={`${units[0][0]} days until ${WEDDING.countdown.label.toLowerCase()}`}>
      <div className="cd-label">{WEDDING.countdown.label}</div>
      <div className="cd-units" aria-hidden="true">
        {units.map(([v, name], i) => (
          <div className="cd-unit" key={name}>
            <span className="cd-num">{i === 0 ? v : String(v).padStart(2, "0")}</span>
            <span className="cd-name">{name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
