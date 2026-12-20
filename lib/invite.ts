// The wedding invite: one pop-up room per event, drawn with the same pen as the journal rooms.
// Each room has an invite card pinned on its right wall (clickable: it opens the details).

import type { Pt, Sketch } from "./sketch";
import { isoLayers, WHITE, type Iso } from "./iso";
import { look, tint } from "./style";
import type { Room } from "./rooms";
import { F, almondLeaf, cloud, fairyLights, flower, planks, scallopRug, soft, sparkle, tapedPhoto, tiles } from "./rooms";
import { WEDDING, fmtDay, fmtTime, getGuest, type WeddingEvent } from "./wedding";
import { people, type Person } from "./people";

const MARIGOLD = ["#f4a43b", "#f7c948", "#f08a3c"];
const LEAF = "#bfe0b0";
const GOLD = "#f0d48a";
const CREAM = "#fffaf0";

const ev = (key: string) => WEDDING.events.find((e) => e.key === key) as WeddingEvent;

// ---------------------------------------------------------------------------
// decorations

/** A string of marigolds sagging between two points. */
function garland(s: Sketch, x1: number, x2: number, y: number, sag = 0.05, r = 0.014) {
  const n = Math.max(6, Math.round((x2 - x1) / (r * 1.5)));
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push([x1 + (x2 - x1) * t, y + Math.sin(t * Math.PI) * sag]);
  }
  s.stroke(pts, { w: 1.4 });
  pts.forEach(([x, yy], i) => {
    const c = MARIGOLD[i % MARIGOLD.length];
    s.blob(x, yy, r, r * 0.9, tint(c), { w: 1.3 });
    s.circle(x, yy, r * 0.35, { w: 1, alpha: 0.6 });
  });
  almondLeaf(s, x1 + 0.012, y + 0.03, r * 1.6, 0.2, LEAF);
  almondLeaf(s, x2 - 0.012, y + 0.03, r * 1.6, -0.2, LEAF);
}

/** Vertical strands of marigolds (laris) hanging from y0, each ending in a little tassel. */
function laris(s: Sketch, xs: number[], y0: number, len: number, r = 0.013) {
  xs.forEach((x, k) => {
    const L = len * (0.8 + ((k * 37) % 5) * 0.06);
    s.line(x, y0, x, y0 + L, { w: 1.2 });
    for (let y = y0 + r; y < y0 + L; y += r * 1.7) s.blob(x, y, r, r * 0.85, tint(MARIGOLD[(k + Math.round(y * 97)) % 3]), { w: 1.2 });
    s.stroke(
      [
        [x - 0.008, y0 + L + 0.03],
        [x, y0 + L],
        [x + 0.008, y0 + L + 0.03],
      ],
      { w: 1.3 },
    );
  });
}

/** A row of mango leaves hanging from a cord (toran). */
function toran(s: Sketch, x1: number, x2: number, y: number) {
  s.line(x1, y, x2, y, { w: 2 });
  for (let x = x1 + 0.025; x < x2 - 0.01; x += 0.045) {
    almondLeaf(s, x, y + 0.035, 0.03, 0, LEAF);
    s.blob(x + 0.022, y + 0.01, 0.009, 0.009, tint(MARIGOLD[0]), { w: 1.1 });
  }
}

/** A small clay lamp with a flame. */
function diya(s: Sketch, x: number, y: number, w = 0.05) {
  if (look.color) s.glow(x, y - w * 0.6, w * 1.6, "#ffcf5a", 0.55);
  const bowl: Pt[] = [[x - w / 2, y - w * 0.2], ...s.ellipsePts(x, y - w * 0.2, w / 2, w * 0.35, 0, Math.PI, 12), [x + w / 2, y - w * 0.2]];
  s.sticker(bowl, 2, 0.12, tint("#e9a07c"));
  s.stroke(bowl, { closed: true, w: 1.7 });
  const flame: Pt[] = [];
  for (let i = 0; i <= 10; i++) {
    const t = (i / 10) * Math.PI * 2;
    flame.push([x + Math.sin(t) * w * 0.16, y - w * 0.55 - Math.cos(t) * w * 0.32 - (Math.cos(t) < 0 ? w * 0.18 * -Math.cos(t) : 0)]);
  }
  s.sticker(flame, 1, 0, tint("#ffd56b"));
  s.stroke(flame, { closed: true, w: 1.4 });
}

/** The invite card pinned on a wall; clicking it opens the details. */
function inviteCard(s: Sketch, e: WeddingEvent, x: number, y: number, w: number, h: number, accent: string) {
  const card = s.rectPts(x, y, w, h);
  s.sticker(card, 6, 0.24, tint(CREAM));
  s.mark("invite", card);
  s.stroke(card, { closed: true, w: 2.6 });
  s.fill(s.rectPts(x + 0.015, y + 0.015, w - 0.03, h - 0.03), tint(accent), { alpha: 0.35, jitter: 0 });
  s.rect(x + 0.015, y + 0.015, w - 0.03, h - 0.03, { w: 1.3 });
  for (const [cx, cy] of [
    [x + 0.015, y + 0.015],
    [x + w - 0.015, y + 0.015],
    [x + 0.015, y + h - 0.015],
    [x + w - 0.015, y + h - 0.015],
  ])
    flower(s, cx, cy, 0.01, accent);
  const cx = x + w / 2;
  s.text(e.name, cx, y + h * 0.2, 0.075);
  s.text(e.tagline, cx, y + h * 0.36, 0.03, { weight: 500 });
  s.line(cx - w * 0.25, y + h * 0.46, cx + w * 0.25, y + h * 0.455, { w: 1.4 });
  s.text(fmtDay(e.start), cx, y + h * 0.58, 0.046);
  s.text(fmtTime(e.start), cx, y + h * 0.7, 0.04, { weight: 500 });
  s.text(e.venue, cx, y + h * 0.84, 0.03, { weight: 500 });
  // little pin
  s.blob(cx, y + 0.005, 0.012, 0.012, tint("#f6a99a"), { w: 1.6 });
}

/** Framed photo of the couple (two little stick portraits). */
function couplePhoto(s: Sketch, x: number, y: number, w: number, h: number, rot = 0) {
  tapedPhoto(s, x, y, w, h, rot);
  s.stroke(s.ellipsePts(x + w * 0.34, y + h * 0.88, w * 0.16, h * 0.2, Math.PI, Math.PI * 2, 10), { w: 1.4 });
  s.circle(x + w * 0.34, y + h * 0.5, w * 0.09, { w: 1.3 });
  s.circle(x + w * 0.62, y + h * 0.42, w * 0.07, { w: 1.3 });
}

function wash(s: Sketch, c: string) {
  if (look.color) s.washAll(tint(c), 1);
}

/** Petals scattered over a floor. */
function petals(s: Sketch, n: number, colors = MARIGOLD) {
  for (let i = 0; i < n; i++) {
    const x = 0.08 + s.r() * 0.84;
    const y = 0.08 + s.r() * 0.84;
    const p = s.ellipsePts(x, y, 0.008, 0.005);
    s.sticker(p, 0.5, 0, tint(colors[i % colors.length]));
    s.stroke(p, { closed: true, w: 1 });
  }
}

/** Soft cushion seen from above as an iso box with rounded look. */
function cushion(iso: Iso, x: number, y: number, size: number, color: string) {
  iso.box(x, y, 0, size, size, 0.05, WHITE, { color });
  iso.at([x + size / 2, y + size / 2, 0.05], (s, [px, py], u) => s.circle(px, py, 0.008 * u, { w: 1.4, mask: true }));
}

/** A soft shadow on the floor under everyone standing on it. */
function footShadows(s: Sketch, list: Person[]) {
  for (const p of list) if (!p.z) s.shadow(s.ellipsePts(...F(p.at[0] - 0.012, p.at[1] - 0.012), p.child ? 0.035 : 0.055, p.child ? 0.035 : 0.055), 0.2, 9);
}

// ---------------------------------------------------------------------------
// the people: the couple and a few guests in every room (drawn by lib/people.ts).
// Hands are [x, y] in body heights from the feet; the first is the reader's left hand.

const IVORY = "#fff3dc";

/** Engagement: the rings go on, the family claps, the dhol starts. */
const ENG_CROWD: Person[] = [
  { at: [0.66, 0.5], wear: "kurta", top: IVORY, bottom: "#fffaf0", vest: "#5b6aa8", head: "short", arms: [null, [0.2, 0.47]], groom: true },
  { at: [0.78, 0.38], wear: "lehenga", top: "#3fa79b", bottom: "#56b8a6", accent: "#f7d98a", head: "bun", arms: [[-0.2, 0.47], null], bride: true, skin: 2, h: 0.4 },
  { at: [0.92, 0.2], wear: "kurta", top: "#f7c948", bottom: "#fffaf0", head: "turban", hat: "#f08a3c", moustache: true, dhol: true, skin: 1 },
  { at: [0.2, 0.86], wear: "saree", top: "#f7d98a", bottom: "#b98ad6", accent: "#d9b5ea", head: "bun", arms: [[-0.04, 0.56], [0.05, 0.57]], skin: 1, h: 0.39 },
  { at: [0.36, 0.84], wear: "kurta", top: "#cfe0f7", bottom: "#fffaf0", vest: "#d9435c", head: "short", grey: true, moustache: true, arms: [null, [0.2, 0.86]] },
  { at: [0.62, 0.94], wear: "lehenga", top: "#f7c948", bottom: "#f4a43b", child: true, arms: [[-0.2, 0.74], [0.2, 0.74]], hold: [1, "petals"], skin: 2 },
];

/** Haldi: the bride on the swing, everyone else with yellow hands. */
const HALDI_SWING: Person[] = [
  { at: [0.39, 0.48], z: 0.23, wear: "lehenga", top: "#fffaf0", bottom: "#f6c445", head: "plait", sitting: true, bride: true, haldi: true, skin: 2, h: 0.4, arms: [[-0.1, 0.36], [0.1, 0.36]] },
  { at: [0.54, 0.3], wear: "saree", top: "#f7a8a0", bottom: "#f08a3c", accent: "#f7c08a", head: "bun", arms: [[-0.33, 0.8], [0.15, 0.52]], hold: [1, "bowl"], haldi: true, skin: 1, h: 0.4 },
];
const HALDI_CROWD: Person[] = [
  { at: [0.28, 0.88], wear: "lehenga", top: "#fffaf0", bottom: "#f7a8a0", accent: "#f7d77a", head: "plait", arms: [null, [0.17, 0.6]], hold: [1, "bowl"], haldi: true, h: 0.4 },
  { at: [0.95, 0.3], wear: "kurta", top: "#fffaf0", bottom: "#fffaf0", head: "short", arms: [[-0.2, 0.9], [0.2, 0.9]], groom: true, haldi: true },
  { at: [0.54, 0.92], wear: "kurta", top: "#f7d77a", bottom: "#fffaf0", head: "short", child: true, arms: [[-0.22, 0.72], [0.22, 0.72]], haldi: true, skin: 1 },
];

/** Varmala: the couple garlanded on the stage, guests either side of the aisle. */
const VAR_STAGE: Person[] = [
  { at: [0.25, 0.6], z: 0.072, wear: "kurta", top: "#fbefd9", bottom: "#fffaf0", head: "turban", hat: "#d9435c", stole: true, accent: "#e85d75", garland: true, groom: true, arms: [null, [0.2, 0.56]] },
  { at: [0.27, 0.41], z: 0.072, wear: "lehenga", top: "#d9435c", bottom: "#d9435c", accent: "#f7b9c8", head: "veil", garland: true, bride: true, skin: 2, h: 0.4, arms: [[-0.17, 0.4], null] },
];
const VAR_CROWD: Person[] = [
  { at: [0.42, 0.86], wear: "saree", top: "#f7d98a", bottom: "#3fa79b", accent: "#8fd0c4", head: "bun", arms: [null, [0.2, 0.9]], hold: [1, "petals"], skin: 1, h: 0.4 },
  { at: [0.6, 0.82], wear: "kurta", top: "#cfe0f7", bottom: "#fffaf0", vest: "#5b6aa8", head: "short", moustache: true, arms: [[-0.03, 0.56], [0.04, 0.57]] },
  { at: [0.62, 0.24], wear: "saree", top: "#f7c948", bottom: "#b98ad6", accent: "#d9b5ea", head: "bun", grey: true, arms: [[-0.2, 0.9], null], hold: [0, "petals"], h: 0.38 },
  { at: [0.95, 0.28], wear: "kurta", top: "#f7c948", bottom: "#fffaf0", head: "turban", hat: "#f08a3c", moustache: true, dhol: true, skin: 1 },
];

/** Reception: one last dance, glasses raised. */
const REC_DANCE: Person[] = [
  { at: [0.34, 0.42], wear: "suit", top: "#6a7299", bottom: "#6a7299", accent: "#f7ccd6", head: "short", groom: true, arms: [null, [0.2, 0.52]] },
  { at: [0.46, 0.3], wear: "lehenga", top: "#f5e3b0", bottom: "#f3b9c6", accent: "#fbefd9", head: "bun", bride: true, skin: 2, h: 0.4, arms: [[-0.2, 0.5], null] },
];
const REC_CROWD: Person[] = [
  { at: [0.9, 0.56], wear: "saree", top: "#f5e3b0", bottom: "#8fb5e8", accent: "#c5daf5", head: "plait", arms: [[-0.18, 0.72], null], hold: [0, "glass"], skin: 1, h: 0.4 },
  { at: [0.97, 0.4], wear: "suit", top: "#a9a3b8", bottom: "#a9a3b8", accent: "#d9435c", head: "short", grey: true, moustache: true, arms: [null, [0.19, 0.76]], hold: [1, "glass"] },
  { at: [0.8, 0.82], wear: "suit", top: "#cfe0f7", bottom: "#8a93b8", accent: "#f4a43b", head: "short", child: true, arms: [[-0.2, 0.74], [0.2, 0.74]] },
];

// ---------------------------------------------------------------------------
// the rooms

const HALDI = { wall: "#fff1c2", floor: "#f7ead2", accent: "#f7d77a", wood: "#e2c49a", brass: "#f0cf6e", paste: "#f6c445", water: "#cfe6f2", pot: "#e9a07c", cushion: "#f7a8a0" };

/** A long banana leaf with a midrib and side veins, growing from (x, y). */
function bananaLeaf(s: Sketch, x: number, y: number, len: number, ang: number, w = 0.045, onCard = false) {
  const dx = Math.sin(ang);
  const dy = -Math.cos(ang);
  const nx = -dy;
  const ny = dx;
  const side = (sgn: number) =>
    Array.from({ length: 11 }, (_, i) => {
      const t = i / 10;
      const bulge = Math.sin(t * Math.PI) * w * (t < 0.5 ? 1 : 0.85);
      return [x + dx * len * t + nx * bulge * sgn, y + dy * len * t + ny * bulge * sgn + t * t * len * 0.12] as Pt;
    });
  const pts: Pt[] = [...side(1), ...side(-1).reverse()];
  if (onCard) s.shape(pts, tint(LEAF), { mask: true, w: 1.4 });
  else {
    s.sticker(pts, 2, 0.12, tint(LEAF));
    s.stroke(pts, { closed: true, w: 1.6 });
  }
  const rib = side(0);
  s.stroke(rib, { w: 1.2, mask: onCard });
  for (let i = 2; i < 9; i++) {
    const [px, py] = rib[i];
    for (const sgn of [1, -1]) s.line(px, py, px + (nx * sgn + dx * 0.5) * w * 0.7, py + (ny * sgn + dy * 0.5) * w * 0.7 + 0.004, { w: 0.9, alpha: 0.7, mask: onCard });
  }
}

/** A yellow haldi handprint. */
function handprint(s: Sketch, x: number, y: number, r: number, rot: number) {
  const c = Math.cos(rot);
  const sn = Math.sin(rot);
  const at = (dx: number, dy: number): Pt => [x + dx * c - dy * sn, y + dx * sn + dy * c];
  const c0 = tint(HALDI.paste);
  s.blob(...at(0, 0), r, r * 1.1, c0, { w: 1.2 });
  const fingers: [number, number, number][] = [
    [-0.75, -1.5, 0.5],
    [-0.25, -1.85, 0.55],
    [0.25, -1.8, 0.55],
    [0.7, -1.45, 0.48],
    [1.25, -0.2, 0.45],
  ];
  for (const [fx, fy, fr] of fingers) s.blob(...at(fx * r, fy * r), r * fr * 0.55, r * fr, c0, { w: 1.1 });
}

const haldi: Room = {
  name: "haldi",
  mood: ev("haldi").tagline,
  left(s) {
    wash(s, HALDI.wall);
    // a fringe of marigold strands along the top, over a mango-leaf toran
    laris(s, Array.from({ length: 19 }, (_, i) => 0.04 + i * 0.05), 0.05, 0.2, 0.012);
    toran(s, 0.0, 1.0, 0.04);
    // banana leaves framing an arched niche with a diya
    bananaLeaf(s, 0.22, 0.98, 0.5, -0.25, 0.05);
    bananaLeaf(s, 0.28, 0.98, 0.42, 0.15, 0.045);
    bananaLeaf(s, 0.78, 0.98, 0.5, 0.25, 0.05);
    bananaLeaf(s, 0.72, 0.98, 0.42, -0.15, 0.045);
    const niche: Pt[] = [[0.38, 0.8], [0.38, 0.6], ...s.ellipsePts(0.5, 0.6, 0.12, 0.12, Math.PI, Math.PI * 2, 14), [0.62, 0.8]];
    s.sticker(niche, 4, 0.2, tint("#f7e2b0"));
    s.stroke(niche, { closed: true, w: 2.4 });
    garland(s, 0.38, 0.62, 0.5, 0.04, 0.011);
    diya(s, 0.5, 0.78, 0.07);
    diya(s, 0.42, 0.79, 0.04);
    diya(s, 0.58, 0.79, 0.04);
    // handprints left by the guests
    for (const [x, y, r] of [
      [0.08, 0.5, 0.2],
      [0.13, 0.62, -0.3],
      [0.9, 0.46, 0.35],
      [0.86, 0.6, -0.1],
    ])
      handprint(s, x, y, 0.017, r);
  },
  right(s) {
    wash(s, HALDI.wall);
    toran(s, 0.0, 1.0, 0.04);
    laris(s, [0.05, 0.1, 0.15, 0.85, 0.9, 0.95], 0.05, 0.5);
    inviteCard(s, ev("haldi"), 0.28, 0.16, 0.44, 0.46, HALDI.accent);
    garland(s, 0.28, 0.72, 0.14, 0.03, 0.011);
    for (const [x, y, r] of [
      [0.32, 0.74, 0.3],
      [0.4, 0.8, -0.2],
      [0.62, 0.72, 0.1],
      [0.7, 0.8, -0.35],
    ])
      handprint(s, x, y, 0.016, r);
  },
  floor(s) {
    if (look.color) s.washAll(tint(HALDI.floor), 1);
    tiles(s, 8, 0.4);
    // a rangoli of marigold petals with a diya at its heart
    const [cx, cy] = F(0.7, 0.7);
    const ringOf = (rx: number, n: number, c: string, size: number) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const p = s.ellipsePts(cx + Math.cos(a) * rx, cy + Math.sin(a) * rx * 0.5, size, size * 0.7);
        s.sticker(p, 0.5, 0, tint(c));
        s.stroke(p, { closed: true, w: 1 });
      }
    };
    ringOf(0.13, 30, MARIGOLD[2], 0.01);
    ringOf(0.1, 24, MARIGOLD[1], 0.01);
    ringOf(0.07, 16, "#f7a8a0", 0.01);
    ringOf(0.04, 10, MARIGOLD[0], 0.009);
    s.stroke(s.ellipsePts(cx, cy, 0.155, 0.08), { closed: true, w: 1.3 });
    s.blob(cx, cy, 0.014, 0.008, tint(HALDI.pot), { w: 1.3 });
    s.shadow([F(0.28, 0.24), F(0.46, 0.24), F(0.46, 0.7), F(0.28, 0.7)], 0.2, 14);
    s.shadow(s.ellipsePts(...F(0.58, 0.09), 0.09, 0.06), 0.2, 12);
    footShadows(s, [HALDI_SWING[1], ...HALDI_CROWD]);
    petals(s, 50);
  },
  popups: isoLayers([
    (iso) => {
      // banana plant in a clay pot in the corner
      iso.cyl(0.09, 0.09, 0, 0.05, 0.09, WHITE, { r2: 0.06, color: HALDI.pot });
      iso.at([0.09, 0.09, 0.09], (s, [x, y], u) => {
        for (const [ang, len] of [
          [-0.7, 0.3],
          [-0.2, 0.36],
          [0.3, 0.33],
          [0.8, 0.26],
        ])
          bananaLeaf(s, x, y, len * u, ang, 0.035 * u, true);
      });
      // basket of marigolds by the left wall
      iso.cyl(0.1, 0.78, 0, 0.07, 0.07, WHITE, { r2: 0.09, color: HALDI.wood });
      iso.at([0.1, 0.78, 0.07], (s, [x, y], u) => {
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          s.blob(x + Math.cos(a) * 0.05 * u, y + Math.sin(a) * 0.025 * u - 0.012 * u, 0.02 * u, 0.017 * u, tint(MARIGOLD[k % 3]), { w: 1.3, mask: true });
        }
        s.blob(x, y - 0.02 * u, 0.02 * u, 0.017 * u, tint(MARIGOLD[1]), { w: 1.3, mask: true });
      });
      // a brass urli by the right wall, with flowers floating in it
      iso.cyl(0.58, 0.09, 0, 0.055, 0.05, WHITE, { r2: 0.088, color: HALDI.brass });
      iso.disc(0.58, 0.09, 0.05, 0.074, tint(HALDI.water), { w: 1.3 });
      iso.at([0.58, 0.09, 0.05], (s, [x, y], u) => {
        for (const [dx, dy, c] of [
          [-0.04, 0, MARIGOLD[0]],
          [0.03, -0.01, "#f7a8a0"],
          [0, 0.015, MARIGOLD[1]],
          [0.05, 0.012, MARIGOLD[2]],
        ] as const)
          flower(s, x + dx * u, y + dy * u, 0.01 * u, c, true);
      });
    },
    (iso) => {
      // the haldi swing (jhoola): two posts and a beam wound with marigolds, strands hanging down
      const A = 0.36;
      const B0 = 0.28;
      const B1 = 0.68;
      const TOP = 0.66;
      const post = (b: number) => {
        iso.box(A - 0.03, b - 0.03, 0, 0.06, 0.06, 0.03, WHITE, { color: HALDI.wood });
        iso.box(A - 0.015, b - 0.015, 0.03, 0.03, 0.03, TOP - 0.03, WHITE, { color: HALDI.wood });
        iso.at([A + 0.015, b + 0.015, TOP - 0.02], (s, [x, y], u) => {
          for (let k = 0; k < 13; k++) s.blob(x + Math.sin(k * 1.3) * 0.008 * u, y + k * 0.045 * u, 0.01 * u, 0.009 * u, tint(MARIGOLD[k % 3]), { w: 1, mask: true });
        });
      };
      post(B0);
      iso.box(A - 0.022, B0 - 0.04, TOP, 0.044, B1 - B0 + 0.08, 0.035, WHITE, { color: HALDI.wood });
      for (let b = B0 + 0.04; b < B1 - 0.02; b += 0.05)
        iso.at([A + 0.02, b, TOP], (s, [x, y], u) => {
          const L = (0.08 + ((Math.round(b * 100) * 7) % 4) * 0.015) * u;
          s.line(x, y, x, y + L, { w: 1, mask: true });
          for (let yy = 0.012 * u; yy < L; yy += 0.02 * u) s.blob(x, y + yy, 0.009 * u, 0.008 * u, tint(MARIGOLD[Math.round(yy * 300) % 3]), { w: 1, mask: true });
        });
      // ropes and a seat with a backrest and cushions
      const SZ = 0.17;
      const S0 = B0 + 0.07;
      const S1 = B1 - 0.07;
      for (const b of [S0, S1]) {
        iso.line([A - 0.04, b, TOP], [A - 0.04, b, SZ + 0.03], { w: 1.4 });
        iso.line([A + 0.04, b, TOP], [A + 0.04, b, SZ + 0.03], { w: 1.4 });
      }
      iso.box(A - 0.06, S0 - 0.01, SZ, 0.12, S1 - S0 + 0.02, 0.03, WHITE, { color: HALDI.wood });
      iso.box(A - 0.06, S0 - 0.01, SZ + 0.03, 0.02, S1 - S0 + 0.02, 0.1, WHITE, { color: HALDI.wood });
      iso.box(A - 0.04, S0 + 0.01, SZ + 0.03, 0.09, S1 - S0 - 0.02, 0.03, WHITE, { color: HALDI.accent });
      iso.box(A - 0.04, S0 + 0.03, SZ + 0.06, 0.03, 0.08, 0.07, WHITE, { color: HALDI.cushion });
      iso.box(A - 0.04, S1 - 0.11, SZ + 0.06, 0.03, 0.08, 0.07, WHITE, { color: MARIGOLD[1] });
      // the bride on the swing
      people(iso, [HALDI_SWING[0]]);
      post(B1);
      // an aunt reaching over with a handful of haldi
      people(iso, [HALDI_SWING[1]]);
    },
    (iso) => {
      // a brass thali with bowls of haldi paste, rose water and petals
      iso.cyl(0.66, 0.4, 0, 0.11, 0.015, WHITE, { color: HALDI.brass });
      for (const [a, b, r, c] of [
        [0.63, 0.36, 0.035, HALDI.paste],
        [0.7, 0.38, 0.03, "#f7a8a0"],
        [0.66, 0.45, 0.03, HALDI.paste],
      ] as const) {
        iso.cyl(a, b, 0.015, r * 0.65, 0.03, WHITE, { r2: r, color: HALDI.brass });
        iso.disc(a, b, 0.045, r * 0.8, tint(c), { w: 1.2 });
      }
      // a kalash beside it
      iso.cyl(0.8, 0.5, 0, 0.035, 0.08, WHITE, { r2: 0.025, color: HALDI.brass });
      iso.at([0.8, 0.5, 0.08], (s, [x, y], u) => {
        for (const r of [-0.9, 0, 0.9]) almondLeaf(s, x + r * 0.014 * u, y - 0.014 * u, 0.016 * u, r, LEAF, true);
        s.blob(x, y - 0.024 * u, 0.015 * u, 0.015 * u, tint("#c9a27a"), { w: 1.3, mask: true });
      });
    },
    (iso) => people(iso, HALDI_CROWD),
  ]),
};


/** Draped fabric hanging in swags across the top of a wall. */
function swags(s: Sketch, x1: number, x2: number, y: number, n: number, c: string) {
  const w = (x2 - x1) / n;
  for (let i = 0; i < n; i++) {
    const a = x1 + i * w;
    const swag: Pt[] = [[a, y], [a + w, y], ...s.ellipsePts(a + w / 2, y, w / 2, w * 0.35, 0, Math.PI, 12)];
    s.sticker(swag, 3, 0.16, tint(c));
    s.stroke(swag, { closed: true, w: 1.8 });
    s.stroke(s.ellipsePts(a + w / 2, y, w * 0.35, w * 0.2, 0.2, Math.PI - 0.2, 10), { w: 1, alpha: 0.6 });
  }
  for (let i = 0; i <= n; i++) s.blob(x1 + i * w, y, 0.014, 0.014, tint(MARIGOLD[0]), { w: 1.4 });
}

function drapePanel(s: Sketch, x: number, top: number, w: number, c: string) {
  const pts: Pt[] = [
    [x, top],
    [x + w, top],
    [x + w * 0.8, 0.5],
    [x + w * 1.05, 0.98],
    [x - w * 0.05, 0.98],
    [x + w * 0.2, 0.5],
  ];
  s.sticker(soft(pts, 2), 3, 0.18, tint(c));
  s.stroke(soft(pts, 2), { closed: true, w: 2 });
  s.line(x + w * 0.5, top + 0.02, x + w * 0.5, 0.95, { w: 1, alpha: 0.6 });
}

const REC = {
  wall: "#f6f1e7",
  floor: "#e9e1d3",
  accent: "#efe2c4",
  cloth: "#fffaf0",
  cake: "#fbefd9",
  glass: "#dcebfa",
  sofa: "#f3dccd",
  blush: "#f7ccd6",
  champagne: "#f5e3b0",
  gift: ["#f7ccd6", "#cfe0f7", "#f5e3b0"],
  runner: "#f6d6d0",
};

function chandelier(s: Sketch, x: number, y: number, w: number) {
  s.line(x, 0, x, y, { w: 1.6 });
  if (look.color) s.glow(x, y + w * 0.3, w * 1.4, "#ffe39a", 0.5);
  const arms: Pt[] = [...s.ellipsePts(x, y + w * 0.2, w, w * 0.28, 0, Math.PI, 14)];
  s.stroke(arms, { w: 2 });
  s.stroke(s.ellipsePts(x, y + w * 0.05, w * 0.6, w * 0.18, 0, Math.PI, 12), { w: 1.6 });
  for (const t of [-1, -0.5, 0, 0.5, 1]) {
    const cx = x + t * w;
    const cy = y + w * 0.2 + Math.sqrt(Math.max(0, 1 - t * t)) * w * 0.28;
    s.rect(cx - 0.006, cy - 0.04, 0.012, 0.04, { w: 1.2 });
    s.blob(cx, cy - 0.052, 0.006, 0.01, tint("#ffd56b"), { w: 1 });
    for (let k = 0; k < 2; k++) s.blob(cx, cy + 0.015 + k * 0.018, 0.005, 0.008, tint(REC.glass), { w: 1 });
  }
}

/** A floral arch on the wall behind the couple's seat, with their initials on a little sign. */
function floralArch(s: Sketch, x0: number, x1: number, top: number) {
  const cx = (x0 + x1) / 2;
  const rx = (x1 - x0) / 2;
  const arch: Pt[] = [[x0, 0.98], ...s.ellipsePts(cx, top + rx * 0.9, rx, rx * 0.9, Math.PI, Math.PI * 2, 24), [x1, 0.98]];
  s.stroke(arch, { w: 2.4 });
  const ring = s.ellipsePts(cx, top + rx * 0.9, rx, rx * 0.9, Math.PI, Math.PI * 2, 22);
  const path: Pt[] = [
    ...Array.from({ length: 8 }, (_, i) => [x0, 0.98 - i * ((0.98 - top - rx * 0.9) / 8)] as Pt),
    ...ring,
    ...Array.from({ length: 8 }, (_, i) => [x1, top + rx * 0.9 + i * ((0.98 - top - rx * 0.9) / 8)] as Pt),
  ];
  path.forEach(([x, y], i) => {
    if (i % 3 === 1) almondLeaf(s, x + (i % 2 ? 0.015 : -0.015), y, 0.016, i % 2 ? 0.9 : -0.9, LEAF);
  });
  path.forEach(([x, y], i) => {
    if (i % 2 === 0) flower(s, x, y, 0.011, i % 4 === 0 ? REC.blush : "#fffaf0");
  });
  // the sign
  const sign = s.rectPts(cx - 0.08, top + rx * 0.55, 0.16, 0.08);
  s.sticker(sign, 3, 0.18, tint("#fffaf0"));
  s.stroke(sign, { closed: true, w: 1.8 });
  s.text(WEDDING.initials, cx, top + rx * 0.55 + 0.04, 0.05);
  s.line(cx - 0.05, top + rx * 0.55, cx - 0.03, top + rx * 0.4, { w: 1 });
  s.line(cx + 0.05, top + rx * 0.55, cx + 0.03, top + rx * 0.4, { w: 1 });
}

/** A bunch of balloons on strings. */
function balloons(s: Sketch, x: number, y: number) {
  const list: [number, number, string][] = [
    [-0.03, -0.05, REC.blush],
    [0.03, -0.07, "#fffaf0"],
    [0.0, -0.11, REC.champagne],
    [0.05, -0.02, REC.blush],
  ];
  for (const [dx, dy] of list) s.stroke([[x, y + 0.12], [x + dx * 0.6, y + 0.05], [x + dx, y + dy + 0.03]], { w: 1 });
  for (const [dx, dy, c] of list) {
    const b = s.ellipsePts(x + dx, y + dy, 0.026, 0.032);
    s.sticker(b, 2, 0.14, tint(c));
    s.stroke(b, { closed: true, w: 1.6 });
    s.line(x + dx - 0.01, y + dy - 0.015, x + dx - 0.005, y + dy - 0.022, { w: 1.4, alpha: 0.7 });
  }
}

const reception: Room = {
  name: "reception",
  mood: ev("reception").tagline,
  left(s) {
    wash(s, REC.wall);
    for (const x of [0.06, 0.78]) {
      const win: Pt[] = [[x, 0.86], [x, 0.44], ...s.ellipsePts(x + 0.08, 0.44, 0.08, 0.1, Math.PI, Math.PI * 2, 10), [x + 0.16, 0.86]];
      s.sticker(win, 5, 0.18, tint(REC.glass));
      s.stroke(win, { closed: true, w: 2.4 });
      s.line(x + 0.08, 0.36, x + 0.08, 0.86, { w: 1.6 });
      s.line(x, 0.62, x + 0.16, 0.62, { w: 1.6 });
    }
    floralArch(s, 0.33, 0.67, 0.34);
    chandelier(s, 0.5, 0.12, 0.12);
    balloons(s, 0.94, 0.32);
  },
  right(s) {
    wash(s, REC.wall);
    fairyLights(s, 0.02, 0.98, 0.06, 0.05);
    inviteCard(s, ev("reception"), 0.28, 0.14, 0.44, 0.42, REC.accent);
    couplePhoto(s, 0.06, 0.26, 0.13, 0.16, -0.03);
    couplePhoto(s, 0.8, 0.2, 0.12, 0.14, 0.05);
    balloons(s, 0.12, 0.62);
  },
  floor(s) {
    if (look.color) s.washAll(tint(REC.floor), 1);
    tiles(s, 5, 0.4);
    for (let i = 0; i < 20; i++) {
      const x = s.r();
      const y = s.r();
      s.line(x, y, x + 0.05, y + 0.02, { w: 1, alpha: 0.25 });
    }
    // an aisle runner up to the couple's seat, edged with petals
    const run = [F(0.26, 0.42), F(1.0, 0.42), F(1.0, 0.58), F(0.26, 0.58)];
    s.sticker(run, 2, 0.1, tint(REC.runner));
    s.stroke(run, { closed: true, w: 1.6 });
    for (let a = 0.3; a < 1; a += 0.06)
      for (const b of [0.4, 0.6]) {
        const [px, py] = F(a, b);
        s.blob(px, py, 0.008, 0.006, tint(REC.blush), { w: 1 });
      }
    s.shadow(s.ellipsePts(...F(0.14, 0.14), 0.1, 0.1), 0.22, 14);
    s.shadow([F(0.04, 0.34), F(0.2, 0.34), F(0.2, 0.66), F(0.04, 0.66)], 0.22, 14);
    s.shadow(s.ellipsePts(...F(0.42, 0.78), 0.17, 0.14), 0.22, 16);
    footShadows(s, [...REC_DANCE, ...REC_CROWD]);
  },
  popups: isoLayers([
    (iso) => {
      // cake table in the corner with a three-tier cake and a cake topper
      iso.cyl(0.14, 0.14, 0, 0.1, 0.22, WHITE, { color: REC.cloth });
      iso.cyl(0.14, 0.14, 0.22, 0.07, 0.07, WHITE, { color: REC.cake });
      iso.cyl(0.14, 0.14, 0.29, 0.052, 0.06, WHITE, { color: REC.cake });
      iso.cyl(0.14, 0.14, 0.35, 0.036, 0.05, WHITE, { color: REC.cake });
      iso.at([0.14, 0.14, 0.4], (s, [x, y], u) => {
        s.blob(x - 0.01 * u, y - 0.012 * u, 0.012 * u, 0.012 * u, tint("#f6b7aa"), { w: 1.3, mask: true });
        s.blob(x + 0.012 * u, y - 0.008 * u, 0.01 * u, 0.01 * u, tint(REC.blush), { w: 1.3, mask: true });
        s.line(x - 0.008 * u, y - 0.02 * u, x - 0.008 * u, y - 0.06 * u, { w: 1.2, mask: true });
        s.line(x + 0.008 * u, y - 0.02 * u, x + 0.008 * u, y - 0.06 * u, { w: 1.2, mask: true });
        s.text(WEDDING.initials.replace(/ /g, ""), x, y - 0.07 * u, 0.026 * u);
        s.maskFill(s.rectPts(x - 0.022 * u, y - 0.085 * u, 0.044 * u, 0.03 * u));
      });
      // the couple's loveseat under the floral arch
      iso.box(0.04, 0.36, 0, 0.16, 0.3, 0.12, WHITE, { color: REC.sofa });
      iso.box(0.03, 0.34, 0.12, 0.05, 0.34, 0.2, WHITE, { color: REC.sofa });
      iso.box(0.04, 0.33, 0, 0.16, 0.04, 0.19, WHITE, { color: REC.sofa });
      iso.box(0.04, 0.65, 0, 0.16, 0.04, 0.19, WHITE, { color: REC.sofa });
      iso.box(0.08, 0.4, 0.12, 0.05, 0.1, 0.08, WHITE, { color: REC.blush });
      iso.box(0.08, 0.53, 0.12, 0.05, 0.1, 0.08, WHITE, { color: REC.champagne });
      // a champagne tower on a little round table by the right wall
      iso.cyl(0.52, 0.1, 0, 0.07, 0.2, WHITE, { r2: 0.07, color: REC.cloth });
      iso.at([0.52, 0.1, 0.2], (s, [x, y], u) => {
        const coupe = (cx: number, cy: number) => {
          const bowl: Pt[] = [[cx - 0.016 * u, cy - 0.022 * u], [cx + 0.016 * u, cy - 0.022 * u], [cx + 0.004 * u, cy - 0.008 * u], [cx - 0.004 * u, cy - 0.008 * u]];
          s.shape(bowl, tint(REC.champagne), { mask: true, w: 1.2 });
          s.line(cx, cy - 0.008 * u, cx, cy, { w: 1.1, mask: true });
          s.line(cx - 0.008 * u, cy, cx + 0.008 * u, cy, { w: 1.1, mask: true });
        };
        for (const [n, row] of [
          [4, 0],
          [3, 1],
          [2, 2],
          [1, 3],
        ])
          for (let i = 0; i < n; i++) coupe(x + (i - (n - 1) / 2) * 0.034 * u, y - row * 0.026 * u);
        for (let k = 0; k < 4; k++) s.circle(x + (k - 1.5) * 0.02 * u, y - 0.12 * u - (k % 2) * 0.01 * u, 0.003 * u, { w: 1, mask: true });
      });
      // gift table with wrapped presents
      iso.box(0.62, 0.04, 0, 0.3, 0.14, 0.2, WHITE, { color: REC.cloth });
      const gifts: [number, number, number, number, number][] = [
        [0.64, 0.06, 0.08, 0.08, 0.08],
        [0.74, 0.07, 0.07, 0.07, 0.11],
        [0.83, 0.06, 0.07, 0.08, 0.06],
      ];
      gifts.forEach(([a, b, da, db, h], i) => {
        iso.box(a, b, 0.2, da, db, h, WHITE, { color: REC.gift[i] });
        iso.line([a + da / 2, b, 0.2 + h], [a + da / 2, b + db, 0.2 + h], { w: 1.6 });
        iso.line([a, b + db / 2, 0.2 + h], [a + da, b + db / 2, 0.2 + h], { w: 1.6 });
        iso.line([a + da / 2, b + db, 0.2], [a + da / 2, b + db, 0.2 + h], { w: 1.6 });
        iso.at([a + da / 2, b + db / 2, 0.2 + h], (s, [x, y], u) => {
          s.stroke(s.ellipsePts(x - 0.012 * u, y - 0.008 * u, 0.012 * u, 0.008 * u), { closed: true, w: 1.3, mask: true });
          s.stroke(s.ellipsePts(x + 0.012 * u, y - 0.008 * u, 0.012 * u, 0.008 * u), { closed: true, w: 1.3, mask: true });
        });
      });
      // the couple, dancing
      people(iso, REC_DANCE);
    },
    (iso) => {
      // round dinner table with gold chairs, plates, glasses and a tall centrepiece
      const TX = 0.42;
      const TY = 0.78;
      const chair = (a: number, b: number, ang: number) => {
        const ca = TX + Math.cos(ang) * 0.21;
        const cb = TY + Math.sin(ang) * 0.21;
        for (const [da, db] of [
          [-0.025, -0.025],
          [0.025, -0.025],
          [-0.025, 0.025],
          [0.025, 0.025],
        ])
          iso.line([ca + da, cb + db, 0], [ca + da, cb + db, 0.13], { w: 1.8 });
        iso.box(ca - 0.032, cb - 0.032, 0.13, 0.064, 0.064, 0.018, WHITE, { color: GOLD });
        // back on the side away from the table
        const ba = ca + Math.cos(ang) * 0.03;
        const bb = cb + Math.sin(ang) * 0.03;
        const pa = -Math.sin(ang) * 0.028;
        const pb = Math.cos(ang) * 0.028;
        iso.box(Math.min(ba - pa, ba + pa) - 0.006, Math.min(bb - pb, bb + pb) - 0.006, 0.148, Math.abs(2 * pa) + 0.012, Math.abs(2 * pb) + 0.012, 0.15, WHITE, { color: GOLD });
        return [a, b];
      };
      // chairs behind the table first
      chair(0, 0, Math.PI * 1.25);
      chair(0, 0, Math.PI * 0.75);
      chair(0, 0, Math.PI * 1.75);
      // the table
      iso.cyl(TX, TY, 0, 0.15, 0.25, WHITE, { r2: 0.14, color: REC.cloth });
      for (const a of [0.2, 1.8, 3.4, 5.0]) {
        const px = TX + Math.cos(a) * 0.095;
        const py = TY + Math.sin(a) * 0.095;
        iso.disc(px, py, 0.252, 0.028, WHITE, { w: 1.3 });
        iso.cyl(px + Math.cos(a + 0.6) * 0.04, py + Math.sin(a + 0.6) * 0.04, 0.25, 0.008, 0.035, WHITE, { r2: 0.012, color: REC.glass });
      }
      iso.cyl(TX, TY, 0.25, 0.014, 0.1, WHITE, { r2: 0.02, color: REC.glass });
      iso.at([TX, TY, 0.35], (s, [x, y], u) => {
        for (const [dx, dy] of [
          [-0.03, 0],
          [0.03, -0.005],
          [0, -0.03],
          [-0.015, -0.018],
          [0.018, -0.022],
        ])
          flower(s, x + dx * u, y + dy * u, 0.011 * u, REC.blush, true);
        almondLeaf(s, x - 0.05 * u, y + 0.01 * u, 0.018 * u, -1.2, LEAF, true);
        almondLeaf(s, x + 0.05 * u, y + 0.01 * u, 0.018 * u, 1.2, LEAF, true);
      });
      // the chair in front
      chair(0, 0, Math.PI * 0.25);
    },
    (iso) => people(iso, REC_CROWD),
  ]),
};

// ---------------------------------------------------------------------------
// two families: Punjabi (phulkari, dhol) and Bihari / Mithila (madhubani fish and lotus, the red
// sinhora for sindoor)

const PUNJAB = { phul: "#d9435c", thread: "#f7b733", ivory: "#fff3dc" };
const MITHILA = { red: "#e04848", fish: "#f08a3c", fin: "#3fa79b", lotus: "#f08bb6", leaf: "#7cc47a" };

/** A phulkari panel: rows of embroidered diamonds in golden thread on a rose ground. */
function phulkari(s: Sketch, x: number, y: number, w: number, h: number, n = 4) {
  const r = s.rectPts(x, y, w, h);
  s.sticker(r, 4, 0.2, tint(PUNJAB.phul));
  s.stroke(r, { closed: true, w: 2.2 });
  s.rect(x + 0.012, y + 0.012, w - 0.024, h - 0.024, { w: 1.1 });
  const cw = (w - 0.04) / n;
  const rows = Math.max(1, Math.round((h - 0.04) / cw));
  const ch = (h - 0.04) / rows;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < rows; j++) {
      const cx = x + 0.02 + cw * (i + 0.5);
      const cy = y + 0.02 + ch * (j + 0.5);
      const d = (k: number): Pt[] => [
        [cx, cy - ch * k],
        [cx + cw * k, cy],
        [cx, cy + ch * k],
        [cx - cw * k, cy],
      ];
      s.fill(d(0.46), tint(PUNJAB.thread), { alpha: 0.95, jitter: 0.3 });
      s.stroke(d(0.46), { closed: true, w: 1.3 });
      s.stroke(d(0.26), { closed: true, w: 1 });
      s.circle(cx, cy, Math.min(cw, ch) * 0.06, { w: 1 });
    }
}

/** A Madhubani fish: double outline, scales, a big eye. dir = 1 faces right. */
function mithilaFish(s: Sketch, x: number, y: number, len: number, dir = 1) {
  const X = (t: number) => x + dir * (len * 0.5 - t * len * 0.85);
  const body = (k: number): Pt[] => {
    const top: Pt[] = [];
    const bot: Pt[] = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const half = Math.sin(Math.pow(t, 0.7) * Math.PI) * len * 0.2 * k;
      top.push([X(t), y - half]);
      bot.push([X(t), y + half]);
    }
    return [...top, ...bot.reverse()];
  };
  const tx = X(0.98);
  const tail: Pt[] = [
    [X(0.9), y],
    [tx - dir * len * 0.18, y - len * 0.2],
    [tx - dir * len * 0.1, y],
    [tx - dir * len * 0.18, y + len * 0.2],
  ];
  s.sticker(tail, 2, 0.12, tint(MITHILA.fin));
  s.stroke(tail, { closed: true, w: 1.5 });
  s.sticker(body(1), 2, 0.14, tint(MITHILA.fish));
  s.stroke(body(1), { closed: true, w: 1.8 });
  s.stroke(body(0.72), { closed: true, w: 1 });
  // scales
  for (let t = 0.32; t < 0.82; t += 0.1)
    for (const dy of [-0.06, 0.02]) s.stroke(s.ellipsePts(X(t), y + dy * len, len * 0.04, len * 0.04, dir > 0 ? Math.PI / 2 : -Math.PI / 2, dir > 0 ? (Math.PI * 3) / 2 : Math.PI / 2, 6), { w: 0.9 });
  // gill and eye
  s.stroke(s.ellipsePts(X(0.2), y, len * 0.05, len * 0.13, -Math.PI / 2, Math.PI / 2, 8).map(([px, py]) => [x + (px - x) * dir, py] as Pt), { w: 1.1 });
  s.circle(X(0.08), y - len * 0.04, len * 0.035, { w: 1.2 });
  s.blob(X(0.08), y - len * 0.04, len * 0.012, len * 0.012, tint("#333333"), { w: 0.8 });
  // fins
  for (const sg of [-1, 1]) s.stroke([[X(0.45), y + sg * len * 0.17], [X(0.55), y + sg * len * 0.27], [X(0.62), y + sg * len * 0.15]], { w: 1.1 });
}

/** A Madhubani lotus: five petals over a little bowl. */
function lotus(s: Sketch, x: number, y: number, r: number) {
  for (const a of [-1.1, 1.1, -0.55, 0.55, 0]) almondLeaf(s, x + Math.sin(a) * r * 0.55, y - Math.cos(a) * r * 0.55, r * 0.6, a, MITHILA.lotus);
  const bowl: Pt[] = [[x - r * 0.6, y], ...s.ellipsePts(x, y, r * 0.6, r * 0.3, 0, Math.PI, 10)];
  s.sticker(bowl, 2, 0.12, tint(MITHILA.leaf));
  s.stroke(bowl, { closed: true, w: 1.4 });
}

/** A Mithila border: a double rule filled with a row of triangles and dots. */
function mithilaBand(s: Sketch, x1: number, x2: number, y: number, h = 0.045, c = MITHILA.red) {
  s.line(x1, y, x2, y, { w: 1.8 });
  s.line(x1, y + h, x2, y + h, { w: 1.8 });
  const n = Math.max(4, Math.round((x2 - x1) / h));
  const step = (x2 - x1) / n;
  for (let i = 0; i < n; i++) {
    const a = x1 + i * step;
    const tri: Pt[] = [
      [a, y],
      [a + step, y],
      [a + step / 2, y + h * 0.62],
    ];
    s.fill(tri, tint(i % 2 ? c : MITHILA.fish), { alpha: 0.85, jitter: 0.2 });
    s.stroke(tri, { closed: true, w: 1 });
    s.circle(a + step, y + h * 0.78, h * 0.08, { w: 0.9 });
  }
}

/** A red Bihari sinhora (the lacquered box for sindoor) with its domed lid. */
function sinhora(iso: Iso, a: number, b: number, z: number) {
  iso.cyl(a, b, z, 0.018, 0.03, WHITE, { r2: 0.022, color: MITHILA.red });
  iso.cyl(a, b, z + 0.03, 0.022, 0.016, WHITE, { r2: 0.008, color: MITHILA.red });
  iso.at([a, b, z + 0.046], (s, [x, y], u) => s.blob(x, y - 0.006 * u, 0.006 * u, 0.008 * u, tint(GOLD), { w: 1, mask: true }));
}

/** A round garland of roses and jasmine, seen lying in a tray. */
function varmalaRing(s: Sketch, x: number, y: number, rx: number, ry: number, mask: boolean) {
  for (let k = 0; k < 22; k++) {
    const a = (k / 22) * Math.PI * 2;
    s.blob(x + Math.cos(a) * rx, y + Math.sin(a) * ry, rx * 0.14, rx * 0.12, tint(k % 3 === 0 ? "#fffaf0" : k % 3 === 1 ? "#e85d75" : MARIGOLD[0]), { w: 1, mask });
  }
}

/** A varmala hung on a wall from a nail: a long loop of roses, jasmine and marigolds. */
function hangingGarland(s: Sketch, x: number, top: number, w: number, h: number) {
  const colors = ["#e85d75", "#fffaf0", MARIGOLD[0]];
  s.circle(x, top, 0.006, { w: 1.2 });
  const n = 26;
  for (let k = 0; k <= n; k++) {
    const t = (k / n) * Math.PI * 2;
    const px = x + Math.sin(t) * w * 0.5;
    const py = top + 0.02 + (1 - Math.cos(t)) * 0.5 * h;
    s.blob(px, py, 0.012, 0.011, tint(colors[k % 3]), { w: 1 });
  }
  // a tassel at the bottom
  for (const dx of [-0.01, 0, 0.01]) s.line(x, top + h + 0.03, x + dx, top + h + 0.07, { w: 1.1 });
  s.blob(x, top + h + 0.03, 0.01, 0.01, tint(GOLD), { w: 1.1 });
}

/** A sofa or throne seat with a rounded back. */
function throne(iso: Iso, a: number, b0: number, z: number, w: number, color: string) {
  iso.box(a + 0.015, b0, z, 0.15, w, 0.1, WHITE, { color: GOLD });
  iso.box(a + 0.02, b0 + 0.01, z + 0.1, 0.13, w - 0.02, 0.025, WHITE, { color });
  iso.box(a, b0 - 0.005, z, 0.03, w + 0.01, 0.28, WHITE, { color: GOLD });
  iso.at([a + 0.015, b0 + w / 2, z + 0.28], (s, [x, y], u) => {
    const crest: Pt[] = s.ellipsePts(x, y + 0.01 * u, w * 0.36 * u, 0.09 * u, Math.PI, Math.PI * 2, 14);
    s.shape(crest, tint(GOLD), { mask: true, w: 1.6 });
  });
}

const ENG = { wall: "#fde7ec", floor: "#f8eee6", accent: "#f7b9c8", sofa: "#f3c6d0", velvet: "#d9435c", wood: "#e2c49a", brass: "#f0cf6e" };

const engagement: Room = {
  name: "engagement",
  mood: ev("engagement").tagline,
  left(s) {
    wash(s, ENG.wall);
    toran(s, 0.0, 1.0, 0.04);
    laris(s, [0.05, 0.1, 0.9, 0.95], 0.05, 0.5);
    // the phulkari backdrop behind the couple's seat, with two rings on a sign
    phulkari(s, 0.24, 0.18, 0.52, 0.58, 4);
    garland(s, 0.24, 0.76, 0.17, 0.05, 0.012);
    const sign = s.ellipsePts(0.5, 0.38, 0.1, 0.075);
    s.sticker(sign, 3, 0.2, tint("#fffaf0"));
    s.stroke(sign, { closed: true, w: 1.8 });
    s.circle(0.48, 0.37, 0.026, { w: 2 });
    s.circle(0.52, 0.37, 0.026, { w: 2 });
    s.blob(0.48, 0.342, 0.007, 0.006, tint("#cfe6f2"), { w: 1 });
    s.text(WEDDING.initials, 0.5, 0.425, 0.03);
    // Madhubani lotuses either side
    lotus(s, 0.13, 0.72, 0.05);
    lotus(s, 0.87, 0.72, 0.05);
  },
  right(s) {
    wash(s, ENG.wall);
    mithilaBand(s, 0.0, 1.0, 0.03);
    inviteCard(s, ev("engagement"), 0.28, 0.16, 0.44, 0.46, ENG.accent);
    // a pair of Madhubani fish facing each other: the Mithila sign of a good marriage
    mithilaFish(s, 0.4, 0.78, 0.16, 1);
    mithilaFish(s, 0.6, 0.78, 0.16, -1);
    lotus(s, 0.5, 0.72, 0.035);
  },
  floor(s) {
    if (look.color) s.washAll(tint(ENG.floor), 1);
    tiles(s, 7, 0.35);
    // a rangoli of rose and marigold petals
    const [cx, cy] = F(0.68, 0.62);
    for (const [r, n, c] of [
      [0.13, 28, "#e85d75"],
      [0.1, 22, MARIGOLD[1]],
      [0.07, 16, "#fffaf0"],
      [0.04, 10, MARIGOLD[0]],
    ] as const)
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const p = s.ellipsePts(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.5, 0.01, 0.007);
        s.sticker(p, 0.5, 0, tint(c));
        s.stroke(p, { closed: true, w: 1 });
      }
    s.stroke(s.ellipsePts(cx, cy, 0.155, 0.08), { closed: true, w: 1.3 });
    s.shadow([F(0.04, 0.34), F(0.22, 0.34), F(0.22, 0.66), F(0.04, 0.66)], 0.22, 14);
    s.shadow([F(0.3, 0.4), F(0.44, 0.4), F(0.44, 0.6), F(0.3, 0.6)], 0.2, 12);
    footShadows(s, ENG_CROWD);
    petals(s, 40, ["#e85d75", MARIGOLD[0], MARIGOLD[1]]);
  },
  popups: isoLayers([
    (iso) => {
      // a kalash in the corner
      iso.cyl(0.1, 0.1, 0, 0.045, 0.1, WHITE, { r2: 0.03, color: ENG.brass });
      iso.at([0.1, 0.1, 0.1], (s, [x, y], u) => {
        for (const r of [-0.9, -0.3, 0.3, 0.9]) almondLeaf(s, x + r * 0.02 * u, y - 0.018 * u, 0.022 * u, r, LEAF, true);
        s.blob(x, y - 0.03 * u, 0.02 * u, 0.02 * u, tint("#c9a27a"), { w: 1.3, mask: true });
      });
      // the couple's loveseat against the phulkari
      iso.box(0.04, 0.36, 0, 0.16, 0.28, 0.12, WHITE, { color: ENG.sofa });
      iso.box(0.03, 0.34, 0.12, 0.05, 0.32, 0.2, WHITE, { color: ENG.velvet });
      iso.box(0.04, 0.33, 0, 0.16, 0.04, 0.19, WHITE, { color: GOLD });
      iso.box(0.04, 0.64, 0, 0.16, 0.04, 0.19, WHITE, { color: GOLD });
      iso.box(0.08, 0.39, 0.12, 0.05, 0.1, 0.08, WHITE, { color: MARIGOLD[1] });
      iso.box(0.08, 0.53, 0.12, 0.05, 0.1, 0.08, WHITE, { color: ENG.accent });
    },
    (iso) => {
      // a low chowki with the ring box, a thaal of laddoos and a coconut in red cloth
      iso.box(0.3, 0.38, 0, 0.14, 0.24, 0.09, WHITE, { color: ENG.wood });
      // ring box: an open heart-shaped box with two rings
      iso.box(0.33, 0.42, 0.09, 0.06, 0.06, 0.025, WHITE, { color: ENG.velvet });
      iso.at([0.36, 0.45, 0.115], (s, [x, y], u) => {
        s.stroke(s.ellipsePts(x - 0.008 * u, y - 0.012 * u, 0.01 * u, 0.012 * u), { closed: true, w: 1.6, mask: true });
        s.stroke(s.ellipsePts(x + 0.008 * u, y - 0.012 * u, 0.01 * u, 0.012 * u), { closed: true, w: 1.6, mask: true });
        s.blob(x - 0.008 * u, y - 0.026 * u, 0.004 * u, 0.004 * u, tint("#cfe6f2"), { w: 1, mask: true });
        if (look.color) s.glow(x, y - 0.02 * u, 0.04 * u, "#fff6c8", 0.5);
      });
      iso.cyl(0.37, 0.55, 0.09, 0.05, 0.012, WHITE, { color: ENG.brass });
      iso.at([0.37, 0.55, 0.102], (s, [x, y], u) => {
        for (const [dx, dy] of [
          [-0.018, 0],
          [0.018, 0],
          [0, -0.008],
          [-0.009, -0.02],
          [0.009, -0.02],
          [0, -0.032],
        ])
          s.blob(x + dx * u, y + dy * u, 0.011 * u, 0.011 * u, tint(MARIGOLD[1]), { w: 1.1, mask: true });
      });
      // a bamboo dala of fruit, as Bihari families bring to the chheka
      iso.cyl(0.52, 0.12, 0, 0.07, 0.035, WHITE, { r2: 0.09, color: "#e9cf98" });
      iso.at([0.52, 0.12, 0.035], (s, [x, y], u) => {
        for (const [dx, dy, c] of [
          [-0.04, -0.01, "#f2c94c"],
          [0.0, -0.02, "#e85d5d"],
          [0.04, -0.01, "#9bd27a"],
          [-0.02, -0.035, "#f08a3c"],
          [0.02, -0.04, "#e85d5d"],
        ] as const)
          s.blob(x + dx * u, y + dy * u, 0.02 * u, 0.018 * u, tint(c), { w: 1.2, mask: true });
      });
    },
    (iso) => people(iso, ENG_CROWD),
  ]),
};

const VAR = { wall: "#fbe4e2", floor: "#f7ede1", accent: "#f9c6da", stage: "#e8b4a8", carpet: "#d9435c", seat: "#d9435c", drape: "#f08bb6", drape2: "#f7d98a" };

/** A wall of flowers in an arch behind the stage. */
function flowerWall(s: Sketch, x0: number, x1: number, top: number, bottom: number) {
  const cx = (x0 + x1) / 2;
  const rx = (x1 - x0) / 2;
  const cyArc = top + rx * 0.7;
  const arch: Pt[] = [[x0, bottom], ...s.ellipsePts(cx, cyArc, rx, rx * 0.7, Math.PI, Math.PI * 2, 24), [x1, bottom]];
  s.sticker(arch, 5, 0.2, tint("#fff4f0"));
  s.stroke(arch, { closed: true, w: 2.4 });
  const colors = ["#e85d75", "#fffaf0", MARIGOLD[0], "#f6b7c6"];
  let k = 0;
  for (let y = top + 0.04; y < bottom - 0.02; y += 0.045)
    for (let x = x0 + 0.03 + ((Math.round(y * 100) % 2) * 0.02); x < x1 - 0.02; x += 0.045) {
      const inside = y > cyArc || Math.pow((x - cx) / (rx - 0.03), 2) + Math.pow((y - cyArc) / (rx * 0.7 - 0.03), 2) < 1;
      if (inside) flower(s, x, y, 0.011, colors[k++ % colors.length]);
    }
  // the couple's initials on a round sign in the middle
  const sign = s.ellipsePts(cx, top + 0.16, 0.085, 0.065);
  s.sticker(sign, 3, 0.2, tint("#fffaf0"));
  s.stroke(sign, { closed: true, w: 1.8 });
  s.text(WEDDING.initials, cx, top + 0.16, 0.045);
}

const varmala: Room = {
  name: "varmala",
  mood: ev("varmala").tagline,
  left(s) {
    wash(s, VAR.wall);
    swags(s, 0.0, 1.0, 0.04, 5, VAR.drape);
    drapePanel(s, 0.06, 0.06, 0.1, VAR.drape2);
    drapePanel(s, 0.84, 0.06, 0.1, VAR.drape2);
    flowerWall(s, 0.22, 0.78, 0.16, 0.98);
  },
  right(s) {
    wash(s, VAR.wall);
    swags(s, 0.0, 1.0, 0.04, 5, VAR.drape);
    inviteCard(s, ev("varmala"), 0.28, 0.16, 0.44, 0.46, VAR.accent);
    // the two garlands, hung up and waiting
    hangingGarland(s, 0.14, 0.1, 0.075, 0.3);
    hangingGarland(s, 0.86, 0.1, 0.075, 0.3);
    // a pair of fish under the card
    mithilaFish(s, 0.42, 0.72, 0.13, 1);
    mithilaFish(s, 0.58, 0.72, 0.13, -1);
  },
  floor(s) {
    if (look.color) s.washAll(tint(VAR.floor), 1);
    tiles(s, 6, 0.35);
    // a red aisle up to the stage, edged with petals
    const run = [F(0.34, 0.42), F(1.0, 0.42), F(1.0, 0.58), F(0.34, 0.58)];
    s.sticker(run, 2, 0.1, tint(VAR.carpet));
    s.stroke(run, { closed: true, w: 1.6 });
    for (let a = 0.38; a < 1; a += 0.06)
      for (const b of [0.4, 0.6]) {
        const [px, py] = F(a, b);
        s.blob(px, py, 0.008, 0.006, tint(MARIGOLD[(Math.round(a * 50) + (b > 0.5 ? 1 : 0)) % 3]), { w: 1 });
      }
    s.shadow([F(0.02, 0.16), F(0.34, 0.16), F(0.34, 0.84), F(0.02, 0.84)], 0.24, 16);
    footShadows(s, VAR_CROWD);
    petals(s, 50, ["#e85d75", "#fffaf0", MARIGOLD[0]]);
  },
  popups: isoLayers([
    (iso) => {
      // the stage against the flower wall, two thrones for the couple
      iso.box(0.02, 0.18, 0, 0.3, 0.64, 0.06, WHITE, { color: VAR.stage });
      iso.box(0.03, 0.22, 0.06, 0.24, 0.56, 0.006, WHITE, { color: VAR.carpet });
      throne(iso, 0.04, 0.28, 0.066, 0.18, VAR.seat);
      throne(iso, 0.04, 0.54, 0.066, 0.18, VAR.seat);
      // the couple, garlanded
      people(iso, VAR_STAGE);
    },
    (iso) => {
      // flower pillars at the front of the stage, a brass tray with the two garlands
      iso.box(0.36, 0.3, 0, 0.12, 0.12, 0.14, WHITE, { color: GOLD });
      iso.cyl(0.42, 0.36, 0.14, 0.07, 0.012, WHITE, { color: "#f0cf6e" });
      iso.at([0.42, 0.36, 0.152], (s, [x, y], u) => {
        varmalaRing(s, x - 0.02 * u, y - 0.004 * u, 0.045 * u, 0.02 * u, true);
        varmalaRing(s, x + 0.02 * u, y - 0.014 * u, 0.045 * u, 0.02 * u, true);
      });
      sinhora(iso, 0.4, 0.4, 0.152);
    },
    (iso) => people(iso, VAR_CROWD),
  ]),
};

export const ROOMS: Room[] = [engagement, haldi, varmala, reception];

// ---------------------------------------------------------------------------
// covers

export function drawFrontCover(s: Sketch) {
  if (look.color) s.washAll(tint("#fbe9e1"), 1);
  // the page outline is the border now (house-shaped); flowers sit in its lower corners
  for (const [x, y] of [
    [0.09, 0.91],
    [0.91, 0.91],
  ])
    flower(s, x, y, 0.018, MARIGOLD[0]);
  garland(s, 0.1, 0.9, 0.06, 0.08, 0.013);
  // the two families: a pair of Mithila fish round a lotus
  mithilaFish(s, 0.4, 0.92, 0.09, 1);
  mithilaFish(s, 0.6, 0.92, 0.09, -1);
  lotus(s, 0.5, 0.9, 0.028);
  s.text(WEDDING.hosts, 0.5, 0.3, 0.035, { weight: 500 });
  s.text(WEDDING.couple[0], 0.5, 0.42, 0.11);
  s.text("&", 0.5, 0.52, 0.06, { weight: 500 });
  s.text(WEDDING.couple[1], 0.5, 0.62, 0.11);
  const first = WEDDING.events[0].start;
  const last = WEDDING.events[WEDDING.events.length - 1].start;
  s.text(`${fmtDay(first).split(" ").slice(1).join(" ")} – ${fmtDay(last).split(" ").slice(1).join(" ")} · ${WEDDING.city}`, 0.5, 0.72, 0.035, { weight: 500 });
  const g = getGuest();
  if (g) {
    s.line(0.3, 0.8, 0.7, 0.795, { w: 1.2 });
    s.text(`For ${g}`, 0.5, 0.84, 0.042);
  }
}

export function drawBackCover(s: Sketch) {
  if (look.color) s.washAll(tint("#fbe9e1"), 1);
  phulkari(s, 0.36, 0.26, 0.28, 0.16, 3);
  s.text("With love", 0.5, 0.52, 0.06, { weight: 500 });
  s.text(`${WEDDING.couple[0]} & ${WEDDING.couple[1]}`, 0.5, 0.6, 0.04, { weight: 500 });
  mithilaBand(s, 0.3, 0.7, 0.68, 0.035);
}
