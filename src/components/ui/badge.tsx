import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/** Badge shadcn versi Nandara (§16): pill lembut untuk tag foto & label mikro (bukan kalimat). */
const badgeVariants = cva(
  "inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition-colors duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
  {
    variants: {
      variant: {
        default: "bg-pasir text-arang",
        photo: "bg-white/90 text-arang",
        gold: "bg-emas text-arang",
        dark: "bg-arang text-kapur",
        outline: "border border-arang/25 bg-transparent text-arang",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge };
