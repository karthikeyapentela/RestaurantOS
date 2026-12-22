"use client";

import { useRef } from "react";

/** The Digital Dining Identity card. It leans towards the pointer like a card in the hand. */
export default function DiningCard() {
  const card = useRef<HTMLDivElement>(null);
  const lean = (x: number, y: number) => {
    if (card.current) card.current.style.transform = `rotateY(${x * 16}deg) rotateX(${y * -14}deg)`;
  };
  return (
    <div
      className="[perspective:1100px]"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const box = e.currentTarget.getBoundingClientRect();
        lean((e.clientX - box.left) / box.width - 0.5, (e.clientY - box.top) / box.height - 0.5);
      }}
      onPointerLeave={() => lean(0, 0)}
    >
      <div
        ref={card}
        className="flex aspect-[1.586] w-full max-w-md flex-col justify-between rounded-panel bg-[linear-gradient(125deg,#8f6a35,#d9b475_38%,#a67c40_62%,#6f4f25)] p-6 text-ink shadow-[0_40px_70px_-25px_rgb(0_0_0/0.8),inset_0_1px_0_rgb(255_255_255/0.45)] transition-transform duration-200 ease-out sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <p className="font-display text-2xl leading-tight sm:text-3xl">Dining Identity</p>
          <svg viewBox="0 0 24 24" className="size-9" fill="currentColor" aria-hidden><path d="M11.4 1h1.2v7.2c4.3.5 7.6 3.6 8.4 7.8H3c.8-4.200 4.100-7.300 8.400-7.800zM9 17.500h6a3 3 0 0 1-6 0z" /></svg>
        </div>
        <div>
          <p className="text-lg font-bold">Asha R.</p>
          <p className="font-medium">7 visits at Lamplight, 3 stamps from a reward</p>
        </div>
      </div>
    </div>
  );
}
