import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";

const button = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-55",
  {
    variants: {
      variant: {
        primary: "bg-leaf text-white hover:bg-leaf-dark",
        accent: "bg-marigold text-ink hover:bg-[#f0a800]",
        outline: "border border-line bg-white text-ink hover:border-leaf hover:text-leaf",
        ghost: "text-ink hover:bg-leaf-tint",
        danger: "bg-brick text-white hover:bg-[#962c1b]",
        dangerOutline: "border border-line bg-white text-brick hover:border-brick hover:bg-brick-tint",
      },
      size: { sm: "h-9 px-3 text-sm", md: "h-11 px-5", lg: "h-13 px-7 text-lg", icon: "size-10" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type Styles = VariantProps<typeof button>;

export function Button({
  variant, size, className, loading, disabled, children, type = "button", ...props
}: React.ComponentProps<"button"> & Styles & { loading?: boolean }) {
  return (
    <button type={type} disabled={disabled || loading} aria-busy={loading || undefined} className={cn(button({ variant, size }), className)} {...props}>
      {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function ButtonLink({ variant, size, className, ...props }: React.ComponentProps<typeof Link> & Styles) {
  return <Link className={cn(button({ variant, size }), className)} {...props} />;
}
