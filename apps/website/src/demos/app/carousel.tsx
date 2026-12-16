import { Carousel } from "@spatika/react";

const work = [
  { title: "Quarterly review", kind: "Report", tone: "var(--spk-viz-1)" },
  { title: "Onboarding flow", kind: "Prototype", tone: "var(--spk-viz-2)" },
  { title: "Pricing refresh", kind: "Study", tone: "var(--spk-viz-3)" },
  { title: "Mobile nav", kind: "Design", tone: "var(--spk-viz-4)" },
  { title: "Status page", kind: "Launch", tone: "var(--spk-viz-5)" },
];

export default function Demo() {
  return (
    <Carousel label="Featured work" title="Featured work" slidesPerView={{ xs: 1, md: 2 }} className="w-full max-w-2xl">
      {work.map((item) => (
        <figure key={item.title} className="m-0 overflow-hidden rounded-[var(--spk-radius-tile)] border border-line bg-surface shadow-xs">
          <div
            className="aspect-[4/3] w-full"
            style={{ background: `linear-gradient(160deg, ${item.tone}, color-mix(in oklab, ${item.tone} 35%, var(--spk-surface-subtle)))` }}
          />
          <figcaption className="flex items-baseline justify-between gap-3 px-4 py-3">
            <span className="text-body font-medium text-fg">{item.title}</span>
            <span className="text-body text-fg-tertiary">{item.kind}</span>
          </figcaption>
        </figure>
      ))}
    </Carousel>
  );
}
