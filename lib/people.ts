// Paper-doll people for the pop-up rooms: the couple and their guests.
//
// Each figure is drawn flat on a pop-up card, facing the reader, standing (or sitting) at a room
// point. All measurements inside a figure are in "body heights": 0 at the feet, 1 at the top of
// the head, x to the reader's right.

import type { Pt, Sketch } from "./sketch";
import type { Iso } from "./iso";
import { tint } from "./style";
import { soft } from "./rooms";

const SKIN = ["#edc09a", "#e2ad84", "#f3cfae"];
const HAIR = "#6a4f48";
const GREY = "#c9c3bf";
const GOLD = "#f0cf6e";
const PASTE = "#f6c445";
const GARLAND = ["#e85d75", "#fffaf0", "#f4a43b"];

export type Person = {
  /** Where the feet are: [along the right wall, along the left wall]. */
  at: [number, number];
  /** Floor height under the feet (a stage, a seat). */
  z?: number;
  /** Body height in room units (walls are 1 high). */
  h?: number;
  wear: "lehenga" | "saree" | "kurta" | "suit";
  top: string;
  bottom: string;
  /** Dupatta, pallu, stole or tie. */
  accent?: string;
  /** Nehru jacket over a kurta. */
  vest?: string;
  skin?: number;
  grey?: boolean;
  head?: "bun" | "veil" | "plait" | "short" | "turban";
  /** Turban colour. */
  hat?: string;
  /** Where the hands are (reader's left, reader's right); null leaves the arm by the side. */
  arms?: [Pt | null, Pt | null];
  /** Something in a hand: 0 = reader's left, 1 = right. */
  hold?: [0 | 1, "bowl" | "glass" | "petals"];
  child?: boolean;
  sitting?: boolean;
  bride?: boolean;
  groom?: boolean;
  garland?: boolean;
  stole?: boolean;
  moustache?: boolean;
  /** Smears of haldi on the cheeks and arms. */
  haldi?: boolean;
  /** Carries a dhol on a strap and plays it. */
  dhol?: boolean;
};

/** Draw one person on a pop-up card. Call back to front: later figures cover earlier ones. */
export function person(iso: Iso, p: Person) {
  const h = p.h ?? (p.child ? 0.25 : 0.42);
  const z = p.z ?? 0;
  const [a, b] = p.at;
  // tell the card how much room the figure needs (iso.at only measures the anchor)
  const d = (h * 0.34) / Math.SQRT2;
  iso.p([a + d, b - d, z]);
  iso.p([a - d, b + d, z + h * 1.15]);

  iso.at([a, b, z], (s, [x, y], u) => {
    const sc = h * u;
    const woman = p.wear === "lehenga" || p.wear === "saree";
    const hr = p.child ? 0.145 : 0.105; // head radius
    const hy = 1 - hr; // head centre
    const chin = 1 - 2 * hr;
    const ys = chin - 0.022; // shoulders
    const sw = p.child ? 0.135 : woman ? 0.115 : 0.128; // half shoulder width
    const yw = ys * 0.63; // waist
    const drop = p.sitting ? yw - 0.13 : 0; // a sitting figure rests on its lap
    const skin = SKIN[(p.skin ?? 0) % SKIN.length];
    const hair = p.grey ? GREY : HAIR;

    const P = ([dx, dy]: Pt): Pt => [x + dx * sc, y - (dy - drop) * sc];
    const map = (pts: Pt[]) => pts.map(P);
    /** Opaque paper shape with a pen outline. */
    const part = (pts: Pt[], c: string, w = 1.5) => {
      const q = map(pts);
      s.solid(q, tint(c));
      s.stroke(q, { closed: true, w, mask: true, overshoot: 0 });
    };
    const pen = (pts: Pt[], w = 1, alpha = 0.8) => s.stroke(map(pts), { w, alpha, overshoot: 0 });
    const arc = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = Math.PI * 2, n = 18): Pt[] =>
      Array.from({ length: n + 1 }, (_, i) => {
        const t = a0 + ((a1 - a0) * i) / n;
        return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry] as Pt;
      });
    const dot = (cx: number, cy: number, r: number, c: string, w = 0.9) => {
      const q = map(arc(cx, cy, r, r, 0, Math.PI * 2, 10));
      s.solid(q, tint(c));
      s.stroke(q, { closed: true, w, mask: true, overshoot: 0 });
    };
    /** Flat colour without an outline (blush, haldi). */
    const dab = (cx: number, cy: number, rx: number, ry: number, c: string, alpha = 0.7) => s.fill(map(arc(cx, cy, rx, ry, 0, Math.PI * 2, 10)), tint(c), { alpha, jitter: 0 });

    // --- behind the body ---------------------------------------------------
    if (p.head === "veil") {
      const c = p.accent ?? p.top;
      part(
        soft(
          [
            [-hr * 1.3, hy + hr * 0.5],
            [0, hy + hr * 1.32],
            [hr * 1.3, hy + hr * 0.5],
            [sw + 0.045, ys - 0.04],
            [sw + 0.075, yw - 0.1],
            [-(sw + 0.075), yw - 0.1],
            [-(sw + 0.045), ys - 0.04],
          ],
          2,
        ),
        c,
      );
    }
    if (p.wear === "saree") {
      // the pallu falling down the back from the reader's right shoulder
      part(
        [
          [sw - 0.03, ys],
          [sw + 0.05, ys - 0.03],
          [sw + 0.085, yw - 0.16],
          [sw + 0.01, yw - 0.18],
        ],
        p.accent ?? p.bottom,
      );
    }
    if (p.child && woman) {
      // two little plaits
      for (const sg of [-1, 1]) dot(sg * hr * 1.05, hy - hr * 0.75, hr * 0.26, hair);
    }

    // --- legs or skirt -----------------------------------------------------
    if (woman) {
      const half = p.wear === "lehenga" ? 0.215 : 0.14;
      if (p.sitting) {
        part(
          soft(
            [
              [-0.09, yw + 0.01],
              [0.09, yw + 0.01],
              [0.2, yw - 0.1],
              [0.19, yw - 0.36],
              [0, yw - 0.4],
              [-0.19, yw - 0.36],
              [-0.2, yw - 0.1],
            ],
            2,
          ),
          p.bottom,
        );
        pen(
          [
            [-0.17, yw - 0.31],
            [0, yw - 0.345],
            [0.17, yw - 0.31],
          ],
          1,
        );
        for (const sx of [-0.07, 0.07])
          pen(
            [
              [sx * 0.5, yw - 0.08],
              [sx * 1.3, yw - 0.3],
            ],
            0.9,
            0.6,
          );
      } else {
        const skirt: Pt[] = [
          [-0.082, yw + 0.01],
          [0.082, yw + 0.01],
          [half * 0.8, yw * 0.45],
          [half, 0.035],
          [half * 0.5, 0],
          [-half * 0.5, 0],
          [-half, 0.035],
          [-half * 0.8, yw * 0.45],
        ];
        part(soft(skirt, 2), p.bottom);
        // a border along the hem, and a few folds
        pen(
          [
            [-half * 0.88, 0.075],
            [-half * 0.45, 0.048],
            [half * 0.45, 0.048],
            [half * 0.88, 0.075],
          ],
          1,
        );
        if (p.wear === "lehenga") {
          for (const sx of [-1, 1])
            pen(
              [
                [sx * 0.03, yw - 0.05],
                [sx * half * 0.5, 0.09],
              ],
              0.9,
              0.55,
            );
          for (let k = -2; k <= 2; k++) dab(k * half * 0.36, 0.105 - Math.abs(k) * 0.006, 0.011, 0.011, GOLD, 0.9);
        } else {
          // saree pleats fanning out at the front
          for (const sx of [-0.03, 0, 0.03])
            pen(
              [
                [sx * 0.4 - 0.02, yw - 0.04],
                [sx * 1.6 - 0.03, 0.06],
              ],
              0.9,
              0.6,
            );
        }
      }
    } else {
      const top = p.wear === "suit" ? ys * 0.5 : ys * 0.4;
      for (const sg of [-1, 1]) {
        // shoes first, then the leg over them
        part(arc(sg * 0.062, 0.018, 0.042, 0.02, 0, Math.PI * 2, 10), p.wear === "suit" ? "#7a6a66" : "#c9a27a", 1.2);
        part(
          [
            [sg * 0.008, top],
            [sg * 0.105, top],
            [sg * 0.085, 0.03],
            [sg * 0.03, 0.03],
          ],
          p.bottom,
        );
      }
    }

    // --- torso -------------------------------------------------------------
    if (woman) {
      part(
        [
          [-sw, ys],
          [sw, ys],
          [0.085, yw],
          [-0.085, yw],
        ],
        p.top,
      );
      if (p.wear === "saree") {
        // the pallu across the front, up to the reader's right shoulder
        part(
          [
            [sw, ys],
            [sw - 0.085, ys],
            [-0.085, yw + 0.05],
            [-0.085, yw - 0.02],
            [0.085, yw + 0.02],
          ],
          p.accent ?? p.bottom,
        );
      } else if (p.accent && p.head !== "veil") {
        // a dupatta worn as a sash
        part(
          [
            [-sw, ys],
            [-sw + 0.075, ys],
            [0.085, yw + 0.05],
            [0.085, yw - 0.02],
            [0.02, yw - 0.02],
          ],
          p.accent,
        );
      }
    } else if (p.wear === "suit") {
      const hem = ys * 0.48;
      part(
        [
          [-sw, ys],
          [sw, ys],
          [0.125, hem],
          [-0.125, hem],
        ],
        p.top,
      );
      // shirt front, lapels and a tie
      part(
        [
          [-0.05, ys],
          [0.05, ys],
          [0, ys - 0.15],
        ],
        "#fffaf0",
        1.2,
      );
      part(
        [
          [-0.014, ys - 0.012],
          [0.014, ys - 0.012],
          [0.02, ys - 0.1],
          [0, ys - 0.125],
          [-0.02, ys - 0.1],
        ],
        p.accent ?? "#d9435c",
        1,
      );
      pen(
        [
          [0, ys - 0.15],
          [0, hem + 0.01],
        ],
        1,
      );
      dot(0.012, ys - 0.2, 0.007, GOLD, 0.8);
    } else {
      const hem = ys * 0.36;
      part(
        [
          [-sw, ys],
          [sw, ys],
          [0.135, hem],
          [-0.135, hem],
        ],
        p.top,
      );
      if (p.vest) {
        part(
          [
            [-sw * 0.96, ys],
            [sw * 0.96, ys],
            [0.118, ys * 0.58],
            [-0.118, ys * 0.58],
          ],
          p.vest,
        );
      }
      pen(
        [
          [0, ys - 0.03],
          [0, p.vest ? ys * 0.58 : ys * 0.62],
        ],
        1,
      );
      for (let k = 0; k < 3; k++) dot(0, ys - 0.07 - k * 0.055, 0.007, GOLD, 0.8);
      if (p.stole) {
        // a stole hanging from the reader's left shoulder
        const c = p.accent ?? "#d9435c";
        part(
          [
            [-sw + 0.005, ys],
            [-sw + 0.07, ys],
            [-sw + 0.085, hem + 0.02],
            [-sw + 0.02, hem + 0.02],
          ],
          c,
        );
        for (const k of [0.03, 0.045, 0.06, 0.075]) pen([[-sw + k, hem + 0.02], [-sw + k, hem - 0.015]], 0.9);
      }
    }

    // --- the neck, and a necklace or garland --------------------------------
    part(
      [
        [-0.034, chin + 0.04],
        [0.034, chin + 0.04],
        [0.05, ys],
        [0, ys - (woman ? 0.05 : 0.035)],
        [-0.05, ys],
      ],
      skin,
      1.2,
    );
    if (woman && !p.child) pen(arc(0, ys - 0.012, 0.055, 0.05, Math.PI * 1.08, Math.PI * 1.92, 8), 1.6, 0.9);
    if (p.garland) {
      const n = 15;
      for (let k = 0; k <= n; k++) {
        const t = (k / n) * Math.PI;
        dot(Math.cos(t) * 0.078, ys - 0.005 - Math.pow(Math.sin(t), 0.75) * (ys - yw + 0.07), 0.021, GARLAND[k % 3], 0.9);
      }
    }

    // --- a dhol on a strap ---------------------------------------------------
    const dc = yw + 0.0;
    if (p.dhol) {
      pen([[-sw * 0.7, ys], [-0.11, dc + 0.07]], 1.6, 1);
      pen([[sw * 0.7, ys], [0.11, dc + 0.07]], 1.6, 1);
      part(
        soft(
          [
            [-0.17, dc + 0.065],
            [0, dc + 0.1],
            [0.17, dc + 0.065],
            [0.17, dc - 0.065],
            [0, dc - 0.1],
            [-0.17, dc - 0.065],
          ],
          2,
        ),
        "#d9435c",
      );
      const zig: Pt[] = [];
      for (let k = 0; k <= 8; k++) zig.push([-0.12 + k * 0.03, dc + (k % 2 ? 0.06 : -0.06)]);
      pen(zig, 1, 0.9);
      for (const sg of [-1, 1]) part(arc(sg * 0.155, dc, 0.03, 0.07, 0, Math.PI * 2, 12), "#fff3dc", 1.3);
    }

    // --- arms ----------------------------------------------------------------
    const hands: Pt[] = [];
    for (const sg of [-1, 1]) {
      const given = p.arms?.[sg < 0 ? 0 : 1];
      const hand: Pt = p.dhol ? [sg * 0.235, dc + 0.1] : (given ?? [sg * (sw + 0.045), yw - 0.07]);
      hands.push(hand);
      const sh: Pt = [sg * sw * 0.86, ys - 0.03];
      const mx = (sh[0] + hand[0]) / 2;
      const my = (sh[1] + hand[1]) / 2;
      // bend the elbow outwards and a little down
      const el: Pt = [mx + sg * 0.035, my - 0.025];
      const seg = (p0: Pt, p1: Pt): Pt => {
        const dx = p1[0] - p0[0];
        const dy = p1[1] - p0[1];
        const l = Math.hypot(dx, dy) || 1;
        return [-dy / l, dx / l];
      };
      const n1 = seg(sh, el);
      const n2 = seg(el, hand);
      const nm: Pt = [(n1[0] + n2[0]) / 2, (n1[1] + n2[1]) / 2];
      const off = (q: Pt, n: Pt, w: number): Pt => [q[0] + n[0] * w, q[1] + n[1] * w];
      const wa = 0.03;
      const wh = 0.021;
      const limb = [off(sh, n1, wa), off(el, nm, wa * 0.85), off(hand, n2, wh), off(hand, n2, -wh), off(el, nm, -wa * 0.85), off(sh, n1, -wa)];
      part(limb, woman ? skin : p.wear === "kurta" || p.wear === "suit" ? p.top : skin, 1.3);
      if (woman) {
        // a short sleeve, and bangles
        part([off(sh, n1, wa * 1.15), off([(sh[0] + el[0]) / 2, (sh[1] + el[1]) / 2], n1, wa * 1.05), off([(sh[0] + el[0]) / 2, (sh[1] + el[1]) / 2], n1, -wa * 1.05), off(sh, n1, -wa * 1.15)], p.top, 1.2);
        if (!p.child) {
          const w1: Pt = [el[0] + (hand[0] - el[0]) * 0.62, el[1] + (hand[1] - el[1]) * 0.62];
          const w2: Pt = [el[0] + (hand[0] - el[0]) * 0.76, el[1] + (hand[1] - el[1]) * 0.76];
          for (const q of [w1, w2]) pen([off(q, n2, wh * 1.1), off(q, n2, -wh * 1.1)], 1.5, 1);
        }
      }
      dot(hand[0], hand[1], 0.026, skin, 1.2);
      if (p.haldi) dab(hand[0], hand[1], 0.02, 0.02, PASTE, 0.95);
      if (p.haldi && woman) dab(el[0], el[1], 0.018, 0.014, PASTE, 0.9);
      if (p.dhol)
        // a stick in each hand, striking the skin
        pen([hand, [sg * 0.175, dc + 0.02]], 1.8, 1);
    }

    // --- something in a hand --------------------------------------------------
    if (p.hold) {
      const [hx, hy0] = hands[p.hold[0]];
      const kind = p.hold[1];
      if (kind === "bowl") {
        part([[hx - 0.05, hy0 + 0.06], ...arc(hx, hy0 + 0.06, 0.05, 0.045, Math.PI, Math.PI * 2, 10)], GOLD, 1.3);
        part(arc(hx, hy0 + 0.06, 0.05, 0.014, 0, Math.PI * 2, 12), PASTE, 1.1);
      } else if (kind === "glass") {
        pen([[hx, hy0 + 0.01], [hx, hy0 + 0.06]], 1.3, 1);
        part(
          [
            [hx - 0.022, hy0 + 0.13],
            [hx + 0.022, hy0 + 0.13],
            [hx + 0.008, hy0 + 0.055],
            [hx - 0.008, hy0 + 0.055],
          ],
          "#f5e3b0",
          1.2,
        );
      } else {
        const sgn = p.hold[0] === 0 ? -1 : 1;
        const spots: Pt[] = [
          [0.0, 0.06],
          [0.045, 0.085],
          [-0.03, 0.105],
          [0.02, 0.135],
          [0.075, 0.125],
        ];
        spots.forEach(([dx, dy], k) => dot(hx + dx * sgn, hy0 + dy, 0.014, GARLAND[k % 3], 0.9));
      }
    }

    // --- head ------------------------------------------------------------------
    if (p.head === "bun") dot(0, hy + hr * 1.12, hr * 0.42, hair, 1.2);
    part(arc(0, hy, hr, hr * 1.04, 0, Math.PI * 2, 22), skin, 1.5);
    if (p.head === "turban") {
      const c = p.hat ?? "#d9435c";
      part(
        soft(
          [
            [-hr * 1.14, hy + hr * 0.22],
            [-hr * 1.16, hy + hr * 0.95],
            [-hr * 0.4, hy + hr * 1.5],
            [hr * 0.55, hy + hr * 1.48],
            [hr * 1.18, hy + hr * 0.9],
            [hr * 1.14, hy + hr * 0.22],
            [hr * 0.5, hy + hr * 0.42],
            [0, hy + hr * 0.66],
            [-hr * 0.5, hy + hr * 0.42],
          ],
          2,
        ),
        c,
      );
      pen([[0, hy + hr * 0.62], [-hr * 0.85, hy + hr * 1.12]], 1, 0.75);
      pen([[0, hy + hr * 0.62], [hr * 0.85, hy + hr * 1.1]], 1, 0.75);
      pen([[-hr * 0.2, hy + hr * 0.95], [hr * 0.35, hy + hr * 1.42]], 1, 0.6);
      if (p.groom) {
        // a kalgi: a jewel with a little plume
        part(
          soft(
            [
              [-hr * 0.1, hy + hr * 0.95],
              [hr * 0.1, hy + hr * 0.95],
              [hr * 0.16, hy + hr * 1.55],
              [0, hy + hr * 1.8],
              [-hr * 0.16, hy + hr * 1.55],
            ],
            2,
          ),
          "#fffaf0",
          1.1,
        );
        dot(0, hy + hr * 0.86, hr * 0.15, GOLD, 1);
      }
    } else {
      // hair: a centre parting for women, a side-swept fringe for men
      const crown = arc(0, hy, hr * 1.07, hr * 1.12, -0.12, Math.PI + 0.12, 14);
      const line: Pt[] = woman
        ? [
            [-hr * 0.9, hy + hr * 0.02],
            [-hr * 0.5, hy + hr * 0.5],
            [0, hy + hr * 0.74],
            [hr * 0.5, hy + hr * 0.5],
            [hr * 0.9, hy + hr * 0.02],
          ]
        : [
            [-hr * 0.93, hy + hr * 0.12],
            [-hr * 0.55, hy + hr * 0.52],
            [hr * 0.3, hy + hr * 0.62],
            [hr * 0.93, hy + hr * 0.12],
          ];
      part([...crown, ...line], hair, 1.3);
      if (p.head === "bun" && !p.grey) for (const k of [-1, 0, 1]) dot(k * hr * 0.3, hy + hr * 1.02 - Math.abs(k) * hr * 0.06, hr * 0.13, "#fffaf0", 0.8);
      if (p.head === "plait") {
        for (let k = 0; k < 5; k++) dot(-hr * 0.95 - k * 0.004, hy - hr * 0.55 - k * hr * 0.42, hr * 0.24 - k * 0.002, hair, 1);
      }
    }
    // the face: two eyes, a smile, a little blush
    for (const sg of [-1, 1]) {
      const q = map(arc(sg * hr * 0.38, hy - hr * 0.12, hr * 0.075, hr * 0.095, 0, Math.PI * 2, 8));
      s.fill(q, tint("#4a3530"), { alpha: 1, jitter: 0 });
      dab(sg * hr * 0.58, hy - hr * 0.42, hr * 0.2, hr * 0.14, p.haldi ? PASTE : "#f29a8e", p.haldi ? 0.95 : 0.5);
    }
    pen(arc(0, hy - hr * 0.36, hr * 0.26, hr * 0.2, Math.PI * 1.12, Math.PI * 1.88, 6), 1.2, 1);
    if (p.moustache) pen(arc(0, hy - hr * 0.48, hr * 0.3, hr * 0.16, Math.PI * 0.1, Math.PI * 0.9, 6), 1.8, 1);
    if (woman && !p.child) dot(0, hy + hr * 0.3, hr * 0.065, "#d9435c", 0.7);
    if (p.bride) {
      // maang tikka and earrings
      pen([[0, hy + hr * 0.95], [0, hy + hr * 0.58]], 1.1, 1);
      dot(0, hy + hr * 0.55, hr * 0.11, GOLD, 0.9);
      for (const sg of [-1, 1]) dot(sg * hr * 1.0, hy - hr * 0.42, hr * 0.11, GOLD, 0.9);
    }
  });
}

/** Draw a group, the people furthest from the reader first. */
export function people(iso: Iso, list: Person[]) {
  [...list].sort((p, q) => p.at[0] + p.at[1] - (q.at[0] + q.at[1])).forEach((p) => person(iso, p));
}
