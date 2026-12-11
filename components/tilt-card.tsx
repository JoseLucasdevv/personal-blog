"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";

const tiltMedia =
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const tiltProperties = ["--tilt-x", "--tilt-y", "--light-x", "--light-y"];

export function TiltCard({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  const surface = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function move({
    currentTarget,
    clientX,
    clientY,
    pointerType,
  }: PointerEvent<HTMLDivElement>) {
    if (pointerType === "touch" || !matchMedia(tiltMedia).matches) return;

    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const layer = surface.current;
      if (!layer) return;

      // Measure the stationary wrapper so the moving surface cannot change its own coordinates.
      const { left, top, width, height } = currentTarget.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (clientX - left) / width));
      const y = Math.min(1, Math.max(0, (clientY - top) / height));

      layer.style.setProperty("--tilt-x", `${(0.5 - y) * 18}deg`);
      layer.style.setProperty("--tilt-y", `${(x - 0.5) * 22}deg`);
      layer.style.setProperty("--light-x", `${x * 100}%`);
      layer.style.setProperty("--light-y", `${y * 100}%`);
      layer.dataset.tilting = "";
    });
  }

  function reset() {
    cancelAnimationFrame(frame.current);
    const layer = surface.current;
    if (!layer) return;

    delete layer.dataset.tilting;
    for (const property of tiltProperties) layer.style.removeProperty(property);
  }

  return (
    <div
      className={`tilt-card ${className}`}
      onPointerMove={move}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      <div className="tilt-surface" ref={surface}>
        {children}
      </div>
    </div>
  );
}
