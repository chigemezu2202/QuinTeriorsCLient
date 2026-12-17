"use client";

import { useTheme } from "@/components/refine-ui/theme/theme-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Monitor, Moon, Sun } from "lucide-react";

const modes = {
  light: { icon: Sun, next: "dark" },
  dark: { icon: Moon, next: "system" },
  system: { icon: Monitor, next: "light" },
} as const;

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const { icon: Icon, next } = modes[theme];
  const label = `Current theme is ${theme}. Switch to ${next} theme`;

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label={label}
      title={label}
      onClick={() => setTheme(next)}
      className={cn(
        "size-10 rounded-full border-sidebar-ring/40 bg-transparent text-sidebar-ring",
        "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-sidebar-ring",
        "dark:border-sidebar-ring/40 dark:bg-transparent dark:hover:bg-sidebar-accent",
        className
      )}
    >
      <Icon aria-hidden="true" />
    </Button>
  );
}
