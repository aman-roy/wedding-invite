"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import Book from "./Book";
import EventCard from "./EventCard";
import Story from "./Story";
import Backdrop from "./Backdrop";
import Countdown from "./Countdown";
import { eventByKey, fmtDay } from "@/lib/wedding";
import { HandArrow } from "./Hand";
import { logicalOf } from "@/lib/fold";
import { ROOMS } from "@/lib/invite";
import { book } from "@/lib/store";
import { bakeCovers, bakeRooms, emptyTextures, type BookTextures } from "@/lib/textures";
import type { Look } from "@/lib/jobs";
import { DEFAULT_FONT, DEFAULT_WOBBLE, FONTS } from "@/lib/fonts";


// Shown while the page loads, and (in turn) if the invite is tapped before the rooms are drawn.
const LOADING = "Stringing the marigolds…";
const OPENING = ["Lighting the diyas…", "Hanging the garlands…", "Rolling out the red carpet…", "Warming up the dhol…"];

export default function Experience() {
  const [tex, setTex] = useState<BookTextures | null>(null);
  const [room, setRoom] = useState(0); // logical index
  const [open, setOpen] = useState(false);
  const [roomsReady, setRoomsReady] = useState(false); // every room drawn
  const [pending, setPending] = useState(false); // tapped to open before the rooms were drawn
  const [tick, setTick] = useState(0); // which OPENING message is showing
  const [card, setCard] = useState<string | null>(null); // event key whose invite card is open
  const [story, setStory] = useState(false);
  const writing = card !== null || story;
  const drag = useRef({ x: 0, startX: 0, active: false });

  // The song (public/song.mp3, 50 seconds): starts on the tap that opens the invite and loops.
  const song = useRef<HTMLAudioElement | null>(null);
  const songStarted = useRef(false);
  const [playing, setPlaying] = useState(false);
  const toggleSong = () => {
    const a = song.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => {});
    else a.pause();
  };

  // Draw the covers as soon as the font is ready, show the closed book, then draw the rooms in
  // the background while the guest looks at the cover. ?font=…&wobble=… override the defaults
  // (for trying out looks; see lib/fonts.ts).
  useEffect(() => {
    let alive = true;
    let cancel = () => {};
    (async () => {
      const q = new URLSearchParams(window.location.search);
      const font = FONTS[q.get("font") ?? ""] ?? FONTS[DEFAULT_FONT];
      const root = document.documentElement.style;
      root.setProperty("--hand", `"${font.family}", ${font.fallback}`);
      root.setProperty("--fsa", font.adjust);
      try {
        await Promise.all([document.fonts.load(`700 64px "${font.family}"`), document.fonts.load(`500 64px "${font.family}"`)]);
      } catch {
        /* fall back to whatever font is around */
      }
      if (!alive) return;
      const w = parseFloat(q.get("wobble") ?? "");
      const lk: Look = {
        font: `"${font.family}", ${font.fallback}`,
        wobble: Number.isFinite(w) ? Math.min(1, Math.max(0, w)) : DEFAULT_WOBBLE,
        textScale: font.scale,
        // a personal link: ?to=the%20sharma%20family puts their name on the cover
        guest: q.get("to") ?? "",
      };
      const t = emptyTextures();
      bakeCovers(t, lk);
      setTex(t);
      // let the cover appear first
      setTimeout(() => {
        if (alive) cancel = bakeRooms(t, lk, font.family, () => alive && setRoomsReady(true));
      }, 60);
    })();
    return () => {
      alive = false;
      cancel();
    };
  }, []);

  // Step round the circle: +1 = next room. The target keeps counting so the carousel always
  // turns the short way, and wraps from the last room back to the first.
  const step = useCallback((dir: number) => {
    book.target = Math.round(book.target) - dir;
    setRoom(logicalOf(book.target));
  }, []);

  const setBookOpen = useCallback(
    (v: boolean) => {
      // start the song inside the tap itself: browsers only allow sound from a direct tap
      if (v && !songStarted.current && song.current) {
        songStarted.current = true;
        song.current.play().catch(() => (songStarted.current = false));
      }
      if (v && !roomsReady) return setPending(true); // opens as soon as the rooms are drawn
      book.openTarget = v ? 1 : 0;
      setOpen(v);
    },
    [roomsReady],
  );

  useEffect(() => {
    if (!pending) return;
    setTick(0);
    const id = setInterval(() => setTick((t) => t + 1), 1800);
    return () => clearInterval(id);
  }, [pending]);

  useEffect(() => {
    if (pending && roomsReady) {
      setPending(false);
      setBookOpen(true);
    }
  }, [pending, roomsReady, setBookOpen]);

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (writing || !tex) return; // cards handle their own keys; nothing to open while loading
      if (ev.key === "ArrowRight") {
        if (open) step(1);
      } else if (ev.key === "ArrowLeft") {
        if (open) step(-1);
      } else if (ev.key === "Enter" || ev.key === " ") {
        setBookOpen(!open);
      } else if (ev.key === "Escape") setBookOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, step, setBookOpen, writing, tex]);

  // Drag sideways to page through: content follows your finger.
  const onDown = (ev: React.PointerEvent) => {
    if (!tex) return;
    drag.current = { x: ev.clientX, startX: ev.clientX, active: true };
    (ev.target as HTMLElement).setPointerCapture?.(ev.pointerId);
    if (open) book.dragging = true;
  };
  const onMove = (ev: React.PointerEvent) => {
    if (!drag.current.active || !open) return;
    const dx = ev.clientX - drag.current.x;
    drag.current.x = ev.clientX;
    book.f += dx / 170;
  };
  const onUp = (ev: React.PointerEvent) => {
    if (!drag.current.active) return;
    drag.current.active = false;
    const moved = Math.abs(ev.clientX - drag.current.startX);
    if (!open) {
      if (moved < 6) setBookOpen(true);
      return;
    }
    book.dragging = false;
    book.target = Math.round(book.f);
    setRoom(logicalOf(book.target));
  };

  const current = ROOMS[room];

  return (
    <main className="stage">
      <Backdrop />
      {tex && <Countdown hidden={writing} />}
      <audio ref={song} src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/song.mp3`} preload="auto" loop onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <header className="topbar">
        <button className={`hand-btn story-btn music-btn ${open && !writing ? "" : "is-hidden"}`} onClick={toggleSong} tabIndex={open ? 0 : -1}>
          {playing ? "Pause music" : "Play music"}
        </button>
        <button className={`hand-btn story-btn ${open && !writing ? "" : "is-hidden"}`} onClick={() => setStory(true)} tabIndex={open ? 0 : -1}>
          Our story
        </button>
      </header>

      <div className="canvas-wrap" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onDoubleClick={() => setBookOpen(!open)}>
        {tex && (
          <Canvas orthographic flat linear dpr={[1, 2]} camera={{ position: [0, 2, 10], zoom: 200, near: 0.1, far: 100 }} gl={{ alpha: true, antialias: true }}>
            <Book
              tex={tex}
              version={roomsReady ? 1 : 0}
              onSpot={(li) => {
                // move in on the invite card, then hold it up close
                book.zoomTarget = 1;
                setTimeout(() => setCard(ROOMS[li].name), 380);
              }}
            />
            <ContactShadows position={[0, -0.04, 0]} scale={5} resolution={512} far={1.4} blur={2.4} opacity={0.32} color="#2a2350" frames={Infinity} />
          </Canvas>
        )}
        {!tex && <div className="loading">{LOADING}</div>}
      </div>

      <button
        className={`arrow arrow-left ${open && !writing ? "" : "is-hidden"}`}
        aria-label="Previous room"
        onClick={() => step(-1)}
        disabled={!open}
      >
        <HandArrow flip />
      </button>
      <button
        className={`arrow arrow-right ${open && !writing ? "" : "is-hidden"}`}
        aria-label="Next room"
        onClick={() => step(1)}
        disabled={!open}
      >
        <HandArrow />
      </button>

      <footer className="caption">
        {!tex ? null : open ? (
          <>
            <div className="room-name">{eventByKey(current.name)?.name ?? current.name}</div>
            <div className="room-mood">{eventByKey(current.name) ? `${fmtDay(eventByKey(current.name)!.start)} · Tap the card` : ""}</div>
          </>
        ) : (
          <div className="room-mood tap-prompt" key={pending ? `wait${tick}` : "tap"}>
            {pending ? OPENING[tick % OPENING.length] : "Tap to open the invite"}
          </div>
        )}
      </footer>
      {card && eventByKey(card) && (
        <EventCard
          ev={eventByKey(card)!}
          onClose={() => {
            setCard(null);
            book.zoomTarget = 0;
          }}
        />
      )}
      {story && <Story onClose={() => setStory(false)} />}
    </main>
  );
}
