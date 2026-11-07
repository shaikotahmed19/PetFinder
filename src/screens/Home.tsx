import AppLink from "../components/AppLink";
import DownloadCounter from "../components/DownloadCounter";
import { useState } from "react";
import ClinicCard from "../components/ClinicCard";
import PosterPreview from "../components/PosterPreview";
import { samplePet, samplePhoto } from "../features/sample";
import { defaultSettings } from "../features/model";
import SampleDemo from "../components/SampleDemo";
import {
  ArrowRight,
  ArrowUpRight,
  ClipboardList,
  FileText,
  ShieldCheck,
  Upload,
} from "lucide-react";
import type { View } from "../features/navigation";
export default function Home({ navigate }: { navigate: (view: View) => void }) {
  const [demo, setDemo] = useState(false);
  const [social, setSocial] = useState(false);
  return (
    <>
      <section className="hero shell">
        <div className="hero-copy">
          <h1>Lost or found a pet? Make a poster with their photo.</h1>
          <p className="hero-description">
            Get a printable flyer, a social image, and a caption. Free, no
            sign-up.
          </p>
          <div className="hero-actions">
            <AppLink className="button" view="create" navigate={navigate}>
              Create a pet poster <ArrowRight size={19} />
            </AppLink>
            <button
              className="text-button sample-demo-link"
              onClick={() => {
                setDemo(true);
                requestAnimationFrame(() =>
                  document
                    .getElementById("sample-demo")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" }),
                );
              }}
            >
              Try a sample kit <ArrowRight size={16} />
            </button>
          </div>
        </div>
        <div className="sample-spread" data-social={social}>
          {(["poster", "square"] as const).map((output) => (
            <figure key={output} className={output}>
              <PosterPreview
                pet={samplePet}
                photo={samplePhoto}
                settings={defaultSettings}
                output={output}
                previewWidth={540}
              />
              <figcaption>
                {output === "poster"
                  ? "Sample print poster"
                  : "Sample social image"}
              </figcaption>
            </figure>
          ))}
          <button
            className="text-button format-flip"
            onClick={() => setSocial(!social)}
          >
            {social ? "View print poster" : "View social image"}{" "}
            <ArrowRight size={16} />
          </button>
          <small className="photo-credit">
            Fictional notice · Photo by Elf, edited by Djmirko and FT2.{" "}
            <a href="https://commons.wikimedia.org/wiki/File:YellowLabradorLooking_new.jpg">
              Source
            </a>
            {" · "}
            <a href="https://creativecommons.org/licenses/by-sa/3.0/">
              Sample images licensed CC BY-SA 3.0
            </a>
          </small>
        </div>
      </section>
      {demo && <SampleDemo onCreate={() => navigate("create")} />}
      <section
        className="benefits shell"
        aria-label="Your poster and sharing toolkit"
      >
        <article>
          <span className="benefit-icon">
            <FileText />
          </span>
          <div>
            <h2>Free printable pet posters</h2>
            <p>
              Make a lost dog, missing cat, or other pet poster in PDF or PNG.
            </p>
          </div>
        </article>
        <article>
          <span className="benefit-icon">
            <Upload />
          </span>
          <div>
            <h2>Reach your community</h2>
            <p>Social images and captions that are easy to share.</p>
          </div>
        </article>
        <article>
          <span className="benefit-icon">
            <ClipboardList />
          </span>
          <div>
            <h2>Know what to do next</h2>
            <p>A practical checklist, one manageable step at a time.</p>
            <AppLink
              className="text-button"
              view="checklist"
              navigate={navigate}
            >
              What to do right now <ArrowRight size={16} />
            </AppLink>
          </div>
        </article>
      </section>
      <section className="how shell" id="how-it-works">
        <div>
          <div className="eyebrow">SIMPLE STEPS. MEANINGFUL ACTION.</div>
          <h2>
            From your photo
            <br />
            to a ready-to-share poster.
          </h2>
          <p>
            Create the files here. Choose where to print, post and share them.
          </p>
          <AppLink className="text-button" view="create" navigate={navigate}>
            Make your poster <ArrowRight size={17} />
          </AppLink>
        </div>
        <ol>
          {[
            [
              "01",
              "Tell us about your pet",
              "Add a photo, a few details, and a safe way to reach you.",
            ],
            [
              "02",
              "Make it easy to help",
              "Download your poster, social images and a matching caption.",
            ],
            [
              "03",
              "Take the next right step",
              "Follow your search checklist and keep track of sightings.",
            ],
          ].map(([n, title, desc]) => (
            <li key={n}>
              <span>{n}</span>
              <div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="privacy-strip shell">
        <ShieldCheck size={28} />
        <div>
          <strong>Your pet’s story stays in your hands.</strong>
          <p>
            No accounts or hidden photo uploads. Your photos and draft stay in
            this browser.
          </p>
        </div>
        <AppLink className="text-button" view="privacy" navigate={navigate}>
          Our privacy promise <ArrowUpRight size={16} />
        </AppLink>
      </section>
      <ClinicCard />
      <DownloadCounter />
    </>
  );
}
