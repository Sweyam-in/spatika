import * as React from "react";
import { AreaChart, BarChart, ChartCard, SegmentedControl } from "@spatika/react";

const earnings = {
  weekly: [3.2, 4.1, 2.6, 5.4, 4.8, 6.1, 3.9],
  monthly: [18, 22, 19, 27, 31, 24, 29],
};
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];

const visitors = [
  { month: "Jan", organic: 6200, referral: 3100 },
  { month: "Feb", organic: 6800, referral: 3500 },
  { month: "Mar", organic: 7100, referral: 3300 },
  { month: "Apr", organic: 7900, referral: 4000 },
  { month: "May", organic: 7400, referral: 3800 },
  { month: "Jun", organic: 8600, referral: 4300 },
  { month: "Jul", organic: 6500, referral: 3900 },
];

export default function Demo() {
  const [period, setPeriod] = React.useState<"weekly" | "monthly">("weekly");
  const data = earnings[period];
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <ChartCard
        label="Earned so far"
        value={data.reduce((a, b) => a + b, 0) * 1000}
        format="currency"
        precision={0}
        delta={0.124}
        actions={
          <SegmentedControl<"weekly" | "monthly">
            aria-label="Period"
            size="sm"
            value={period}
            onChange={setPeriod}
            options={[
              { value: "weekly", label: "Weekly" },
              { value: "monthly", label: "Monthly" },
            ]}
          />
        }
      >
        <BarChart
          height={200}
          xAxis={[{ data: period === "weekly" ? weekdays : months }]}
          series={[{ data, label: "Earnings (k)" }]}
          hideLegend
        />
      </ChartCard>
      <ChartCard
        label="Visitors"
        value={visitors.reduce((a, d) => a + d.organic + d.referral, 0)}
        format="compact"
        delta={0.082}
        caption="vs last half"
        stats={[
          { label: "Organic", value: visitors.reduce((a, d) => a + d.organic, 0), color: "var(--chart-2)" },
          { label: "Referral", value: visitors.reduce((a, d) => a + d.referral, 0), color: "var(--chart-1)" },
        ]}
      >
        <AreaChart
          height={200}
          dataset={visitors}
          xAxis={[{ dataKey: "month" }]}
          series={[
            { dataKey: "organic", label: "Organic", color: "var(--chart-2)" },
            { dataKey: "referral", label: "Referral", color: "var(--chart-1)" },
          ]}
          hideLegend
        />
      </ChartCard>
    </div>
  );
}
