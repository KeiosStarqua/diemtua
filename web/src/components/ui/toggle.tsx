import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { Toggle as TogglePrimitive } from 'radix-ui'

const toggleVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full text-[13px] font-medium whitespace-nowrap transition-colors outline-none hover:bg-primary-soft focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-[state=on]:border-primary data-[state=on]:bg-primary-soft data-[state=on]:font-semibold data-[state=on]:text-primary-hover [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
  {
    variants: {
      variant: {
        default: 'border border-line bg-surface text-ink',
        outline:
          'border border-line bg-surface text-ink shadow-xs hover:bg-primary-soft hover:text-ink',
      },
      size: {
        default: 'min-h-9 min-w-9 px-3 py-1.5',
        sm: 'min-h-8 min-w-8 px-2.5 py-1',
        lg: 'min-h-11 min-w-11 px-4 py-2',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Toggle({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> &
  VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
