import { ContributionGraph } from "@spatika/react";

// Deterministic sample: busier mid-week, quieter at weekends.
const end = new Date(2026, 11, 12);
const data = Array.from({ length: 371 }, (_, i) => {
  const date = new Date(end.getFullYear(), end.getMonth(), end.getDate() - i);
  const weekday = date.getDay();
  const wave = Math.sin(i / 9) + Math.cos(i / 4.3);
  const base = weekday === 0 || weekday === 6 ? 0.4 : 2.4;
  return { date, count: Math.max(0, Math.round(base * (wave + 1.2))) };
});

export default function Demo() {
  return (
    <div className="w-full min-w-0">
      <ContributionGraph data={data} endDate={end} />
    </div>
  );
}
