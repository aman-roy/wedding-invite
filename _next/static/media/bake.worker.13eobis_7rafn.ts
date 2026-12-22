// Draws book surfaces off the main thread (OffscreenCanvas), so the page stays responsive and
// several rooms are drawn at once.

import { bakeData } from "./sketch";
import { look } from "./style";
import { setGuest } from "./wedding";
import { spec, type Job, type Look } from "./jobs";

type FontFile = { family: string; weight: string; url: string };
type In = { setup: { look: Look; fonts: FontFile[] } } | { job: Job; id: number };

const scope = self as unknown as { fonts: FontFaceSet; postMessage: (m: unknown, t?: Transferable[]) => void; onmessage: ((e: MessageEvent<In>) => void) | null };
let ready: Promise<void> = Promise.resolve();
let lk: Look | null = null;

scope.onmessage = async (e) => {
  const m = e.data;
  if ("setup" in m) {
    lk = m.setup.look;
    look.pen = "sketchy";
    look.color = true;
    look.wobble = lk.wobble;
    look.textScale = lk.textScale;
    setGuest(lk.guest);
    ready = Promise.all(
      m.setup.fonts.map(async (f) => {
        const face = new FontFace(f.family, `url("${f.url}")`, { weight: f.weight });
        scope.fonts.add(await face.load());
      }),
    ).then(() => undefined);
    return;
  }
  try {
    await ready;
    const s = spec(m.job);
    const r = bakeData(s.size, s.seed, lk!.font, s.full, s.draw, s.halo);
    scope.postMessage({ id: m.id, ...r }, [r.data.buffer]);
  } catch (err) {
    scope.postMessage({ id: m.id, error: String(err) });
  }
};
