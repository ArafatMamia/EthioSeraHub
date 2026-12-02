"use client";

import { useEffect, useState } from "react";
import { countdownLabel } from "@/data/jobs";

type Props = {
  deadline: string;
  /** Server-rendered first value so the page paints without a flash. */
  initial?: string;
  className?: string;
};

/** Counts down to a job deadline every second: "2d 05:12:33". */
export default function Countdown({ deadline, initial = "", className }: Props) {
  const [label, setLabel] = useState(initial);

  useEffect(() => {
    const tick = () => setLabel(countdownLabel(deadline));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [deadline]);

  // The first client tick can land either side of a second boundary.
  return (
    <span className={className} suppressHydrationWarning>
      {label}
    </span>
  );
}
