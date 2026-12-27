"use client";

import { Camera } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef } from "react";
import toast from "react-hot-toast";

export const IMAGE_TYPES = "image/jpeg,image/png,image/webp";
const MAX_MB = 4;

export function checkImage(file: File) {
  if (!IMAGE_TYPES.split(",").includes(file.type)) return "Choose a JPG, PNG or WebP image.";
  if (file.size > MAX_MB * 1024 * 1024) return `Images must be smaller than ${MAX_MB} MB.`;
  return null;
}

// A round profile photo picker with a local preview.
export function AvatarPicker({ file, current, onPick }: { file: File | null; current?: string; onPick: (file: File) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);
  const src = preview ?? current;

  return (
    <div className="flex items-center gap-4">
      <span className="relative grid size-18 shrink-0 place-items-center overflow-hidden rounded-full bg-leaf-tint text-leaf">
        {src ? <Image src={src} alt="Profile photo" fill unoptimized sizes="72px" className="object-cover" /> : <Camera className="size-7" aria-hidden />}
      </span>
      <div>
        <button type="button" className="font-semibold text-leaf hover:underline" onClick={() => input.current?.click()}>
          {src ? "Change photo" : "Add profile photo"}
        </button>
        <p className="text-sm text-muted">JPG, PNG or WebP, up to {MAX_MB} MB</p>
        <input
          ref={input} type="file" accept={IMAGE_TYPES} className="sr-only" tabIndex={-1} aria-label="Profile photo"
          onChange={(event) => {
            const picked = event.target.files?.[0];
            if (!picked) return;
            const problem = checkImage(picked);
            if (problem) toast.error(problem);
            else onPick(picked);
          }}
        />
      </div>
    </div>
  );
}
