"use client";

import { useState } from "react";
import type { VideoAsset } from "@/types";
import Button from "./Button";
import ShowreelModal from "./ShowreelModal";

export default function TrailerButton({ video, youtubeId, title, label = "Watch trailer" }: { video?: VideoAsset; youtubeId?: string; title: string; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)} variant="solid" cursor="Play">
        {label}
      </Button>
      <ShowreelModal open={open} onClose={() => setOpen(false)} video={video} youtubeId={youtubeId} title={`${title} · Trailer`} />
    </>
  );
}
