import DemoForm from "@/components/site/DemoForm";
import DiningCard from "@/components/site/DiningCard";
import FloorPlan from "@/components/site/FloorPlan";
import ServiceDemo from "@/components/site/ServiceDemo";
import Story from "@/components/site/Story";

const PROBLEMS = [
  ["Empty tables", "Full at nine, quiet at four. Nobody is told in time to do anything about it."],
  ["Disconnected systems", "Orders, billing, bookings and marketing sit in different tools."],
  ["Missed feedback", "The guest who was unhappy tells their friends and never tells you."],
  ["Lost repeat customers", "A regular stops coming, and there’s no record that they did."],
];

const TOGETHER = [
  ["Table 4 orders from their phone", "No waiting to catch someone’s eye."],
  ["The kitchen screen shows it", "The same order, readable, in the right queue."],
  ["The waiter knows it’s ready", "Food leaves the pass while it’s hot."],
  ["You see all of it", "Sales, tables and delays, while service is still on."],
];

const JOURNEY = [
  ["Discover", "They find you through an offer, a friend or your website."],
  ["Visit", "They book ahead or walk in, and the table is ready."],
  ["Order", "They scan the code on the table and choose."],
  ["Enjoy", "They can see the food being prepared, and call for help if they need it."],
  ["Reward", "The visit adds a stamp, without a paper card to lose."],
  ["Return", "If they’ve been away a while, they get a reason to come back."],
];

const HOURS = [["12", 38], ["1", 64], ["2", 52], ["3", 16], ["4", 12], ["5", 19], ["6", 41], ["7", 73], ["8", 96], ["9", 100], ["10", 58]] as const;

const DISHES = [["House thali", "₹142", "Sells most, earns well"], ["Ghee roast dosa", "₹104", "Earns most for its price"], ["Vegetable biryani", "₹61", "Costs more to make since March"]];

const PLANS = [
  { name: "Starter", price: "₹999", who: "Small restaurants", items: ["Restaurant profile", "Digital menu and QR codes", "Order management", "Basic dashboard"] },
  { name: "Growth", price: "₹2,499", who: "Growing restaurants", items: ["Everything in Starter", "Kitchen display", "Customer list and feedback", "Loyalty", "Detailed reports"] },
  { name: "Premium", price: "₹4,999", who: "Established restaurants", items: ["Everything in Growth", "Marketing automation", "Advanced analytics", "Inventory and food cost", "AI business insights"] },
  { name: "Enterprise", price: "Custom", who: "Chains and franchises", items: ["Multiple branches", "Central administration", "Custom integrations", "Onboarding and support"] },
];

function Sequence({ items, mode }: { items: string[][]; mode: "on" | "off" }) {
  return (
    <ul data-sequence={mode} className="mt-8 grid gap-4 sm:gap-5">
      {items.map(([title, body]) => (
        <li key={title} className="flex gap-4">
          <span className="lamp mt-2" data-lit={mode === "off"} aria-hidden />
          <div>
            <h3 className="text-lg font-semibold">{title}</h3>
            <p className="max-w-[46ch] text-linen/80">{body}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <>
      <a href="#main" className="button button-primary fixed top-3 left-3 z-50 -translate-y-24 focus:translate-y-0">Skip to content</a>
      <Story />

      <header className="fixed inset-x-0 top-0 z-40 bg-linear-to-b from-charcoal from-40% to-transparent pb-5">
        <nav aria-label="Main" className="gutter flex h-18 items-center gap-7">
          <a href="#main" className="mr-auto flex min-h-11 items-center gap-2.5 font-display text-xl">
            <svg viewBox="0 0 24 24" className="size-6 text-amber" fill="currentColor" aria-hidden><path d="M11.4 1h1.2v7.2c4.3.5 7.6 3.6 8.4 7.8H3c.8-4.200 4.100-7.300 8.400-7.800zM9 17.500h6a3 3 0 0 1-6 0z" /></svg>
            <span className="max-sm:sr-only">Restaurant Growth OS</span>
          </a>
          {[["#demo", "Live demo"], ["#insight", "Insights"], ["#pricing", "Pricing"]].map(([href, label]) => (
            <a key={href} href={href} className="hidden min-h-11 items-center underline-offset-8 hover:underline md:flex">{label}</a>
          ))}
          <a href="#book" className="button button-primary min-h-11 py-2">Book a demo</a>
        </nav>
      </header>

      <main id="main" tabIndex={-1} className="outline-none">
        <section data-scene="entrance" className="motion-safe:h-[260svh]">
          <div className="scrim sticky top-0 flex h-svh items-end pb-14 lg:items-center lg:pb-0">
            <div className="gutter">
              <div className="max-w-[43rem]">
                <h1 className="text-display">Great restaurants deserve extraordinary experiences.</h1>
                <p className="mt-6 max-w-[42ch] text-lede">Meet the technology transforming how restaurants operate, serve and grow.</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a href="#problem" className="button button-primary">Explore the experience</a>
                  <a href="#demo" className="button button-secondary">Try the live demo</a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="problem" data-scene="problem" className="motion-safe:h-[420svh]">
          <div className="scrim sticky top-0 flex min-h-svh items-end pt-24 pb-10 lg:items-center lg:pb-0">
            <div className="gutter">
              <div className="max-w-[34rem]">
                <h2 className="text-title">Behind every restaurant, there are challenges customers never see.</h2>
                <Sequence items={PROBLEMS} mode="off" />
              </div>
            </div>
          </div>
        </section>

        <section data-scene="transformation" className="motion-safe:h-[380svh]">
          <div className="scrim sticky top-0 flex min-h-svh items-end pt-24 pb-10 lg:items-center lg:pb-0">
            <div className="gutter">
              <div className="max-w-[34rem]">
                <h2 className="text-title">Now imagine everything working together.</h2>
                <Sequence items={TOGETHER} mode="on" />
              </div>
            </div>
          </div>
        </section>

        <section id="demo" data-scene="demo" data-cover className="bg-charcoal py-24 lg:py-32">
          <div className="gutter">
            <h2 className="max-w-[18ch] text-title">One platform. Every restaurant experience connected.</h2>
            <p className="mt-5 mb-14 max-w-[58ch] text-lede text-ash">
              Order something on the phone, then cook and serve it from the kitchen. This is a demonstration with sample data for Lamplight, a made-up restaurant.
            </p>
            <ServiceDemo />
          </div>
        </section>

        <section id="insight" data-scene="intelligence">
          <div className="scrim flex min-h-[125svh] items-center py-28">
            <div className="gutter">
              <div className="max-w-[35rem] max-lg:rounded-panel max-lg:bg-charcoal/85 max-lg:p-5">
                <h2 className="text-title">Don’t just run your restaurant. Understand your business.</h2>
                <div className="mt-8"><FloorPlan /></div>
                <div className="mt-6 grid gap-8 border-t border-linen/20 pt-6 sm:grid-cols-2">
                  <figure>
                    <figcaption className="font-semibold">Tables fill up at 9 pm</figcaption>
                    <div role="img" aria-label="Guests by hour on a sample Friday. A small peak at 1 pm, very quiet from 3 to 5 pm, and the busiest hour at 9 pm." className="mt-4 flex h-28 items-end gap-1">
                      {HOURS.map(([hour, value]) => (
                        <div key={hour} className="flex h-full flex-1 flex-col justify-end text-center text-xs text-ash">
                          <div className={`rounded-t-sm ${value === 100 ? "bg-amber" : "bg-gold/55"}`} style={{ height: `${value * 0.78}%` }} />
                          <span className="mt-1.5 tabular-nums">{hour}</span>
                        </div>
                      ))}
                    </div>
                  </figure>
                  <div>
                    <h3 className="font-semibold">What each dish earns you</h3>
                    <ul className="mt-3 grid gap-2.5">
                      {DISHES.map(([dish, profit, note]) => (
                        <li key={dish} className="leading-snug">
                          <span className="flex justify-between gap-3"><span>{dish}</span><span className="font-semibold tabular-nums">{profit}</span></span>
                          <span className="text-sm text-ash">{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <p className="mt-5 text-sm text-ash">Sample data from the made-up restaurant.</p>
              </div>
            </div>
          </div>
        </section>

        <section data-scene="journey" className="lg:motion-safe:h-[420svh]">
          <div className="sticky top-0 flex min-h-svh flex-col justify-end overflow-hidden max-lg:veil lg:bg-linear-to-t lg:from-black/90 lg:via-black/45 lg:to-transparent pt-[45svh] pb-14 lg:pt-28">
            <div className="gutter">
              <h2 className="max-w-[16ch] text-title lg:mb-auto">Every visit should be the beginning of another.</h2>
              <div className="mt-10 lg:mt-[18svh]">
                <ol data-rail className="grid gap-6 sm:grid-cols-2 lg:motion-safe:flex lg:motion-safe:w-max lg:motion-safe:gap-0">
                  {JOURNEY.map(([step, body]) => (
                    <li key={step} className="lg:motion-safe:w-[27rem] lg:motion-safe:pr-12">
                      <h3 className="font-display text-3xl text-amber lg:text-6xl">{step}</h3>
                      <p className="mt-2 max-w-[34ch] text-lede lg:mt-4">{body}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        <section data-scene="identity" className="flex min-h-svh items-center py-28 max-lg:veil max-lg:pt-[45svh] lg:scrim lg:min-h-[120svh]">
          <div className="gutter grid items-center gap-12 lg:grid-cols-[1fr_1fr]">
            <div>
              <h2 className="text-title">More than a transaction.<br />A lasting relationship.</h2>
              <p className="mt-6 max-w-[46ch] text-lede">
                Dining Identity is one card a guest keeps for every restaurant that takes part. It holds their membership, rewards, visit history and favourites.
              </p>
              <p className="mt-4 max-w-[46ch] text-linen/80">
                It’s planned for after launch. Loyalty for your own restaurant comes first.
              </p>
            </div>
            <DiningCard />
          </div>
        </section>

        <section id="pricing" data-scene="pricing" data-cover className="bg-charcoal py-24 lg:py-32">
          <div className="gutter">
            <h2 className="text-title">Pay for the stage you’re at.</h2>
            <p className="mt-5 max-w-[56ch] text-lede text-ash">Proposed launch prices per month. We’ll confirm yours when we talk.</p>
            <div className="mt-14 grid border-line sm:grid-cols-2 lg:grid-cols-4 lg:border-t">
              {PLANS.map((plan) => (
                <section key={plan.name} aria-label={plan.name} className="border-line py-8 max-lg:border-t sm:px-6 lg:border-l lg:first:border-l-0 lg:first:pl-0">
                  <h3 className="font-display text-2xl">{plan.name}</h3>
                  <p className="text-ash">{plan.who}</p>
                  <p className="mt-6 text-4xl font-semibold tracking-tight tabular-nums">{plan.price}</p>
                  <ul className="mt-6 grid gap-2.5">
                    {plan.items.map((item) => <li key={item} className="leading-snug">{item}</li>)}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        </section>

        <section data-scene="final" className="flex min-h-[130svh] items-center bg-black/35 text-center">
          <div className="gutter">
            <h2 className="mx-auto max-w-[15ch] text-display">Your restaurant’s next chapter starts here.</h2>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <a href="#book" className="button button-primary">Transform my restaurant</a>
              <a href="#demo" className="button button-secondary">Experience live demo</a>
            </div>
          </div>
        </section>

        <section id="book" data-scene="book" data-cover className="relative overflow-hidden bg-charcoal py-24 lg:py-32">
          <div className="gutter grid gap-12 lg:grid-cols-[2fr_3fr]">
            <div>
              <h2 className="text-title">Book a demo.</h2>
              <p className="mt-5 max-w-[40ch] text-lede text-ash">
                Tell us about your restaurant and we’ll walk you through it. The product is still being built, so you’ll see the current version and can tell us what’s missing.
              </p>
            </div>
            <DemoForm />
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-charcoal py-10">
        <div className="gutter flex flex-wrap items-baseline justify-between gap-4">
          <p className="font-display text-xl">Restaurant Growth OS</p>
          <p className="text-ash">More than dining. A smarter way to grow.</p>
        </div>
      </footer>
    </>
  );
}
