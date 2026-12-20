import HeroScene from "@/components/HeroScene";
import RevealSections from "@/components/RevealSections";
import SmoothScroll from "@/components/SmoothScroll";
import ApiStatus from "@/components/ApiStatus";

export default function Home() {
  return (
    <SmoothScroll>
      <main className="bg-neutral-950 text-white">
        <section className="relative h-screen">
          <div className="absolute inset-0">
            <HeroScene />
          </div>
          <div className="pointer-events-none relative z-10 flex h-full flex-col items-center justify-end gap-4 pb-24 text-center">
            <h1 className="text-5xl font-bold tracking-tight md:text-7xl">Restaurant Growth OS</h1>
            <p className="max-w-xl text-lg text-neutral-300">
              One system for ordering, the kitchen and the owner.
            </p>
            <ApiStatus />
          </div>
        </section>
        <RevealSections />
      </main>
    </SmoothScroll>
  );
}
