import { ThemeToggle } from "@spatika/react";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <ThemeToggle />
      <div className="w-64 rounded-[var(--spk-radius-card)] border border-line bg-surface p-2 shadow-sm">
        <ThemeToggle variant="switch" />
      </div>
    </div>
  );
}
