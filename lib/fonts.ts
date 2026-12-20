// The typeface for everything: the lettering drawn into the book and the cards on top.
// `scale` shrinks the drawn lettering (the drawings were laid out for Caveat, a narrow hand);
// `adjust` is the CSS font-size-adjust that brings the page text to a matching size.

export type FontChoice = { family: string; fallback: string; scale: number; adjust: string };

export const FONTS: Record<string, FontChoice> = {
  caveat: { family: "Caveat", fallback: "cursive", scale: 1, adjust: "none" },
  fraunces: { family: "Fraunces", fallback: "Georgia, serif", scale: 0.8, adjust: "0.36" },
  lora: { family: "Lora", fallback: "Georgia, serif", scale: 0.8, adjust: "0.36" },
  cormorant: { family: "Cormorant Garamond", fallback: "Georgia, serif", scale: 0.86, adjust: "0.36" },
  nunito: { family: "Nunito", fallback: "system-ui, sans-serif", scale: 0.8, adjust: "0.36" },
};

export const DEFAULT_FONT = "fraunces";

/** How shaky the lines are: 1 = the original loose hand, 0 = a steady pen. */
export const DEFAULT_WOBBLE = 0.35;
