"use client";

import { useEffect, useRef, useState } from "react";
import { Heart } from "lucide-react";
import { useFavorites } from "@/components/providers/favorites-provider";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface FavoriteButtonProps {
  vehicleId: string;
  vehicleName: string;
  variant?: "overlay" | "detail";
  className?: string;
}

export function FavoriteButton({
  vehicleId,
  vehicleName,
  variant = "overlay",
  className,
}: FavoriteButtonProps) {
  const { isFavorite, toggle, hydrated } = useFavorites();
  const [pop, setPop] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active = hydrated && isFavorite(vehicleId);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const handleClick = () => {
    toggle(vehicleId);
    setPop(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setPop(false), 380);
  };

  if (variant === "detail") {
    return (
      <Button
        type="button"
        variant="outline"
        onClick={handleClick}
        aria-pressed={active}
        aria-label={
          active
            ? `Remove ${vehicleName} from saved cars`
            : `Save ${vehicleName} to your shortlist`
        }
        className={cn("w-full", active && "border-primary/60 text-flame", className)}
      >
        <Heart
          className={cn("size-4", pop && "heart-pop", active && "fill-primary text-primary")}
        />
        {active ? "Saved to shortlist" : "Save to shortlist"}
      </Button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={active}
      aria-label={
        active
          ? `Remove ${vehicleName} from saved cars`
          : `Save ${vehicleName} to your shortlist`
      }
      className={cn(
        "grid size-9 place-items-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-all duration-200",
        "hover:scale-110 hover:bg-black/75 active:scale-95",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
    >
      <Heart
        className={cn(
          "size-[18px] transition-colors",
          pop && "heart-pop",
          active && "fill-primary text-primary",
        )}
      />
    </button>
  );
}