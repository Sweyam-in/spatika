import { BarList, ChartCard } from "@spatika/react";
import { Monitor, Smartphone, Tablet } from "lucide-react";

export default function Demo() {
  return (
    <div className="w-full max-w-md">
      <ChartCard label="Visitors by device" value={48210} format="compact" delta={0.064}>
        <BarList
          items={[
            { label: "Desktop", value: 29410, icon: <Monitor /> },
            { label: "Mobile", value: 14940, icon: <Smartphone /> },
            { label: "Tablet", value: 3860, icon: <Tablet /> },
          ]}
          format="compact"
          color="var(--chart-6)"
        />
      </ChartCard>
    </div>
  );
}
