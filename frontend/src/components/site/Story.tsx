"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { SCENES, stage, type Scene } from "@/lib/stage";

const World = dynamic(() => import("@/components/world/World"), { ssr: false });

/** The one frame each scene rests on when the visitor asks for less motion. */
const STILLS: Record<Scene, number> = {
  entrance: 0, problem: 1.7, transformation: 2.95, demo: 3.5, intelligence: 4.5, journey: 5.6, identity: 6.5, pricing: 7.5, final: 8.5, book: 9,
};

type Device = { world: boolean; lite: boolean; still: boolean };
let device: Device | undefined;

function readDevice(): Device {
  if (device) return device;
  const { hardwareConcurrency = 4, deviceMemory = 4, connection } = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  const gl = document.createElement("canvas").getContext("webgl2");
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  device = {
    world: Boolean(gl) && !connection?.saveData && deviceMemory > 2 && hardwareConcurrency > 2,
    lite: matchMedia("(pointer: coarse)").matches || innerWidth < 900 || hardwareConcurrency <= 4,
    still: matchMedia("(prefers-reduced-motion: reduce)").matches,
  };
  return device;
}

const never = () => () => {};

/** Fixed 3D restaurant behind the page, plus the scroll wiring that walks the camera through it. */
export default function Story() {
  const settings = useSyncExternalStore(never, readDevice, () => null);
  const [ready, setReady] = useState(false);
  const [covered, setCovered] = useState(false);
  const still = settings?.still;

  useEffect(() => {
    if (still === undefined) return;
    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-scene]").forEach((section) => {
        const scene = section.dataset.scene as Scene;
        const index = SCENES.indexOf(scene);
        const update = (self: ScrollTrigger) => {
          if (self.isActive) stage.t = still ? STILLS[scene] : index + self.progress;
        };
        ScrollTrigger.create({
          trigger: section, start: index === 0 ? "top top" : "top center", end: "bottom center", onUpdate: update, onToggle: update, onRefresh: update,
        });
        if ("cover" in section.dataset) {
          ScrollTrigger.create({ trigger: section, start: "top top", end: "bottom bottom", onToggle: (self) => setCovered(self.isActive) });
        }
      });

      // Lists whose lines light up (or go dark) one after another as the camera passes
      gsap.utils.toArray<HTMLElement>("[data-sequence]").forEach((list) => {
        const lamps = gsap.utils.toArray<HTMLElement>(".lamp", list);
        const goesDark = list.dataset.sequence === "off";
        const light = (progress: number) => {
          const reached = still ? lamps.length : progress * (lamps.length + 0.6);
          lamps.forEach((lamp, i) => { lamp.dataset.lit = String(reached > i + 0.5 !== goesDark); });
        };
        ScrollTrigger.create({
          trigger: list.closest("[data-scene]"), start: "top 40%", end: "bottom bottom", onUpdate: (self) => light(self.progress), onRefresh: (self) => light(self.progress),
        });
      });

      gsap.matchMedia().add("(min-width: 64rem) and (prefers-reduced-motion: no-preference)", () => {
        const rail = document.querySelector<HTMLElement>("[data-rail]");
        if (!rail) return;
        gsap.to(rail, {
          x: () => rail.parentElement!.clientWidth - rail.scrollWidth,
          ease: "none",
          scrollTrigger: { trigger: rail.closest("[data-scene]"), start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true },
        });
      });
    });

    if (still) return () => context.revert();
    const lenis = new Lenis({ anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      context.revert();
    };
  }, [still]);

  return (
    <div className="fixed inset-0 -z-10 h-lvh bg-charcoal" aria-hidden>
      <Image src="/entrance.jpg" alt="" fill preload sizes="100vw" className="object-cover object-[62%_50%]" />
      {settings?.world && (
        <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}>
          <World active={!covered} still={settings.still} lite={settings.lite} onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}
