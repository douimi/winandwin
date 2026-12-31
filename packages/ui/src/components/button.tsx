import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import * as React from 'react'
import { cn } from '../lib/utils'

const buttonVariants = cva(
  // Base — tighter focus, faster transitions, shadcn-style rounding
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-[background-color,border-color,color,transform] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.98]',
  {
    variants: {
      variant: {
        // Primary CTA — one per screen
        default:
          'bg-primary text-primary-foreground hover:bg-primary-hover',
        // Ink — strong neutral action next to (or instead of) the primary one
        ink: 'bg-foreground text-background hover:bg-foreground/85',
        // Destructive
        destructive:
          'bg-destructive text-destructive-foreground hover:bg-destructive/85',
        // Outline — bordered, subtle hover
        outline:
          'border border-input bg-card text-foreground hover:border-foreground/40 hover:bg-secondary',
        // Secondary — neutral chip-style
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        // Ghost — for low-emphasis actions inline with text
        ghost: 'hover:bg-secondary',
        // Link — pure typographic action
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 px-3 text-[13px]',
        lg: 'h-12 px-6 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
  },
)
Button.displayName = 'Button'

export { Button, buttonVariants }
