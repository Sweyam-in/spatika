import { ActivityRings } from "@spatika/react";

export default function Demo() {
  return (
    <ActivityRings
      rings={[
        { label: "Move", value: 420, max: 600 },
        { label: "Exercise", value: 24, max: 30 },
        { label: "Stand", value: 9, max: 12 },
      ]}
      formatValue={(ring) => `${ring.value} / ${ring.max}`}
    >
      <span className="text-title-2">3 goals</span>
    </ActivityRings>
  );
}
