"use client";

import { useState, type ReactNode } from "react";
import PostJobModal from "./PostJobModal";

/** Anywhere a "Post a Job" affordance should open the popup, not the /submit page. */
export default function PostJobTrigger({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        {children}
      </button>
      <PostJobModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
