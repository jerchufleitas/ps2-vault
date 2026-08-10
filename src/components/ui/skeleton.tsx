import React from "react";
import { cn } from "../../lib/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-xl bg-white/10 backdrop-blur-md border border-white/5", className)}
      {...props}
    />
  );
}

export { Skeleton };
