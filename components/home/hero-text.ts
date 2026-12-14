/**
 * Hero text classes. Kept in a plain module (no "use client") so server
 * components get the real strings; exports from a client module arrive on
 * the server as references, not values.
 */

export const heroHeadingTextClass =
  "text-[clamp(1.75rem,5vw,4rem)] font-bold leading-[1.05] tracking-[-0.02em]";

export const heroRotatingTextClass =
  "text-[clamp(1.75rem,5vw,4rem)] font-bold leading-[1.1] tracking-[-0.02em]";
