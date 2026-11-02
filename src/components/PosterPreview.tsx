import { useEffect, useRef, useState } from "react";
import { renderPoster, type Output } from "../lib/export";
import { noticeHeading, posterAccent } from "../features/content";
import type { Pet, Settings } from "../features/model";
export default function PosterPreview({
  pet,
  photo,
  settings,
  output = "poster",
}: {
  pet: Pet;
  photo: string | null;
  settings: Settings;
  output?: Output;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    if (!photo) return;
    renderPoster(pet, photo, settings, output)
      .then((c) => {
        if (active && ref.current) {
          ref.current.width = c.width;
          ref.current.height = c.height;
          ref.current.getContext("2d")!.drawImage(c, 0, 0);
          setError("");
        }
      })
      .catch(() => {
        if (active)
          setError("Preview unavailable. Try choosing your photo again.");
      });
    return () => {
      active = false;
    };
  }, [pet, photo, settings, output]);
  return photo ? (
    <>
      <canvas
        className="poster-canvas"
        ref={ref}
        role="img"
        aria-label={`${noticeHeading(pet)} preview for ${pet.name || "your pet"}`}
      />
      {error && <p role="alert">{error}</p>}
    </>
  ) : (
    <div className="blank-poster">
      <span style={{ backgroundColor: posterAccent(pet, settings) }}>
        {noticeHeading(pet)}
      </span>
      <div className="photo-placeholder">
        Your pet’s photo
        <br />
        <small>A familiar face helps people remember.</small>
      </div>
      <strong>{pet.name || "Your pet. Your poster."}</strong>
      <p>Your details will appear here as you go.</p>
    </div>
  );
}
