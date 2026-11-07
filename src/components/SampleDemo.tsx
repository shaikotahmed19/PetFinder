import { useState } from "react";
import { defaultSettings, type Pet } from "../features/model";
import { samplePet, samplePhoto } from "../features/sample";
import { caption } from "../features/content";
import type { Output } from "../lib/export";
import PosterPreview from "./PosterPreview";

export default function SampleDemo({ onCreate }: { onCreate: () => void }) {
  const [notice, setNotice] = useState<Pet["notice"]>("lost");
  const [output, setOutput] = useState<Output>("poster");
  const pet = { ...samplePet, notice };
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
          Sample photo and fictional details. This is not a real missing-pet
          report.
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

        <PosterPreview
          pet={pet}
          photo={samplePhoto}
          settings={defaultSettings}
          output={output}
        />
      </div>
    </section>
  );
}
