import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/**
 * Tombol dasar Nandara Build (design.md §14 — gaya tegas kontraktor gagah).
 * Primer: emas di atas arang/terang (kontras 7,3:1). Sekunder: outline tegas.
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-[0.8125rem] font-bold uppercase tracking-[0.08em] cursor-pointer transition duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emas-ink active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "rounded-sharp border border-emas bg-emas text-arang hover:border-emas-muda hover:bg-emas-muda",
        primary:
          "rounded-sharp border border-emas bg-emas text-arang hover:border-emas-muda hover:bg-emas-muda",
        dark: "rounded-sharp border border-arang bg-arang text-kapur hover:border-beton hover:bg-beton",
        outline:
          "rounded-sharp border-[1.5px] border-arang bg-transparent text-arang hover:bg-arang hover:text-kapur",
        outlineDark:
          "rounded-sharp border-[1.5px] border-emas/80 bg-transparent text-kapur hover:border-emas hover:bg-emas/15 focus-visible:outline-emas",
        secondary:
          "rounded-sharp border border-garis bg-pasir text-arang hover:border-arang/40 hover:bg-batu",
        ghost: "rounded-sharp border border-transparent bg-transparent text-arang hover:bg-pasir",
        destructive:
          "rounded-sharp border border-danger bg-danger text-kapur hover:border-danger/90 hover:bg-danger/90",
        link: "border-0 bg-transparent px-0 text-emas-ink underline-offset-4 hover:text-arang hover:underline",
        /* §16 — varian pill homepage ala referensi Steevlp (Title Case, bukan uppercase) */
        pillGold:
          "rounded-full border border-emas bg-emas font-sans text-[0.9375rem] font-semibold normal-case tracking-normal text-arang hover:border-emas-muda hover:bg-emas-muda",
        pillWhite:
          "rounded-full border border-white bg-white font-sans text-[0.9375rem] font-semibold normal-case tracking-normal text-arang shadow-[var(--shadow-card)] hover:bg-kapur",
        pillOutlineLight:
          "rounded-full border-[1.5px] border-arang/25 bg-transparent font-sans text-[0.9375rem] font-medium normal-case tracking-normal text-arang hover:border-arang hover:bg-arang hover:text-kapur",
        pillOutlineDark:
          "rounded-full border border-kapur/40 bg-arang/35 font-sans text-[0.9375rem] font-medium normal-case tracking-normal text-kapur hover:border-kapur hover:bg-kapur hover:text-arang focus-visible:outline-emas",
      },
      size: {
        default: "min-h-12 px-6 py-2.5",
        sm: "min-h-10 px-4 py-2 text-xs",
        lg: "min-h-14 px-8 py-3 text-sm",
        icon: "h-11 w-11 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
