import { useEffect, useRef, useState } from "react";
import { renderPoster, type Output } from "../lib/export";
import { noticeHeading, posterAccent } from "../features/content";
import { posterWords } from "../features/posterCopy";
import type { Pet, Settings } from "../features/model";
import { posterDesign } from "../features/posterDesigns";
export default function PosterPreview({
  pet,
  photo,
  settings,
  output = "poster",
  previewWidth,
}: {
  pet: Pet;
  photo: string | null;
  settings: Settings;
  output?: Output;
  previewWidth?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    if (!photo) return;
    renderPoster(pet, photo, settings, output, previewWidth)
      .then((c) => {
        if (active && ref.current) {
          ref.current.width = c.width;
          ref.current.height = c.height;
          ref.current.getContext("2d")!.drawImage(c, 0, 0);
          c.width = c.height = 1;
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
  }, [pet, photo, settings, output, previewWidth]);
  const monochrome = output === "poster" && settings.printStyle === "ink";
  const design = monochrome
    ? {
        ...posterDesign(settings.template),
        paper: "#ffffff",
        ink: "#202020",
        layout: "banner",
        font: "Arial",
      }
    : posterDesign(settings.template);
  const accent = monochrome ? "#202020" : posterAccent(pet, settings);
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
    <div
      className="blank-poster"
      data-layout={design.layout}
      style={{
        backgroundColor: design.paper,
        color: design.ink,
        fontFamily: `${design.font}, sans-serif`,
      }}
    >
      <span
        style={{
          backgroundColor:
            !monochrome &&
            ["banner", "bold", "notice", "ribbon"].includes(design.layout)
              ? accent
              : "transparent",
          color: monochrome
            ? accent
            : ["banner", "notice", "ribbon"].includes(design.layout)
              ? "#ffffff"
              : design.layout === "bold"
                ? design.paper
                : accent,
          fontFamily: `${design.font}, sans-serif`,
        }}
      >
        {posterWords(pet).heading}
      </span>
      <div className="photo-placeholder">
        Your pet’s photo
        <br />
        <small>A familiar face helps people remember.</small>
      </div>
      <strong>{pet.name || "Your pet. Your poster."}</strong>
      <p style={{ color: design.ink }}>
        Your details will appear here as you go.
      </p>
    </div>
  );
}
