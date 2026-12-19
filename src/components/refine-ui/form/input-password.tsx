"use client";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

type InputPasswordProps = React.ComponentProps<"input">;

export const InputPassword = ({ className, ...props }: InputPasswordProps) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className={cn("relative")}>
      <Input
        type={showPassword ? "text" : "password"}
        className={cn("pr-12", className)}
        {...props}
      />
      <button
        type="button"
        aria-label={showPassword ? "Hide password" : "Show password"}
        disabled={props.disabled}
        className="absolute top-1/2 right-0 grid size-11 -translate-y-1/2 place-items-center rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        onClick={() => setShowPassword(!showPassword)}
      >
        {showPassword ? (
          <EyeOff size={18} className={cn("text-muted-foreground")} />
        ) : (
          <Eye size={18} className={cn("text-muted-foreground")} />
        )}
      </button>
    </div>
  );
};

InputPassword.displayName = "InputPassword";
