// Everything the invite says. Change names, dates and places here; the drawings read from it.

export type WeddingEvent = {
  key: string; // also the room's name in the book
  name: string; // shown on the invite card
  tagline: string;
  start: string; // local date-time, ISO without zone
  end: string;
  venue: string;
  address: string;
  dress: string;
};

// Names, dates and venues are real; taglines and dress codes are still stand-ins.
// End times aren't known yet: they're guesses, used only by the add-to-calendar file.
const EMERALD = { venue: "Emerald Luxury Banquet Hall", address: "Downtown 44, Dadwal, Pathankot, Punjab" };
const GREEN_GATE = { venue: "The Green Gate Resort", address: "Dhokalwadi, Mulshi, Pune" };

export const WEDDING = {
  couple: ["Ankiit", "Mallika"] as const,
  initials: "A & M",
  city: "Pathankot & Pune",
  hosts: "Together with their families",
  // The countdown at the top of the page runs to the varmala, in India time whoever is looking.
  countdown: { at: "2027-02-10T17:00:00+05:30", label: "Until the wedding", after: "Just married" },
  // "our story": a few short chapters. PLACEHOLDER until the couple sends theirs.
  story: [
    { title: "Two families", text: "She grew up in Punjab, he grew up in Bihar." },
    { title: "And then", text: "The rest of the story is coming soon." },
  ] as { title: string; text: string }[],
  events: [
    {
      key: "engagement",
      name: "Engagement",
      tagline: "Two rings, one promise",
      start: "2027-01-25T17:00",
      end: "2027-01-25T21:00",
      ...EMERALD,
      dress: "Indo-western, jewel tones",
    },
    {
      key: "haldi",
      name: "Haldi",
      tagline: "Come get a little yellow",
      start: "2027-02-10T12:00",
      end: "2027-02-10T15:00",
      ...GREEN_GATE,
      dress: "Yellow, and clothes you don't mind ruining",
    },
    {
      key: "varmala",
      name: "Varmala",
      tagline: "A garland each, and forever",
      start: "2027-02-10T17:00",
      end: "2027-02-10T19:30",
      ...GREEN_GATE,
      dress: "Traditional, reds and golds welcome",
    },
    {
      key: "reception",
      name: "Reception",
      tagline: "Dinner, cake and one last dance",
      start: "2027-02-10T20:00",
      end: "2027-02-10T23:59",
      ...GREEN_GATE,
      dress: "Black tie, ivory and champagne",
    },
  ] satisfies WeddingEvent[],
};

export const eventByKey = (key: string) => WEDDING.events.find((e) => e.key === key);

const d = (iso: string) => new Date(iso);
export const fmtDay = (iso: string) => d(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }).replace(",", "");
export const fmtDate = (iso: string) => d(iso).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(",", "");
export const fmtTime = (iso: string) => d(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/\s/g, " ");

/** Capitalise an all-lowercase name ("the sharma family" → "the Sharma Family", shown after "For"); leave others alone. */
const SMALL = new Set(["the", "and", "of", "&", "ji"]);
const nameCase = (g: string) =>
  g === g.toLowerCase() ? g.replace(/\S+/g, (w) => (SMALL.has(w) ? w : w[0].toUpperCase() + w.slice(1))) : g;

/** A guest's name from the link (?to=the%20sharma%20family), shown on the cover. */
let guest = "";
export const setGuest = (g: string) => {
  guest = nameCase(g.trim().replace(/\s+/g, " ").slice(0, 40));
};
export const getGuest = () => guest;

/** An .ics calendar file for one event. */
export function icsFor(ev: WeddingEvent) {
  const stamp = (iso: string) => iso.replace(/[-:]/g, "") + "00";
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//unfold//wedding invite//EN",
    "BEGIN:VEVENT",
    `UID:${ev.key}-${WEDDING.couple.join("-")}@unfold`,
    `DTSTART:${stamp(ev.start)}`,
    `DTEND:${stamp(ev.end)}`,
    `SUMMARY:${ev.name} · ${WEDDING.couple.join(" & ")}`,
    `LOCATION:${ev.venue}, ${ev.address}`,
    `DESCRIPTION:dress code: ${ev.dress}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
