"use client";

import { MotionConfig } from "motion/react";
import { Toaster } from "react-hot-toast";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      {children}
      <Toaster position="top-center" toastOptions={{ duration: 4000, style: { background: "#12241d", color: "#fff", borderRadius: 8 } }} />
    </MotionConfig>
  );
}
