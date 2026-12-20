import * as THREE from "three";
import { bakeData, type Baked } from "./sketch";
import { ROOMS } from "./invite";
import { look } from "./style";
import { setGuest } from "./wedding";
import { roomJobs, spec, type Job, type Look } from "./jobs";

export type RoomTextures = { left: THREE.Texture; right: THREE.Texture; floor: THREE.Texture; popups: THREE.Texture[] };
export type BookTextures = { rooms: RoomTextures[]; front: THREE.Texture; back: THREE.Texture };

/** A 1×1 stand-in until the real drawing arrives: plain paper for walls, nothing for pop-ups. */
function placeholder(paper: boolean) {
  const tex = new THREE.DataTexture(new Uint8Array(paper ? [255, 255, 255, 128] : [0, 0, 0, 0]), 1, 1, THREE.RGBAFormat);
  tex.userData.marks = {};
  tex.needsUpdate = true;
  return tex;
}

/** Every surface of the book as an empty texture, filled in as each drawing is ready. */
export function emptyTextures(): BookTextures {
  return {
    rooms: ROOMS.map((room) => ({ left: placeholder(true), right: placeholder(true), floor: placeholder(true), popups: room.popups.map(() => placeholder(false)) })),
    front: placeholder(true),
    back: placeholder(true),
  };
}

function texOf(t: BookTextures, job: Job): THREE.Texture {
  if (job.kind === "front") return t.front;
  if (job.kind === "back") return t.back;
  if (job.kind === "wall") return t.rooms[job.room][job.part];
  return t.rooms[job.room].popups[job.j];
}

function fill(tex: THREE.Texture, b: Baked) {
  tex.dispose(); // the size changes, so let the renderer allocate it afresh
  tex.image = { data: b.data, width: b.size, height: b.size };
  tex.userData.marks = b.marks;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
}

function bakeHere(t: BookTextures, job: Job, lk: Look) {
  const s = spec(job);
  fill(texOf(t, job), bakeData(s.size, s.seed, lk.font, s.full, s.draw, s.halo));
}

function applyLook(lk: Look) {
  look.pen = "sketchy";
  look.color = true;
  look.wobble = lk.wobble;
  look.textScale = lk.textScale;
  setGuest(lk.guest);
}

/** Draw the two covers now (they're all you see until the book opens). */
export function bakeCovers(t: BookTextures, lk: Look) {
  applyLook(lk);
  bakeHere(t, { kind: "front" }, lk);
  bakeHere(t, { kind: "back" }, lk);
}

/** The font files the page already loaded, so the workers can letter with the same face. */
function fontFiles(family: string) {
  const out: { family: string; weight: string; url: string }[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    for (const r of Array.from(rules)) {
      if (!(r instanceof CSSFontFaceRule)) continue;
      const fam = r.style.getPropertyValue("font-family").replace(/["']/g, "").trim();
      const weight = r.style.getPropertyValue("font-weight").trim();
      const m = r.style.getPropertyValue("src").match(/url\(["']?([^"')]+)["']?\)/);
      if (fam === family && m && /-latin-\d+-normal/.test(m[1]) && (weight === "500" || weight === "700")) out.push({ family, weight, url: new URL(m[1], sheet.href ?? location.href).href });
    }
  }
  return out;
}

/**
 * Draw every room, in parallel workers where the browser allows, else here a piece at a time.
 * Calls onDone once everything is in place.
 */
export function bakeRooms(t: BookTextures, lk: Look, family: string, onDone: () => void) {
  const queue = roomJobs();
  const total = queue.length;
  let done = 0;
  let cancelled = false;
  const finish = () => {
    if (++done === total && !cancelled) onDone();
  };

  // fallback: one surface per tick on this thread
  const local = () => {
    const next = () => {
      if (cancelled) return;
      const job = queue.shift();
      if (!job) return;
      bakeHere(t, job, lk);
      finish();
      setTimeout(next, 0);
    };
    applyLook(lk);
    setTimeout(next, 0);
  };

  const fonts = fontFiles(family);
  const canWork = typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined" && fonts.length > 0;
  if (!canWork) {
    local();
    return () => (cancelled = true);
  }

  const n = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1));
  const workers: Worker[] = [];
  const jobs = new Map<number, Job>();
  let ids = 0;
  let failed = false;
  const fail = () => {
    if (failed) return;
    failed = true;
    workers.forEach((w) => w.terminate());
    for (const j of jobs.values()) queue.unshift(j);
    jobs.clear();
    local();
  };
  const feed = (w: Worker) => {
    const job = queue.shift();
    if (!job) return;
    const id = ids++;
    jobs.set(id, job);
    w.postMessage({ job, id });
  };
  for (let i = 0; i < n; i++) {
    let w: Worker;
    try {
      w = new Worker(new URL("./bake.worker.ts", import.meta.url), { type: "module" });
    } catch {
      fail();
      break;
    }
    workers.push(w);
    w.onerror = fail;
    w.onmessage = (e: MessageEvent<Baked & { id: number; error?: string }>) => {
      if (failed || cancelled) return;
      const job = jobs.get(e.data.id);
      if (!job) return;
      if (e.data.error) return fail();
      jobs.delete(e.data.id);
      fill(texOf(t, job), e.data);
      finish();
      if (queue.length) feed(w);
      else if (jobs.size === 0) workers.forEach((x) => x.terminate());
    };
    w.postMessage({ setup: { look: lk, fonts } });
    feed(w);
  }
  return () => {
    cancelled = true;
    workers.forEach((w) => w.terminate());
  };
}
