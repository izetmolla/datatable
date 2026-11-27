"use client"

/**
 * Datatable-scoped Command wrappers.
 * Keeps filter/menu hover + sticky-highlight behavior out of shared `@/components/ui`.
 */

import * as React from "react"
import { cn } from "cn"
import {
  Command as CommandBase,
  CommandDialog,
  CommandInput,
  CommandList as CommandListBase,
  CommandEmpty,
  CommandGroup,
  CommandItem as CommandItemBase,
  CommandShortcut,
  CommandSeparator,
} from "@/components/ui/command"

function getCommandRoot(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null
  return target.closest<HTMLElement>("[data-slot=command]")
}

function Command({
  onKeyDown,
  ...props
}: React.ComponentProps<typeof CommandBase>) {
  return (
    <CommandBase
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented) return
        if (
          event.key === "ArrowDown" ||
          event.key === "ArrowUp" ||
          event.key === "Home" ||
          event.key === "End"
        ) {
          event.currentTarget.dataset.keyboardActive = ""
          delete event.currentTarget.dataset.pointerInside
        }
      }}
      {...props}
    />
  )
}

function CommandList({
  onPointerEnter,
  onPointerLeave,
  onPointerMove,
  ...props
}: React.ComponentProps<typeof CommandListBase>) {
  return (
    <CommandListBase
      onPointerEnter={(event) => {
        const root = getCommandRoot(event.currentTarget)
        if (root) {
          root.dataset.pointerInside = ""
          delete root.dataset.keyboardActive
        }
        onPointerEnter?.(event)
      }}
      onPointerMove={(event) => {
        const root = getCommandRoot(event.currentTarget)
        if (root) {
          root.dataset.pointerInside = ""
          delete root.dataset.keyboardActive
        }
        onPointerMove?.(event)
      }}
      onPointerLeave={(event) => {
        const root = getCommandRoot(event.currentTarget)
        if (root) {
          delete root.dataset.pointerInside
          delete root.dataset.keyboardActive
        }
        onPointerLeave?.(event)
      }}
      {...props}
    />
  )
}

function CommandItem({
  className,
  ...props
}: React.ComponentProps<typeof CommandItemBase>) {
  return (
    <CommandItemBase
      className={cn(
        // Override shared muted sticky selection with accent hover; only keep
        // data-selected styles while the pointer is in the list (or keyboard nav).
        "cursor-pointer rounded-md transition-colors hover:bg-accent hover:text-accent-foreground data-selected:bg-transparent data-selected:text-inherit data-selected:*:[svg]:text-inherit in-data-[pointer-inside]:data-selected:bg-accent in-data-[pointer-inside]:data-selected:text-accent-foreground in-data-[pointer-inside]:data-selected:*:[svg]:text-accent-foreground in-data-[keyboard-active]:data-selected:bg-accent in-data-[keyboard-active]:data-selected:text-accent-foreground in-data-[keyboard-active]:data-selected:*:[svg]:text-accent-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
}
