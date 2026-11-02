import AppLink from "../components/AppLink";
import DownloadCounter from "../components/DownloadCounter";
import { useState } from "react";
import SampleDemo from "../components/SampleDemo";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCheck,
  ClipboardList,
  FileText,
  Heart,
  MapPin,
  ShieldCheck,
  Upload,
} from "lucide-react";
import type { View } from "../features/navigation";
export default function Home({ navigate }: { navigate: (view: View) => void }) {
  const [demo, setDemo] = useState(false);
  return (
    <>
      <section className="hero shell">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="dot" /> FREE LOST & FOUND PET POSTER MAKER
          </div>
          <h1>
            Pet Posters.
            <br />
            Ready to Print.
            <br />
            Easy to{" "}
            <span className="home-word">
              Share.
              <svg viewBox="0 0 290 20" aria-hidden="true">
                <path d="M3 12 Q145 -3 285 10 M22 18 Q155 5 265 16" />
              </svg>
            </span>
          </h1>
          <p className="hero-description">
            Make lost, found and reunited pet posters with your own photo. Get a
            print-ready PDF, social images and a matching caption. Free. No
            account needed.
          </p>
          <div className="hero-actions">
            <AppLink className="button" view="create" navigate={navigate}>
              Create a Missing Pet Poster <ArrowRight size={19} />
            </AppLink>
            <AppLink
              className="text-button"
              view="checklist"
              navigate={navigate}
            >
              What To Do Right Now <ArrowUpRight size={17} />
            </AppLink>
          </div>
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
          <div className="hero-reassurance">
            <span>
              <Check size={15} /> No registration
            </span>
            <span>
              <Check size={15} /> Completely free
            </span>
            <span>
              <Check size={15} /> Your data stays yours
            </span>
          </div>
        </div>
        <div
          className="hero-art"
          aria-label="Illustration of a missing pet poster"
        >
          <div className="art-grid" />
          <div className="floating-note">
            <Heart size={18} />
            <div>
              Your photo.<strong>Your poster, made simple.</strong>
            </div>
          </div>
          <div className="sample-poster">
            <div className="sample-top">READY TO PRINT AND SHARE</div>
            <div className="sample-title">MISSING PET</div>
            <div className="pet-illustration">
              <svg
                viewBox="0 0 360 270"
                role="img"
                aria-label="Illustrated dog and cat"
              >
                <ellipse cx="182" cy="251" rx="123" ry="12" fill="#d3caba" />
                <path
                  d="M93 230 Q72 169 105 130 L101 65 Q104 37 131 67 L158 95 Q192 83 216 105 L249 63 Q271 36 269 80 L264 147 Q295 178 272 231Z"
                  fill="#d59b63"
                />
                <path
                  d="M110 117 L108 77 L141 107 M235 108 L260 76 L259 123"
                  fill="#a66e47"
                />
                <path
                  d="M126 143 Q179 118 229 145 L218 211 Q177 243 139 210Z"
                  fill="#f6e7d2"
                />
                <circle cx="142" cy="147" r="6" fill="#293c34" />
                <circle cx="220" cy="147" r="6" fill="#293c34" />
                <path d="M168 173 Q182 163 196 173 L182 186Z" fill="#293c34" />
                <path
                  d="M182 186 Q166 200 157 189 M182 186 Q194 201 205 189"
                  fill="none"
                  stroke="#293c34"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path
                  d="M134 217 Q180 236 229 215 L233 230 Q180 250 130 232Z"
                  fill="#36766b"
                />
                <circle cx="183" cy="237" r="10" fill="#eac16d" />
                <path
                  d="M45 245 L44 190 L36 153 L67 173 Q86 166 104 178 L125 154 L123 203 L131 245Z"
                  fill="#eee9df"
                />
                <path
                  d="M49 196 L44 173 L61 183 M104 183 L119 172 L118 196"
                  fill="#d6b7a7"
                />
                <circle cx="64" cy="207" r="4" fill="#293c34" />
                <circle cx="106" cy="207" r="4" fill="#293c34" />
                <path d="M79 219 L90 219 L84 225Z" fill="#a16c5b" />
                <path
                  d="M55 222 L31 218 M55 230 L30 233 M109 222 L133 219 M109 230 L134 234"
                  stroke="#8b958c"
                  strokeWidth="2"
                />
              </svg>
            </div>
            <div className="sample-name">
              A familiar face.
              <br />A community that cares.
            </div>
            <div className="sample-location">
              <MapPin size={13} /> Last seen in your neighborhood
            </div>
            <div className="sample-contact">
              SEEN THEM? PLEASE GET IN TOUCH.
            </div>
            <span className="sample-caption">
              Illustrative poster · Your photo goes here
            </span>
          </div>
          <div className="floating-ready">
            <span>
              <CheckCheck size={22} />
            </span>
            <div>
              Ready in minutes
              <strong>Print it. Share it. Start searching.</strong>
            </div>
          </div>
          <span className="art-caption">
            Made in your browser. Ready to share.
          </span>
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
          </div>
        </article>
      </section>
      <DownloadCounter />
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
              "Download your poster and share a ready-made social post.",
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
    </>
  );
}
