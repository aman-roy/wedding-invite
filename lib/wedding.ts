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
const EMERALD = { venue: "emerald luxury banquet hall", address: "downtown 44, dadwal, pathankot, punjab" };
const GREEN_GATE = { venue: "the green gate resort", address: "dhokalwadi, mulshi, pune" };

export const WEDDING = {
  couple: ["ankiit", "mallika"] as const,
  initials: "a & m",
  city: "pathankot & pune",
  hosts: "together with their families",
  // "our story": a few short chapters. PLACEHOLDER until the couple sends theirs.
  story: [
    { title: "two families", text: "she grew up in punjab, he grew up in bihar." },
    { title: "and then", text: "the rest of the story is coming soon." },
  ] as { title: string; text: string }[],
  events: [
    {
      key: "engagement",
      name: "engagement",
      tagline: "two rings, one promise",
      start: "2027-01-25T17:00",
      end: "2027-01-25T21:00",
      ...EMERALD,
      dress: "indo-western, jewel tones",
    },
    {
      key: "haldi",
      name: "haldi",
      tagline: "come get a little yellow",
      start: "2027-02-10T12:00",
      end: "2027-02-10T15:00",
      ...GREEN_GATE,
      dress: "yellow, and clothes you don't mind ruining",
    },
    {
      key: "varmala",
      name: "varmala",
      tagline: "a garland each, and forever",
      start: "2027-02-10T17:00",
      end: "2027-02-10T19:30",
      ...GREEN_GATE,
      dress: "traditional, reds and golds welcome",
    },
    {
      key: "reception",
      name: "reception",
      tagline: "dinner, cake and one last dance",
      start: "2027-02-10T20:00",
      end: "2027-02-10T23:59",
      ...GREEN_GATE,
      dress: "black tie, ivory and champagne",
    },
  ] satisfies WeddingEvent[],
};

export const eventByKey = (key: string) => WEDDING.events.find((e) => e.key === key);

const d = (iso: string) => new Date(iso);
export const fmtDay = (iso: string) => d(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }).toLowerCase().replace(",", "");
export const fmtDate = (iso: string) => d(iso).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).toLowerCase().replace(",", "");
export const fmtTime = (iso: string) => d(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).toLowerCase();

/** A guest's name from the link (?to=the%20sharma%20family), shown on the cover. */
let guest = "";
export const setGuest = (g: string) => {
  guest = g.trim().toLowerCase().slice(0, 40);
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
