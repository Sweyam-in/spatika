import * as React from "react";
import { AnimatedNumber, Button } from "@spatika/react";

export default function Demo() {
  const [revenue, setRevenue] = React.useState(48250);
  return (
    <div className="flex flex-wrap items-center gap-4">
      <AnimatedNumber value={revenue} format="currency" precision={0} className="text-metric-lg" />
      <Button variant="outline" onClick={() => setRevenue((v) => v + Math.round(Math.random() * 9000 + 1000))}>
        Add a sale
      </Button>
    </div>
  );
}
