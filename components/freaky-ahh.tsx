"use client";

import { useEffect, useState } from "react";

type Animation = {
  row: number;
  durations: number[];
};

const animations: Animation[] = [
  {
    row: 0,
    durations: [280, 110, 110, 140, 140, 320],
  },
  {
    row: 1,
    durations: [120, 120, 120, 120, 120, 120, 120, 220],
  },
  {
    row: 2,
    durations: [120, 120, 120, 120, 120, 120, 120, 220],
  },
  {
    row: 3,
    durations: [140, 140, 140, 280],
  },
  {
    row: 4,
    durations: [140, 140, 140, 140, 280],
  },
  {
    row: 5,
    durations: [140, 140, 140, 140, 140, 140, 140, 240],
  },
  {
    row: 6,
    durations: [150, 150, 150, 150, 150, 260],
  },
  {
    row: 7,
    durations: [120, 120, 120, 120, 120, 220],
  },
  {
    row: 8,
    durations: [150, 150, 150, 150, 150, 280],
  },
];

const timeline = animations.flatMap((animation) =>
  animation.durations.map((duration, frame) => ({
    duration,
    frame,
    row: animation.row,
  })),
);

export function FreakyAhh() {
  const [stepIndex, setStepIndex] = useState(0);
  const step = timeline[stepIndex];

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setStepIndex((current) => (current + 1) % timeline.length);
    }, step.duration);

    return () => window.clearTimeout(timer);
  }, [step.duration, stepIndex]);

  const x = (step.frame / 7) * 100;
  const y = (step.row / 10) * 100;

  return (
    <div
      aria-label="Animated Freaky Apple"
      className="aspect-[12/13] w-48 bg-no-repeat [image-rendering:auto] sm:w-64 lg:w-72"
      role="img"
      style={{
        backgroundImage: "url('/pets/freaky-apple/spritesheet.webp')",
        backgroundPosition: `${x}% ${y}%`,
        backgroundSize: "800% 1100%",
      }}
    />
  );
}
