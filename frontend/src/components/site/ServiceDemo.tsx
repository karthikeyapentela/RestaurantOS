"use client";

import { useReducer, useState } from "react";
import { count, MENU, NEXT, opening, service, TABLE, total, type Order, type Status } from "@/lib/service";

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const DO: Record<Status, string | null> = { new: "Start cooking", cooking: "Mark ready", ready: "Serve", served: null };
const SAYS: Record<Status, string> = {
  new: "The kitchen has your order.",
  cooking: "Your food is being cooked.",
  ready: "Your food is ready and on its way.",
  served: "Enjoy your meal. A stamp was added to your card.",
};

function Ticket({ order, onAdvance }: { order: Order; onAdvance: () => void }) {
  return (
    <li className="flex flex-col bg-paper p-4 text-ink [clip-path:polygon(0_0,100%_0,100%_calc(100%-6px),95%_100%,90%_calc(100%-6px),85%_100%,80%_calc(100%-6px),75%_100%,70%_calc(100%-6px),65%_100%,60%_calc(100%-6px),55%_100%,50%_calc(100%-6px),45%_100%,40%_calc(100%-6px),35%_100%,30%_calc(100%-6px),25%_100%,20%_calc(100%-6px),15%_100%,10%_calc(100%-6px),5%_100%,0_calc(100%-6px))]">
      <p className="flex justify-between border-b border-dashed border-ink/40 pb-2 font-bold">
        <span>Table {order.table}</span>
        <span className="font-medium tabular-nums">#{order.id}</span>
      </p>
      <ul className="flex-1 py-3 leading-snug">
        {MENU.filter((dish) => order.items[dish.id]).map((dish) => (
          <li key={dish.id}><span className="font-bold tabular-nums">{order.items[dish.id]}</span> {dish.name}</li>
        ))}
      </ul>
      <button type="button" onClick={onAdvance} className="mb-2 min-h-11 cursor-pointer rounded-md bg-ink px-3 font-semibold text-paper transition-colors hover:bg-ink/85 focus-visible:outline-offset-[-5px]">
        {DO[order.status]}<span className="sr-only"> order {order.id} for table {order.table}</span>
      </button>
    </li>
  );
}

export default function ServiceDemo() {
  const [state, dispatch] = useReducer(service, opening);
  const [lastId, setLastId] = useState<number | null>(null);
  const mine = state.orders.find((o) => o.id === lastId);
  const live = state.orders.filter((o) => NEXT[o.status]);
  const served = state.orders.filter((o) => o.status === "served");
  const stamps = 6 + served.filter((o) => o.table === TABLE).length;
  const inCart = count(state.cart);
  const billed = state.orders.reduce((sum, o) => sum + total(o.items), 0);

  return (
    <div className="grid gap-6 lg:grid-cols-[21rem_1fr] lg:gap-10">
      <section aria-labelledby="demo-guest" className="mx-auto flex w-full max-w-sm flex-col">
        <h3 id="demo-guest" className="mb-4 text-lg font-semibold">The guest’s phone</h3>
        <div className="flex flex-1 flex-col rounded-[2.75rem] border-[10px] border-[#0b0c0d] bg-graphite px-5 pt-6 pb-5 shadow-[0_0_0_1px_var(--color-line),0_40px_80px_-30px_rgb(242_165_65/0.35)]">
          <p className="font-display text-2xl">Lamplight</p>
          <p className="text-ash">You’re at table {TABLE}</p>
          <ul className="my-5 divide-y divide-line">
            {MENU.map((dish) => (
              <li key={dish.id} className="flex items-center gap-2 py-3">
                <div className="flex-1 leading-snug">
                  <p className="font-semibold">{dish.name}</p>
                  <p className="text-ash tabular-nums">{rupees(dish.price)}</p>
                </div>
                <button type="button" disabled={!state.cart[dish.id]} onClick={() => dispatch({ type: "change", dish: dish.id, by: -1 })} aria-label={`Remove one ${dish.name}`} className="size-11 cursor-pointer rounded-control border border-line text-xl hover:border-linen disabled:cursor-default disabled:opacity-35">−</button>
                <span className="w-5 text-center font-semibold tabular-nums" aria-label={`${state.cart[dish.id] ?? 0} in order`}>{state.cart[dish.id] ?? 0}</span>
                <button type="button" disabled={state.cart[dish.id] === 9} onClick={() => dispatch({ type: "change", dish: dish.id, by: 1 })} aria-label={`Add one ${dish.name}`} className="size-11 cursor-pointer rounded-control border border-line text-xl hover:border-linen disabled:cursor-default disabled:opacity-35">+</button>
              </li>
            ))}
          </ul>
          <button type="button" disabled={!inCart} onClick={() => { setLastId(state.nextId); dispatch({ type: "order" }); }} className="button button-primary mt-auto w-full">
            {inCart ? `Place order, ${rupees(total(state.cart))}` : "Add a dish to order"}
          </button>
          <p role="status" className="mt-3 min-h-12 text-center text-ash">
            {mine ? SAYS[mine.status] : "Your order goes straight to the kitchen."}
          </p>
        </div>
      </section>

      <div className="flex flex-col gap-10">
        <section aria-labelledby="demo-kitchen" className="flex flex-1 flex-col">
          <div className="mb-4 flex items-baseline justify-between">
            <h3 id="demo-kitchen" className="text-lg font-semibold">The kitchen display</h3>
            <button type="button" onClick={() => { setLastId(null); dispatch({ type: "reset" }); }} className="min-h-11 cursor-pointer px-2 text-ash underline decoration-line underline-offset-4 hover:text-linen">Reset demo</button>
          </div>
          <div className="grid flex-1 gap-px overflow-hidden rounded-panel border border-line bg-line sm:grid-cols-3">
            {([["new", "New"], ["cooking", "Cooking"], ["ready", "Ready"]] as const).map(([status, label]) => {
              const orders = live.filter((o) => o.status === status);
              return (
                <div key={status} className="bg-graphite p-4 sm:min-h-72">
                  <h4 className="mb-4 font-semibold text-ash">{label} <span className="tabular-nums">({orders.length})</span></h4>
                  <ul className="grid gap-4">
                    {orders.map((o) => <Ticket key={o.id} order={o} onAdvance={() => dispatch({ type: "advance", id: o.id })} />)}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        <div className="grid gap-10 sm:grid-cols-[3fr_2fr]">
          <section aria-labelledby="demo-owner">
            <h3 id="demo-owner" className="mb-4 text-lg font-semibold">What the owner sees</h3>
            <dl className="grid grid-cols-3 gap-4 border-t border-line pt-4">
              {([["Billed", rupees(billed)], ["In progress", live.length], ["Served", served.length]] as const).map(([label, value]) => (
                <div key={label}>
                  <dt className="text-ash">{label}</dt>
                  <dd className="mt-1 text-2xl font-semibold tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section aria-labelledby="demo-loyalty">
            <h3 id="demo-loyalty" className="mb-4 text-lg font-semibold">The guest’s loyalty card</h3>
            <div className="border-t border-line pt-4">
              <div className="grid w-fit grid-cols-10 gap-2" aria-hidden>
                {Array.from({ length: 10 }, (_, i) => <span key={i} className="lamp size-3.5" data-lit={i < stamps} />)}
              </div>
              <p className="mt-3 text-ash">{stamps >= 10 ? "10 of 10 stamps. The next coffee is free." : `${stamps} of 10 stamps`}</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
