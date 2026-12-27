import { CircleAlert, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "./button";

export const Skeleton = ({ className }: { className?: string }) => (
  <div aria-hidden className={cn("animate-pulse rounded-lg bg-line/70", className)} />
);

export function EmptyState({
  icon: Icon, title, children, action,
}: { icon: LucideIcon; title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="grid justify-items-center gap-2 rounded-card border border-dashed border-line bg-white px-6 py-14 text-center">
      <Icon className="size-9 text-leaf" strokeWidth={1.5} aria-hidden />
      <h3 className="mt-1 text-lg font-semibold">{title}</h3>
      {children && <p className="max-w-md text-muted">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="grid justify-items-center gap-2 rounded-card border border-line bg-white px-6 py-14 text-center">
      <CircleAlert className="size-9 text-brick" strokeWidth={1.5} aria-hidden />
      <h3 className="text-lg font-semibold">This could not be loaded</h3>
      <p className="max-w-md text-muted">{message}</p>
      {onRetry && <Button variant="outline" className="mt-3" onClick={onRetry}>Try again</Button>}
    </div>
  );
}
