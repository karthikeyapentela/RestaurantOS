# Website design

One idea carries the site: **the table lamp is the status light.** Lamps go out while we talk about problems, come back on table by table when things connect, show which table is selected, count loyalty stamps, and form the logo. Use a lit lamp only to mean "working", "selected" or "earned".

The direction comes from sections 24 to 28 of the product document: dark, cinematic, warm gold light, little text.

## Colour (tokens in `src/app/globals.css`)

| Token | Use |
|---|---|
| charcoal, graphite, line | Page, panels, borders |
| amber | Main button, lit lamps, the selected thing. Nothing else |
| gold | Quiet chart bars |
| linen, ash | Text, secondary text |
| paper, ink | Kitchen tickets, and text on amber or gold |
| chilli | Form errors |

The site is dark only.

## Type

- **Marcellus**, for `h1`, `h2` and names on signs. It has the flared ends of painted shop signs. One weight; never bold it.
- **Manrope**, for everything else, including all numbers and prices.
- Sizes: `text-display`, `text-title`, `text-lede`, then Tailwind's scale. Sentence case, no all-caps labels.

## Shape and motion

- Controls use `rounded-control`, panels `rounded-panel`. Kitchen tickets have square corners and a torn edge.
- Scrolling moves the camera, and that is the main motion. Don't add fade-ups to sections.
- With reduced motion on, each scene shows one still view and the lists stop animating.
- Text over the 3D room sits on `scrim` (wide screens) or `veil` (phones).

## Honesty

Demo figures come from Lamplight, a made-up restaurant, and are labelled as samples. Don't add customer logos, quotes or results until they are real. Features that aren't built yet say so.
