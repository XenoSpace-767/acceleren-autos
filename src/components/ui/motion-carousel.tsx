"use client";

import React, {
  createContext,
  useContext,
  useRef,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
  type CSSProperties,
} from "react";
import {
  motion,
  useMotionValue,
  useTransform as baseUseTransform,
  animate,
  type MotionValue,
  type PanInfo,
} from "motion/react";

interface TickerItemContextValue {
  offset: MotionValue<number>;
  index: number;
  activeIndex: number;
  position: MotionValue<number>;
  isActive: boolean;
  props: {
    className?: string;
    style?: any;
    onClick?: () => void;
  };
}

const TickerItemContext = createContext<TickerItemContextValue | null>(null);

export function useTickerItem(): TickerItemContextValue {
  const context = useContext(TickerItemContext);
  if (!context) {
    throw new Error("useTickerItem must be used within a Carousel item");
  }
  return context;
}

/**
 * Enhanced useTransform supporting:
 * 1. Functional: useTransform(value, (v) => ...)
 * 2. Standard: useTransform(value, [in], [out], options)
 * 3. Multi-map: useTransform(value, [in], { prop1: [out1], prop2: [out2] }, options)
 */
export function useTransform<T = any>(
  value: MotionValue<number>,
  fn: (v: number) => T
): MotionValue<T>;
export function useTransform<T = any>(
  value: MotionValue<number>,
  input: number[],
  output: T[],
  options?: any
): MotionValue<T>;
export function useTransform<M extends Record<string, any[]>>(
  value: MotionValue<number>,
  input: number[],
  outputMap: M,
  options?: any
): { [K in keyof M]: MotionValue<any> };
export function useTransform(
  value: MotionValue<number>,
  inputOrFn: any,
  outputOrMap?: any,
  options?: any
): any {
  if (typeof inputOrFn === "function") {
    return (baseUseTransform as any)(value, inputOrFn);
  }

  if (
    outputOrMap &&
    typeof outputOrMap === "object" &&
    !Array.isArray(outputOrMap)
  ) {
    const results: Record<string, MotionValue<any>> = {};
    for (const key of Object.keys(outputOrMap)) {
      results[key] = (baseUseTransform as any)(
        value,
        inputOrFn,
        outputOrMap[key],
        options
      );
    }
    return results;
  }

  return (baseUseTransform as any)(value, inputOrFn, outputOrMap, options);
}

export interface CarouselProps {
  items: ReactNode[];
  className?: string;
  gap?: number;
  overflow?: boolean;
  itemSize?: "manual" | "auto" | number;
  safeMargin?: number;
  spacing?: number;
  activeIndex?: number;
  position?: MotionValue<number>;
  onChange?: (index: number) => void;
  onUserInteractionStart?: () => void;
  onUserInteractionEnd?: () => void;
}

export function Carousel({
  items,
  className = "",
  spacing = 240,
  activeIndex: controlledIndex,
  position: externalPosition,
  onChange,
  onUserInteractionStart,
  onUserInteractionEnd,
}: CarouselProps) {
  const count = items.length;
  const internalPosition = useMotionValue(controlledIndex ?? 0);
  const position = externalPosition ?? internalPosition;

  const [activeIndex, setActiveIndex] = useState(controlledIndex ?? 0);
  const dragStartPos = useRef(0);
  const isDragging = useRef(false);

  // Sync internal active index with position
  useEffect(() => {
    const unsub = position.on("change", (latest) => {
      const nearest = Math.round(latest);
      const clamped = Math.max(0, Math.min(count - 1, nearest));
      setActiveIndex(clamped);
    });
    return unsub;
  }, [position, count]);

  // Sync external controlled index to position with a snappy spring
  useEffect(() => {
    if (controlledIndex !== undefined) {
      if (Math.abs(position.get() - controlledIndex) > 0.05) {
        animate(position, controlledIndex, {
          type: "spring",
          stiffness: 380,
          damping: 30,
          mass: 0.6,
        });
      }
    }
  }, [controlledIndex, position]);

  const snapTo = useCallback(
    (targetIndex: number) => {
      const clamped = Math.max(0, Math.min(count - 1, targetIndex));
      animate(position, clamped, {
        type: "spring",
        stiffness: 380,
        damping: 30,
        mass: 0.6,
      });
      onChange?.(clamped);
    },
    [count, position, onChange]
  );

  const handleDragStart = () => {
    isDragging.current = true;
    dragStartPos.current = position.get();
    onUserInteractionStart?.();
  };

  const handleDrag = (_: any, info: PanInfo) => {
    const deltaIndex = info.offset.x / spacing;
    position.set(dragStartPos.current - deltaIndex);
  };

  const handleDragEnd = (_: any, info: PanInfo) => {
    isDragging.current = false;
    // Account for swipe velocity
    const velocityFactor = info.velocity.x / 800;
    const projected = position.get() - velocityFactor;
    const target = Math.round(projected);
    snapTo(target);
    onUserInteractionEnd?.();
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        snapTo(activeIndex - 1);
      } else if (e.key === "ArrowRight") {
        snapTo(activeIndex + 1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, snapTo]);

  return (
    <div className={`relative select-none ${className}`}>
      <motion.ul
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.15}
        onDragStart={handleDragStart}
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        className="relative flex h-full w-full items-center justify-center p-0 m-0 list-none cursor-grab active:cursor-grabbing"
        style={{ perspective: 1000 }}
      >
        {items.map((item, index) => {
          return (
            <CarouselItemProvider
              key={index}
              index={index}
              position={position}
              spacing={spacing}
              isActive={index === activeIndex}
              onSelect={() => {
                onUserInteractionStart?.();
                snapTo(index);
                setTimeout(() => onUserInteractionEnd?.(), 1000);
              }}
            >
              {item}
            </CarouselItemProvider>
          );
        })}
      </motion.ul>
    </div>
  );
}

function CarouselItemProvider({
  children,
  index,
  position,
  spacing,
  isActive,
  onSelect,
}: {
  children: ReactNode;
  index: number;
  position: MotionValue<number>;
  spacing: number;
  isActive: boolean;
  onSelect: () => void;
}) {
  // Continuous offset in pixels: 0 = centered, negative = left, positive = right
  const itemOffset = baseUseTransform(position, (p) => {
    return (index - p) * spacing;
  });

  const contextValue: TickerItemContextValue = {
    offset: itemOffset,
    index,
    activeIndex: Math.round(position.get()),
    position,
    isActive,
    props: {
      className: "absolute flex items-center justify-center cursor-pointer list-none",
      style: {
        transformStyle: "preserve-3d",
        x: itemOffset,
      },
      onClick: onSelect,
    },
  };

  return (
    <TickerItemContext.Provider value={contextValue}>
      {children}
    </TickerItemContext.Provider>
  );
}

export { Typewriter } from "motion-plus-react";
export { splitText } from "motion-plus-dom";
