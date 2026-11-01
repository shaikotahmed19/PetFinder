import { useEffect, useState } from "react";
import {
  defaultSettings,
  emptyPet,
  localDate,
  type Pet,
} from "../features/model";
import { caption } from "../features/content";
import { loadImage } from "../lib/image";
import type { Output } from "../lib/export";
import PosterPreview from "./PosterPreview";

export default function SampleDemo({ onCreate }: { onCreate: () => void }) {
  const [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<Pet["notice"]>("lost");
  const [output, setOutput] = useState<Output>("poster");
  useEffect(() => {
    let active = true;
    loadImage("/sample-pet.svg")
      .then((image) => {
        const c = document.createElement("canvas");
        c.width = 1000;
        c.height = 700;
        c.getContext("2d")!.drawImage(image, 0, 0);
        if (active) setPhoto(c.toDataURL("image/jpeg", 0.9));
      })
      .catch(() => {
        if (active)
          setError(
            "The sample could not load. You can still create your own poster.",
          );
      });
    return () => {
      active = false;
    };
  }, []);
  const pet: Pet = {
    ...emptyPet,
    notice,
    name: "Charlie",
    color: "Golden brown",
    features: "Green collar and white muzzle.",
    date: localDate(),
    area: "Sample Park",
    city: "Example City",
    country: "United States",
    email: "sample@example.com",
  };
  return (
    <section
      className="sample-demo shell"
      id="sample-demo"
      aria-label="Sample kit demo"
    >
      <div className="sample-demo-copy">
        <div className="eyebrow">TRY IT FIRST</div>
        <h2>One set of details. A whole kit to share.</h2>
        <p>
          Explore a sample poster, social post and story. Your own draft stays
          untouched.
        </p>
        <div className="notice-switch" aria-label="Sample notice type">
          {(["lost", "found", "reunited"] as const).map((kind) => (
            <button
              key={kind}
              aria-pressed={notice === kind}
              onClick={() => setNotice(kind)}
            >
              {kind === "lost"
                ? "Lost"
                : kind === "found"
                  ? "Found"
                  : "Reunited"}
            </button>
          ))}
        </div>
        <p className="sample-disclaimer">
          Sample illustration and fictional details. This is not a real
          missing-pet report.
        </p>
        <details className="sample-caption-details">
          <summary>See the matching caption</summary>
          <p>{caption(pet)}</p>
        </details>
        <button className="button" onClick={onCreate}>
          Create my own kit
        </button>
      </div>
      <div className="sample-demo-preview">
        <div className="sample-formats" aria-label="Sample image format">
          {(["poster", "square", "story"] as const).map((kind) => (
            <button
              key={kind}
              aria-pressed={output === kind}
              onClick={() => setOutput(kind)}
            >
              {kind === "poster"
                ? "Print poster"
                : kind === "square"
                  ? "Social post"
                  : "Story"}
            </button>
          ))}
        </div>
        <span className="sample-badge">SAMPLE</span>
        {photo ? (
          <PosterPreview
            pet={pet}
            photo={photo}
            settings={defaultSettings}
            output={output}
          />
        ) : (
          <p role="status">{error || "Loading sample…"}</p>
        )}
      </div>
    </section>
  );
}
