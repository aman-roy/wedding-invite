// The list of surfaces to draw, shared by the page and the bake workers.

import type { Sketch } from "./sketch";
import { ROOMS, drawBackCover, drawFrontCover } from "./invite";

export type Job = { kind: "front" } | { kind: "back" } | { kind: "wall"; room: number; part: "left" | "right" | "floor" } | { kind: "pop"; room: number; j: number };

/** How a surface is drawn; the same everywhere so the page and the workers agree. */
export type Look = { font: string; wobble: number; textScale: number; guest: string };

const WALL = 1024;
const POP = 512;
const POP_CUTOUT = 1024;

export function spec(job: Job): { size: number; seed: number; full: boolean; halo: number; draw: (s: Sketch) => void } {
  switch (job.kind) {
    case "front":
      return { size: WALL, seed: 7, full: true, halo: 0, draw: drawFrontCover };
    case "back":
      return { size: WALL, seed: 8, full: true, halo: 0, draw: drawBackCover };
    case "wall": {
      const k = { left: 0, right: 1, floor: 2 }[job.part];
      return { size: WALL, seed: 100 + job.room * 10 + k, full: true, halo: 0, draw: ROOMS[job.room][job.part] };
    }
    case "pop": {
      const p = ROOMS[job.room].popups[job.j];
      return { size: p.halo ? POP_CUTOUT : POP, seed: 200 + job.room * 10 + job.j, full: false, halo: p.halo ?? 0, draw: p.draw };
    }
  }
}

/** Every room surface, in the order they're needed: the first room first. */
export function roomJobs(): Job[] {
  const out: Job[] = [];
  ROOMS.forEach((room, i) => {
    for (const part of ["right", "left", "floor"] as const) out.push({ kind: "wall", room: i, part });
    room.popups.forEach((_, j) => out.push({ kind: "pop", room: i, j }));
  });
  return out;
}
