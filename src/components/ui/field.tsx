"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/cn";

const control =
  "w-full rounded-lg border border-line bg-white px-3.5 text-ink placeholder:text-muted/70 focus:border-leaf focus:outline-2 focus:outline-offset-0 focus:outline-leaf/25 aria-invalid:border-brick disabled:bg-paper disabled:text-muted";

type Extra = { label: string; error?: string; hint?: string; hideLabel?: boolean };

function Wrap({ id, label, error, hint, hideLabel, children }: Extra & { id: string; children: React.ReactNode }) {
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className={hideLabel ? "sr-only" : "text-sm font-semibold"}>
        {label}
      </label>
      {children}
      {(error || hint) && (
        <p id={`${id}-note`} className={cn("text-sm", error ? "text-brick" : "text-muted")}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

const aria = (id: string, { error, hint }: Pick<Extra, "error" | "hint">) => ({
  id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error || hint ? `${id}-note` : undefined,
});

export function Input({ label, error, hint, hideLabel, className, ...props }: React.ComponentProps<"input"> & Extra) {
  const id = useId();
  return (
    <Wrap {...{ id, label, error, hint, hideLabel }}>
      <input {...aria(id, { error, hint })} className={cn(control, "h-11", className)} {...props} />
    </Wrap>
  );
}

export function PasswordInput(props: React.ComponentProps<"input"> & Extra) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div className="relative">
      <Input {...props} type={visible ? "text" : "password"} className="pr-11" />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute top-7 right-1 grid size-10 place-items-center text-muted hover:text-ink"
      >
        <Icon className="size-4.5" />
      </button>
    </div>
  );
}

export function Textarea({ label, error, hint, hideLabel, className, ...props }: React.ComponentProps<"textarea"> & Extra) {
  const id = useId();
  return (
    <Wrap {...{ id, label, error, hint, hideLabel }}>
      <textarea rows={4} {...aria(id, { error, hint })} className={cn(control, "py-2.5", className)} {...props} />
    </Wrap>
  );
}

export function Select({ label, error, hint, hideLabel, className, children, ...props }: React.ComponentProps<"select"> & Extra) {
  const id = useId();
  return (
    <Wrap {...{ id, label, error, hint, hideLabel }}>
      <select {...aria(id, { error, hint })} className={cn(control, "h-11 pr-8", className)} {...props}>
        {children}
      </select>
    </Wrap>
  );
}
