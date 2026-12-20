"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useRef } from "react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const features = [
  { title: "QR ordering", body: "Guests scan, browse the menu and order from the table." },
  { title: "Kitchen display", body: "Orders land on the kitchen screen in real time over WebSockets." },
  { title: "Owner dashboard", body: "Sales, top dishes and table turns at a glance." },
];

export default function RevealSections() {
  const scope = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 60,
          duration: 0.8,
          scrollTrigger: { trigger: el, start: "top 85%" },
        });
      });
    },
    { scope },
  );
  return (
    <div ref={scope} className="mx-auto flex max-w-3xl flex-col gap-24 px-6 py-32">
      {features.map((f) => (
        <section key={f.title} className="reveal rounded-2xl border border-white/10 bg-white/5 p-10">
          <h2 className="text-3xl font-semibold text-amber-400">{f.title}</h2>
          <p className="mt-3 text-lg text-neutral-300">{f.body}</p>
        </section>
      ))}
    </div>
  );
}
