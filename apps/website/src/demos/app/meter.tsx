import { Meter } from "@spatika/react";

export default function Demo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <Meter label="Storage" value={7.2} max={10} valueLabel={(v, max) => `${v} of ${max} GB`} />
      <Meter label="Seats" value={19} max={20} valueLabel={(v, max) => `${v} of ${max}`} description="One seat left on your plan." />
      <Meter
        label="By file type"
        max={100}
        valueLabel={(v) => `${v} of 100 GB`}
        segments={[
          { label: "Photos", value: 38 },
          { label: "Video", value: 21 },
          { label: "Documents", value: 9 },
        ]}
      />
    </div>
  );
}
