"use client";

import { useState } from "react";
import { stage } from "@/lib/stage";

const TABLES = [
  { state: "Eating", used: 82, note: "Orders dessert more often than any other table." },
  { state: "Free", used: 41, note: "Empty most weekdays from 3 to 6 pm. A teatime offer would fit." },
  { state: "Ordering", used: 76, note: "Guests here order within six minutes of sitting down." },
  { state: "Eating", used: 71, note: "Two regulars are sitting here tonight." },
  { state: "Asked for the bill", used: 68, note: "Waited nine minutes for the bill last Friday." },
  { state: "Free", used: 38, note: "The least used table. Try it for walk-ins." },
  { state: "Eating", used: 64, note: "Usually booked for groups of four." },
  { state: "Reserved, 8:30 pm", used: 59, note: "Closest to the kitchen, so food arrives fastest." },
];

export default function FloorPlan() {
  const [selected, setSelected] = useState(stage.table);
  const table = TABLES[selected - 1];
  return (
    <div>
      <fieldset>
        <legend className="mb-3 font-semibold">Pick a table</legend>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {TABLES.map((t, i) => (
            <label key={i} className="relative">
              <input
                type="radio" name="table" value={i + 1} checked={selected === i + 1}
                onChange={() => { stage.table = i + 1; setSelected(i + 1); }}
                className="peer absolute inset-0 cursor-pointer appearance-none rounded-control"
              />
              <span className="pointer-events-none flex h-12 items-center justify-center rounded-control border border-line bg-charcoal/80 font-semibold tabular-nums peer-checked:border-amber peer-checked:bg-amber peer-checked:text-ink">
                <span className="sr-only">Table </span>{i + 1}<span className="sr-only">, {t.state}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-5 min-h-32" aria-live="polite">
        <p className="flex justify-between gap-4 font-semibold">
          <span>Table {selected}: {table.state}</span>
          <span className="tabular-nums">In use {table.used}% of the week</span>
        </p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-line" aria-hidden>
          <div className="h-full origin-left rounded-full bg-amber transition-transform duration-300 motion-reduce:transition-none" style={{ transform: `scaleX(${table.used / 100})` }} />
        </div>
        <p className="mt-3 text-ash">{table.note}</p>
      </div>
    </div>
  );
}
