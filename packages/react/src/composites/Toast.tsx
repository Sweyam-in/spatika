import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AlertTriangle, CheckCircle2, Info, OctagonAlert, X } from "lucide-react";
import { cn } from "../lib/cn";
import { OVERLAY_Z_INDEX } from "../lib/overlay-stack";
import { usePresence } from "../lib/use-presence";

export type ToastTone = "default" | "success" | "warn" | "danger" | "info";

export type ToastItem = {
  id: string;
  title: string;
  description?: string;
  tone?: ToastTone;
  durationMs?: number;
  /** Single inline action, e.g. Undo. */
  action?: { label: string; onClick: () => void };
};

type ToastContextValue = {
  toasts: ToastItem[];
  toast: (item: Omit<ToastItem, "id"> & { id?: string }) => string;
  dismiss: (id: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

let toastSeq = 0;

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within <Toaster />");
  return ctx;
}

const toneIcon: Record<ToastTone, ReactNode> = {
  default: null,
  success: <CheckCircle2 className="size-4 text-success-text" aria-hidden />,
  warn: <AlertTriangle className="size-4 text-warning-text" aria-hidden />,
  danger: <OctagonAlert className="size-4 text-danger-text" aria-hidden />,
  info: <Info className="size-4 text-info-text" aria-hidden />,
};

export type ToasterProps = {
  children?: ReactNode;
  className?: string;
  position?: "top-right" | "bottom-right" | "top-center" | "bottom-center";
};

/** App-level toast host + provider. Wrap the app once and call `useToast()`. */
export function Toaster({ children, className, position = "bottom-right" }: ToasterProps) {
  // `closing` toasts stay rendered for their exit animation, then `remove` drops them.
  const [items, setItems] = useState<Array<ToastItem & { closing?: boolean }>>([]);
  const timers = useRef(new Map<string, number>());

  const dismiss = useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (timer) window.clearTimeout(timer);
    timers.current.delete(id);
    setItems((prev) => prev.map((t) => (t.id === id ? { ...t, closing: true } : t)));
  }, []);

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((t) => t.id !== id || !t.closing));
  }, []);

  const toast = useCallback(
    (item: Omit<ToastItem, "id"> & { id?: string }) => {
      const id = item.id ?? `toast-${++toastSeq}`;
      const next: ToastItem = {
        id,
        title: item.title,
        description: item.description,
        tone: item.tone ?? "default",
        durationMs: item.durationMs ?? (item.action ? 6000 : 4200),
        action: item.action,
      };
      const existing = timers.current.get(id);
      if (existing) window.clearTimeout(existing);
      setItems((prev) => [...prev.filter((t) => t.id !== id), next]);
      if (next.durationMs && next.durationMs > 0) {
        timers.current.set(
          id,
          window.setTimeout(() => dismiss(id), next.durationMs),
        );
      }
      return id;
    },
    [dismiss],
  );

  useEffect(() => {
    const map = timers.current;
    return () => map.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const toasts = useMemo(
    () => items.filter((t) => !t.closing).map(({ closing: _closing, ...t }) => t as ToastItem),
    [items],
  );
  const value = useMemo(() => ({ toasts, toast, dismiss }), [toasts, toast, dismiss]);

  const positionClass =
    position === "top-right"
      ? "top-4 right-4"
      : position === "top-center"
        ? "top-4 left-1/2 -translate-x-1/2"
        : position === "bottom-center"
          ? "bottom-4 left-1/2 -translate-x-1/2"
          : "bottom-4 right-4";

  return (
    <ToastContext.Provider value={value}>
      {children}
      <section
        data-slot="toaster"
        aria-label="Notifications"
        aria-live="polite"
        className={cn(
          "pointer-events-none fixed flex w-[min(calc(100vw-2rem),22rem)] flex-col gap-2",
          positionClass,
          className,
        )}
        style={{ zIndex: OVERLAY_Z_INDEX.toast }}
      >
        {items.map((t) => (
          <ToastRow key={t.id} item={t} open={!t.closing} onDismiss={dismiss} onExited={remove} />
        ))}
      </section>
    </ToastContext.Provider>
  );
}

function ToastRow({
  item: t,
  open,
  onDismiss,
  onExited,
}: {
  item: ToastItem;
  open: boolean;
  onDismiss: (id: string) => void;
  onExited: (id: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { present, state } = usePresence(open, ref);
  useEffect(() => {
    if (!present) onExited(t.id);
  }, [present, onExited, t.id]);
  if (!present) return null;
  const tone = t.tone ?? "default";
  return (
    <div
      ref={ref}
      data-slot="toast"
      data-tone={tone}
      data-state={state}
      // The persistent section is the polite live region; only danger interrupts.
      role={tone === "danger" ? "alert" : undefined}
      className="spk-overlay spk-overlay--content spk-animate-toast pointer-events-auto flex items-start gap-2.5"
    >
      {toneIcon[tone] ? <span className="mt-0.5 shrink-0">{toneIcon[tone]}</span> : null}
      <div className="min-w-0 flex-1">
        <p className="text-body font-medium text-fg">{t.title}</p>
        {/* The space keeps title and description apart in the live region's announcement. */}
        {t.description ? (
          <>
            {" "}
            <p className="mt-0.5 text-body-sm text-fg-secondary">{t.description}</p>
          </>
        ) : null}
      </div>
      {t.action ? (
        <button
          type="button"
          className="spk-btn spk-btn--secondary spk-btn--xs -my-0.5 shrink-0"
          onClick={() => {
            t.action?.onClick();
            onDismiss(t.id);
          }}
        >
          {t.action.label}
        </button>
      ) : null}
      <button
        type="button"
        aria-label="Dismiss notification"
        className="spk-btn spk-btn--ghost spk-btn--icon-xs -my-0.5 -mr-1 shrink-0 text-fg-tertiary"
        onClick={() => onDismiss(t.id)}
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}
