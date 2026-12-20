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

// PLACEHOLDER DETAILS: names, dates and venues below are stand-ins until the real ones arrive.
export const WEDDING = {
  couple: ["simran", "rahul"] as const,
  initials: "s & r",
  city: "new delhi",
  hosts: "together with their families",
  rsvpBy: "15 jan 2027",
  events: [
    {
      key: "engagement",
      name: "engagement",
      tagline: "two rings, one promise",
      start: "2027-02-10T18:30",
      end: "2027-02-10T22:30",
      venue: "the garden, the grand regal",
      address: "the grand regal, chattarpur, new delhi",
      dress: "indo-western, jewel tones",
    },
    {
      key: "haldi",
      name: "haldi",
      tagline: "come get a little yellow",
      start: "2027-02-11T10:00",
      end: "2027-02-11T13:00",
      venue: "the courtyard, the grand regal",
      address: "the grand regal, chattarpur, new delhi",
      dress: "yellow, and clothes you don't mind ruining",
    },
    {
      key: "varmala",
      name: "varmala",
      tagline: "a garland each, and forever",
      start: "2027-02-12T19:30",
      end: "2027-02-12T23:30",
      venue: "the lawns, the grand regal",
      address: "the grand regal, chattarpur, new delhi",
      dress: "traditional, reds and golds welcome",
    },
    {
      key: "reception",
      name: "reception",
      tagline: "dinner, cake and one last dance",
      start: "2027-02-14T20:00",
      end: "2027-02-14T23:59",
      venue: "the grand ballroom, the grand regal",
      address: "the grand regal, chattarpur, new delhi",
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
