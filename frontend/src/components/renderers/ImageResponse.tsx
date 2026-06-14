"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { ImageIcon } from "lucide-react";

export interface ImageResponseProps {
  imageUrl: string;
  caption: string;
  source?: string;
}

const FALLBACK_IMG = "https://picsum.photos/seed/copilotkit/1200/675";

export function ImageResponse({ imageUrl, caption, source }: ImageResponseProps) {
  const [src, setSrc] = useState(imageUrl);
  const [failed, setFailed] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={failed ? FALLBACK_IMG : src}
          alt={caption}
          className="h-full w-full object-cover"
          loading="lazy"
          onError={() => {
            if (!failed) {
              setFailed(true);
              setSrc(FALLBACK_IMG);
            }
          }}
        />
        {failed && (
          <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-slate-900/70 px-2 py-1 text-[10px] font-medium text-white backdrop-blur">
            <ImageIcon className="h-3 w-3" />
            fallback
          </div>
        )}
      </div>
      <div className="p-3">
        <p className="text-sm text-slate-800">{caption}</p>
        {source && (
          <p className="mt-1 text-xs text-slate-500">Source: {source}</p>
        )}
      </div>
    </motion.div>
  );
}
