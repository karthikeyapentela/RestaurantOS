"use client";

import { useRef, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const TYPES = ["Restaurant", "Café", "Quick-service", "Fine dining", "Cloud kitchen", "Chain or franchise"];

const FIELDS = [
  { name: "name", label: "Your name", type: "text", autoComplete: "name", maxLength: 100, error: "Enter your name." },
  { name: "restaurant", label: "Restaurant name", type: "text", autoComplete: "organization", maxLength: 150, error: "Enter the restaurant’s name." },
  { name: "phone", label: "Phone", type: "tel", autoComplete: "tel", maxLength: 20, error: "Enter a phone number with at least 7 digits, like +91 98765 43210." },
  { name: "email", label: "Email", type: "email", autoComplete: "email", maxLength: 254, error: "Enter an email address like name@example.com." },
] as const;

const PHONE = /^\+?[0-9][0-9 ()-]{6,18}$/;
const inputStyle = "mt-2 block min-h-12 w-full rounded-control border border-[#767b7f] bg-charcoal px-4 py-2.5 text-linen aria-invalid:border-chilli";

type State = "idle" | "sending" | "sent" | "failed";

export default function DemoForm() {
  const [state, setState] = useState<State>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const form = useRef<HTMLFormElement>(null);

  function show(names: string[]) {
    setErrors(Object.fromEntries(FIELDS.filter((f) => names.includes(f.name)).map((f) => [f.name, f.error])));
    (form.current?.elements.namedItem(names[0]) as HTMLElement | null)?.focus();
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    const invalid = FIELDS.filter(({ name }) => {
      const input = event.currentTarget.elements.namedItem(name) as HTMLInputElement;
      return !data[name].trim() || !input.validity.valid || (name === "phone" && !PHONE.test(data.phone.trim()));
    }).map((f) => f.name);
    if (invalid.length) {
      setState("idle");
      return show(invalid);
    }
    setErrors({});
    setState("sending");
    try {
      const response = await fetch(`${API_URL}/demo-requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (response.status === 422) {
        const { detail } = (await response.json()) as { detail: { loc: string[] }[] };
        const names = detail.map((d) => d.loc[1]).filter((name) => FIELDS.some((f) => f.name === name));
        if (names.length) {
          setState("idle");
          return show(names);
        }
      }
      setState(response.ok ? "sent" : "failed");
    } catch {
      setState("failed");
    }
  }

  if (state === "sent") {
    return (
      <div role="status" tabIndex={-1} ref={(el) => el?.focus()} className="outline-none rounded-panel border border-line bg-graphite p-8 sm:p-10">
        <span className="lamp" data-lit="true" style={{ display: "block" }} />
        <p className="mt-6 font-display text-3xl">Your request is in.</p>
        <p className="mt-3 text-ash">We’ll contact you by phone or email to set a time.</p>
      </div>
    );
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="grid gap-5 rounded-panel border border-line bg-graphite p-6 sm:grid-cols-2 sm:p-10">
      {FIELDS.map(({ name, label, type, autoComplete, maxLength }) => (
        <div key={name}>
          <label htmlFor={name} className="font-semibold">{label}</label>
          <input id={name} name={name} type={type} autoComplete={autoComplete} maxLength={maxLength} required aria-invalid={name in errors} aria-describedby={name in errors ? `${name}-error` : undefined} className={inputStyle} />
          {errors[name] && <p id={`${name}-error`} className="mt-2 text-chilli">{errors[name]}</p>}
        </div>
      ))}
      <div className="sm:col-span-2">
        <label htmlFor="restaurant_type" className="font-semibold">Type of restaurant</label>
        <select id="restaurant_type" name="restaurant_type" className={inputStyle}>
          {TYPES.map((type) => <option key={type}>{type}</option>)}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="message" className="font-semibold">What would you like to fix first? <span className="font-normal text-ash">(optional)</span></label>
        <textarea id="message" name="message" rows={3} maxLength={1000} className={inputStyle} />
      </div>
      <div className="absolute -left-[999rem]" aria-hidden>
        <label htmlFor="website">Leave this empty</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="sm:col-span-2">
        <button type="submit" disabled={state === "sending"} className="button button-primary w-full sm:w-auto">
          {state === "sending" ? "Sending" : "Book a demo"}
        </button>
        <p className="mt-4 text-ash">We use these details only to arrange your demo.</p>
        <p role="alert" className="text-chilli">
          {state === "failed" && "Your request didn’t go through. Everything you typed is still here, so check your connection and try again."}
        </p>
      </div>
    </form>
  );
}
