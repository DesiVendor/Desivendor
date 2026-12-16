"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { CloseIcon } from "@/components/ui/icons";

export type GalleryPhoto = { src: string; alt: string; width: number; height: number };

type Labels = { open: string; close: string; previous: string; next: string };

/** Photo grid with an accessible lightbox (native <dialog>, keyboard arrows, Escape to close). */
export function PhotoGallery({ photos, labels }: { photos: GalleryPhoto[]; labels: Labels }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);

  const open = (i: number) => {
    setIndex(i);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();
  const step = useCallback(
    (dir: 1 | -1) => setIndex((i) => (i === null ? i : (i + dir + photos.length) % photos.length)),
    [photos.length],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    const onClose = () => setIndex(null);
    dialog.addEventListener("keydown", onKey);
    dialog.addEventListener("close", onClose);
    return () => {
      dialog.removeEventListener("keydown", onKey);
      dialog.removeEventListener("close", onClose);
    };
  }, [step]);

  const current = index === null ? null : photos[index];

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {photos.map((p, i) => (
          <li key={p.src}>
            <button
              type="button"
              onClick={() => open(i)}
              className="group block aspect-square w-full overflow-hidden rounded-xl bg-mist"
            >
              <Image
                src={p.src}
                alt={p.alt}
                width={p.width}
                height={p.height}
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <span className="sr-only">{labels.open}</span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        className="m-auto max-h-[92dvh] w-[min(96vw,1100px)] bg-transparent p-0 backdrop:bg-midnight/90"
        aria-label={current?.alt}
        onClick={(e) => e.target === dialogRef.current && close()}
      >
        {current && (
          <div className="relative">
            <Image
              src={current.src}
              alt={current.alt}
              width={current.width}
              height={current.height}
              sizes="96vw"
              className="mx-auto max-h-[80dvh] w-auto rounded-lg object-contain"
            />
            <p className="mt-3 text-center text-white">{current.alt}</p>
            <div className="mt-3 flex justify-center gap-3">
              {photos.length > 1 && (
                <>
                  <button type="button" onClick={() => step(-1)} className="rounded-full bg-white px-5 py-2 font-semibold text-night">
                    {labels.previous}
                  </button>
                  <button type="button" onClick={() => step(1)} className="rounded-full bg-white px-5 py-2 font-semibold text-night">
                    {labels.next}
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={close}
                className="inline-flex items-center gap-2 rounded-full bg-marigold px-5 py-2 font-semibold text-midnight"
                autoFocus
              >
                <CloseIcon className="h-5 w-5" />
                {labels.close}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
