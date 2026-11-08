import PosterChecks from "./components/PosterChecks";
import SavedDrafts from "./components/SavedDrafts";
import NextSteps from "./components/NextSteps";
import { searchSteps, guidanceSources } from "./features/searchGuidance";
import "./product-refinements.css";
import BrandLogo from "./components/BrandLogo";
import FeedbackLink from "./components/FeedbackLink";
import PetTypePicker from "./components/PetTypePicker";
import AppLink from "./components/AppLink";
import { pages, viewFromLocation, updateSeo } from "./features/seo";
import DownloadDashboard from "./screens/DownloadDashboard";
import HowItWorks from "./screens/HowItWorks";
import SharePanel from "./components/SharePanel";
import CaptionBox from "./components/CaptionBox";
import ThemeControl from "./components/ThemeControl";
import LocationPickers from "./components/LocationPickers";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Download,
  Printer,
  ImagePlus,
  LockKeyhole,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import {
  petSchema,
  fresh,
  localDate,
  parseBackup,
  serializeBackup,
  type Pet,
  type Saved,
} from "./features/model";
import {
  caption,
  toggleChecked,
  filePrefix,
  posterAccent,
} from "./features/content";
import { loadDraft, saveDraft, deleteDraft } from "./lib/storage";
import { processPhoto, download, validateRestoredPhoto } from "./lib/image";
import {
  renderPoster,
  exportImage,
  exportPDF,
  type Output,
} from "./lib/export";
import PosterPreview from "./components/PosterPreview";
import PosterLibrary from "./components/PosterLibrary";
import { posterDesign } from "./features/posterDesigns";
import Home from "./screens/Home";
import type { View } from "./features/navigation";
import { openPrintWindow, printPoster } from "./lib/print";
export default function App({ initialView }: { initialView?: View } = {}) {
  const [view, setView] = useState<View>(
    () =>
      initialView ??
      (typeof window === "undefined"
        ? "home"
        : viewFromLocation(window.location.pathname, window.location.search)),
  );
  useEffect(() => {
    updateSeo(view);
  }, [view]);
  useEffect(() => {
    const pop = () => {
      setView(
        viewFromLocation(window.location.pathname, window.location.search),
      );
      setStatus("");
    };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  const [state, setState] = useState<Saved>(fresh);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState("");
  const [storageStatus, setStorageStatus] = useState("");
  const photoInput = useRef<HTMLInputElement>(null);
  const [photoError, setPhotoError] = useState("");
  const [preparingPhoto, setPreparingPhoto] = useState(false);

  function requestPhoto() {
    setPhotoError("Choose a photo to continue.");
    requestAnimationFrame(() => photoInput.current?.focus());
  }

  const [busy, setBusy] = useState(false);
  const [kitProgress, setKitProgress] = useState("");
  const [generated, setGenerated] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [captionFallback, setCaptionFallback] = useState(false);
  const form = useForm<Pet>({
    resolver: zodResolver(petSchema),
    defaultValues: state.pet,
    mode: "onBlur",
  });
  const pet = form.watch();
  useEffect(() => {
    let active = true;
    loadDraft()
      .then((d) => {
        if (active && d) {
          setState(d);
          form.reset(d.pet);
        }
      })
      .catch(() => {
        if (active)
          setStorageStatus(
            "Browser storage is unavailable. You can still work here; download a backup before leaving.",
          );
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, [form]);
  useEffect(() => {
    const sub = form.watch((values) => {
      setGenerated(false);
      setState((s) => ({ ...s, pet: values as Pet }));
    });
    return () => sub.unsubscribe();
  }, [form]);
  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      saveDraft(state)
        .then(() => setStorageStatus("Draft saved on this device"))
        .catch(() =>
          setStorageStatus(
            "Could not save on this device. Download a backup to keep your work.",
          ),
        );
    }, 600);
    return () => clearTimeout(timer);
  }, [state, ready]);
  function navigate(v: View) {
    setPhotoError("");
    setView(v);
    if (window.location.pathname !== pages[v].path || window.location.search)
      window.history.pushState(null, "", pages[v].path);
    setStatus("");
    window.scrollTo({ top: 0 });
  }
  async function run(task: () => Promise<void>) {
    setBusy(true);
    setStatus("");
    try {
      await task();
    } catch (e) {
      setStatus(
        e instanceof Error
          ? e.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function output(type: Output | "pdf" | "kit") {
    await run(async () => {
      if (!(await form.trigger(undefined, { shouldFocus: true }))) {
        setStatus("Please check the highlighted fields in your pet details.");
        setView("create");
        return;
      }
      if (!state.photo) {
        requestPhoto();
        return;
      }
      if (type === "kit") {
        try {
          const { createKit } = await import("./lib/kit");
          download(
            await createKit(
              form.getValues(),
              state.photo,
              state.settings,
              setKitProgress,
            ),
            `${filePrefix(form.getValues())}-kit.zip`,
          );
          setStatus(
            "Your complete kit is ready. Check your downloads for the ZIP file.",
          );
        } finally {
          setKitProgress("");
        }
        return;
      }
      const canvas = await renderPoster(
        form.getValues(),
        state.photo,
        state.settings,
        type === "pdf" ? "poster" : type,
      );
      if (type === "pdf")
        await exportPDF(
          canvas,
          state.settings.paper,
          `${filePrefix(form.getValues())}-poster.pdf`,
        );
      else
        await exportImage(
          canvas,
          `${filePrefix(form.getValues())}-${type}.png`,
        );
      setStatus("Your file is ready. Check your downloads.");
    });
  }
  function printCurrentPoster() {
    const details = form.getValues();
    if (!petSchema.safeParse(details).success) {
      void form.trigger(undefined, { shouldFocus: true });
      setStatus("Complete the required pet details before printing.");
      return;
    }
    if (!state.photo) {
      requestPhoto();
      return;
    }
    let popup: Window;
    try {
      popup = openPrintWindow();
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : "The print window could not open.",
      );
      return;
    }
    const photo = state.photo;
    void run(async () => {
      try {
        const canvas = await renderPoster(details, photo, state.settings);
        await printPoster(canvas, state.settings.paper, popup);
        setStatus(
          "Your print preview is ready. Use the print dialog to choose a printer or save as PDF.",
        );
      } catch (error) {
        if (!popup.closed) popup.close();
        throw error;
      }
    });
  }
  const updateSettings = (patch: Partial<Saved["settings"]>) =>
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  const field = (
    name: keyof Pet,
    label: string,
    opts: {
      optional?: boolean;
      type?: string;
      wide?: boolean;
      placeholder?: string;
      max?: number;
    } = {},
  ) => (
    <div className={opts.wide ? "field wide" : "field"} key={name}>
      <label htmlFor={name}>
        {label} {opts.optional && <span>(optional)</span>}
      </label>
      <input
        id={name}
        type={opts.type || "text"}
        maxLength={opts.max || 250}
        max={opts.type === "date" ? localDate() : undefined}
        placeholder={opts.placeholder}
        {...form.register(name)}
        aria-invalid={!!form.formState.errors[name]}
        aria-describedby={
          form.formState.errors[name] ? `${name}-error` : undefined
        }
      />
      {form.formState.errors[name] && (
        <small className="error" id={`${name}-error`}>
          {form.formState.errors[name]?.message}
        </small>
      )}
    </div>
  );
  const checklist = searchSteps(pet);
  const checkedCount = checklist.filter(([id]) =>
    state.checked.includes(id),
  ).length;
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header>
        <div className="nav-shell">
          <a
            className="brand"
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate("home");
            }}
          >
            <BrandLogo />
          </a>
          <nav aria-label="Main navigation">
            <AppLink
              className={view === "create" ? "active" : ""}
              view="create"
              navigate={navigate}
            >
              Poster maker
            </AppLink>
            <AppLink
              className={view === "checklist" ? "active" : ""}
              view="checklist"
              navigate={navigate}
            >
              Search checklist
            </AppLink>
          </nav>
          <ThemeControl />
          <span className="nav-note">
            <LockKeyhole size={13} /> Free. Private. No sign-up.
          </span>
          <AppLink
            className="button small nav-cta"
            view="create"
            navigate={navigate}
          >
            Create a poster <ArrowUpRight size={16} />
          </AppLink>
        </div>
      </header>
      <main id="main">
        {view === "home" && <Home navigate={navigate} />}
        {view === "how" && <HowItWorks navigate={navigate} />}
        {view === "admin" && <DownloadDashboard />}
        {view === "create" && (
          <section className="shell workspace">
            <div className="page-heading">
              <div className="eyebrow">
                YOUR PHOTO. YOUR POSTER. YOUR NEXT STEP.
              </div>
              <h1>
                {pet.notice === "reunited"
                  ? "Let’s make a thank-you card."
                  : pet.notice === "found"
                    ? "Let’s make a found-pet poster."
                    : "Let’s make their poster."}
              </h1>
              <p>
                Start with a photo and the essentials. Add extra details
                whenever you need them.
              </p>
              <span className="save-status">
                <LockKeyhole size={14} />
                {ready
                  ? storageStatus || "Ready to save your draft"
                  : "Loading your saved draft…"}
              </span>
            </div>
            <SavedDrafts
              state={state}
              disabled={!ready || busy}
              onRestore={async (draft) => {
                await saveDraft(draft);
                setPhotoError("");
                setState(draft);
                form.reset(draft.pet);
                setGenerated(false);
                setStatus(
                  "Saved draft loaded. Review its details before exporting.",
                );
              }}
            />
            <div className="editor-grid">
              <form
                noValidate
                onSubmit={form.handleSubmit(
                  () => {
                    if (!state.photo) {
                      requestPhoto();
                      return;
                    }
                    setGenerated(true);
                    setStatus(
                      "Your poster is ready. Download a PDF, print it, or save a social image below.",
                    );
                    document
                      .getElementById("export-panel")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  },
                  () => setStatus("Please check the highlighted fields."),
                )}
              >
                <fieldset disabled={!ready || busy}>
                  <section className="panel quick-start">
                    <div className="eyebrow">
                      QUICK CREATE · NO ACCOUNT NEEDED
                    </div>
                    <h2>What would you like to make?</h2>
                    <div className="notice-switch" aria-label="Notice type">
                      {(
                        [
                          ["lost", "Lost pet", "Create a missing-pet poster"],
                          ["found", "Found pet", "Create a found-pet poster"],
                          ["reunited", "Reunited", "Share a thank-you card"],
                        ] as const
                      ).map(([value, title, hint]) => (
                        <button
                          type="button"
                          key={value}
                          aria-pressed={(pet.notice || "lost") === value}
                          onClick={() => {
                            form.setValue("notice", value, {
                              shouldDirty: true,
                            });
                            form.clearErrors();
                          }}
                        >
                          <strong>{title}</strong>
                          <span>{hint}</span>
                        </button>
                      ))}
                    </div>
                    <p className="helper">
                      Everything is created in this browser. You decide what to
                      download and share.
                    </p>
                  </section>
                  <section className="panel">
                    <div className="section-title">
                      <span>01</span>
                      <div>
                        <h2>A face they’ll remember</h2>
                        <p>Choose a recent, clear photo of your pet.</p>
                      </div>
                    </div>
                    <label className="upload-zone">
                      {state.photo ? (
                        <img className="selected-pet-photo" src={state.photo} alt="Selected pet photo" />
                      ) : (
                        <ImagePlus size={30} aria-hidden="true" />
                      )}
                      <strong>
                        {state.photo
                          ? "Choose a different photo"
                          : "Add your pet’s photo"}
                      </strong>
                      <span>JPEG, PNG or WebP · Up to 12 MB</span>
                      <input
                        ref={photoInput}
                        aria-label="Pet photo"
                        aria-invalid={!!photoError}
                        aria-describedby={photoError ? "photo-error" : undefined}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file)
                            void run(async () => {
                              setPreparingPhoto(true);
                              setPhotoError("");
                              let photo: string;
                              try {
                                photo = await processPhoto(file);
                              } catch (error) {
                                setPhotoError(error instanceof Error ? error.message : "Choose another photo and try again.");
                                return;
                              } finally {
                                setPreparingPhoto(false);
                              }
                              setState((s) => ({
                                ...s,
                                photo,
                                settings: {
                                  ...s.settings,
                                  rotation: 0,
                                  zoom: 1,
                                  x: 50,
                                  y: 50,
                                },
                              }));
                              setGenerated(false);
                            });
                          e.target.value = "";
                        }}
                      />
                    </label>
                    <div role="status">
                      {preparingPhoto && <p>Preparing your photo…</p>}
                      {photoError && <p id="photo-error" className="field-error">{photoError}</p>}
                    </div>
                    {state.photo && (
                      <details className="photo-adjustments">
                        <summary>Adjust photo (optional)</summary>
                        <div className="crop-controls">
                          <label>
                            Zoom
                            <input
                              type="range"
                              min="1"
                              max="3"
                              step=".05"
                              value={state.settings.zoom}
                              onChange={(e) =>
                                updateSettings({ zoom: +e.target.value })
                              }
                            />
                          </label>
                          <label>
                            Horizontal position
                            <input
                              type="range"
                              min="0"
                              max="100"
                              value={state.settings.x}
                              onChange={(e) =>
                                updateSettings({ x: +e.target.value })
                              }
                            />
                          </label>
                          <label>
                            Vertical position
                            <input
                              type="range"
                              min="0"
                              max="100"
                              value={state.settings.y}
                              onChange={(e) =>
                                updateSettings({ y: +e.target.value })
                              }
                            />
                          </label>
                          <button
                            type="button"
                            className="outline small"
                            onClick={() =>
                              updateSettings({
                                rotation: (state.settings.rotation + 90) % 360,
                              })
                            }
                          >
                            <RotateCw size={16} /> Rotate photo
                          </button>
                          <button
                            type="button"
                            className="text-button"
                            onClick={() =>
                              setState((s) => ({ ...s, photo: null }))
                            }
                          >
                            Remove photo
                          </button>
                        </div>
                      </details>
                    )}
                  </section>
                  <section className="panel">
                    <div className="section-title">
                      <span>02</span>
                      <div>
                        <h2>Tell us about your pet</h2>
                        <p>Help someone recognize them at a glance.</p>
                      </div>
                    </div>
                    <div className="form-grid">
                      {field("name", "Pet name", {
                        max: 60,
                        optional: pet.notice === "found",
                        placeholder:
                          pet.notice === "found" ? "If known" : "e.g. Charlie",
                      })}
                      <PetTypePicker form={form} />
                    </div>
                    <details className="extra-details">
                      <summary>
                        {pet.notice === "reunited"
                          ? "Add a personal message"
                          : "Add identifying details"}{" "}
                        <span>(optional)</span>
                      </summary>
                      <p className="helper">
                        {pet.notice === "reunited"
                          ? "Thank the people who helped bring them home."
                          : "Useful for recognising a pet. For found pets, keep a few identifying details private to verify ownership."}
                      </p>
                      <div className="form-grid">
                        {pet.notice !== "reunited" && (
                          <>
                            {field("breed", "Breed", {
                              optional: true,
                              max: 80,
                            })}
                            {field("color", "Primary color", {
                              optional: true,
                              max: 80,
                            })}
                            {field("size", "Size", {
                              optional: true,
                              max: 40,
                              placeholder: "e.g. Medium, about 30 lb",
                            })}
                            {field("features", "Distinguishing features", {
                              optional: true,
                              placeholder: "e.g. White paws, red collar",
                            })}
                          </>
                        )}
                        {field(
                          "additional",
                          pet.notice === "reunited"
                            ? "Your thank-you message"
                            : "Additional helpful information",
                          { optional: true, wide: true, max: 250 },
                        )}
                      </div>
                    </details>
                  </section>
                  {pet.notice !== "reunited" && (
                    <>
                      <section className="panel">
                        <div className="section-title">
                          <span>03</span>
                          <div>
                            <h2>
                              {pet.notice === "found"
                                ? "Where were they found?"
                                : "Where were they last seen?"}
                            </h2>
                            <p>
                              A general area or nearby landmark is enough. Don’t
                              include your home address.
                            </p>
                          </div>
                        </div>
                        <div className="form-grid">
                          <LocationPickers form={form} kind="date" />
                          <LocationPickers form={form} kind="time" />
                          {field("area", "Neighborhood or area", {
                            wide: true,
                            max: 120,
                          })}
                          {field("city", "City", { max: 80 })}
                          {field("region", "State / region", {
                            optional: true,
                            max: 80,
                          })}
                          <LocationPickers form={form} kind="country" />
                        </div>
                      </section>
                      <section className="panel">
                        <div className="section-title">
                          <span>04</span>
                          <div>
                            <h2>A safe way to reach you</h2>
                            <p>
                              Choose only the details you are comfortable making
                              public.
                            </p>
                          </div>
                        </div>
                        <div className="notice">
                          <ShieldCheck size={20} />
                          <span>
                            Selected details will be visible on posters, social
                            images, and captions. Use a contact method you feel
                            safe sharing. Never share verification codes or send
                            money to an unverified claimant.
                          </span>
                        </div>
                        <div className="form-grid">
                          {field("contactName", "Contact name", {
                            optional: true,
                            max: 60,
                          })}
                          {field("email", "Contact email", {
                            type: "email",
                            optional: true,
                            max: 150,
                          })}
                          {field("phone", "Contact phone", {
                            type: "tel",
                            optional: true,
                            max: 40,
                          })}
                          <div className="field">
                            <label htmlFor="preferred">
                              Preferred contact method
                            </label>
                            <select
                              id="preferred"
                              {...form.register("preferred")}
                            >
                              <option value="email">Email</option>
                              <option value="phone">Phone</option>
                            </select>
                            {form.formState.errors.preferred && (
                              <small className="error" role="alert">
                                {form.formState.errors.preferred.message}
                              </small>
                            )}
                          </div>
                        </div>
                        <div className="checkboxes">
                          {(
                            [
                              ["publishEmail", "Include my email"],
                              ["publishPhone", "Include my phone"],
                              ["publishName", "Include my contact name"],
                            ] as const
                          ).map(([key, label]) => (
                            <label key={key}>
                              <input type="checkbox" {...form.register(key)} />
                              {label}
                            </label>
                          ))}
                        </div>
                        <p className="helper">
                          At least one valid email or phone number must be
                          selected for publication. Published details can be
                          copied by anyone.{" "}
                          {pet.notice === "found" &&
                            "Keep a few identifying details private to verify an owner."}
                        </p>
                      </section>
                    </>
                  )}
                  <button className="button full" type="submit">
                    <Sparkles size={18} />{" "}
                    {pet.notice === "reunited"
                      ? "Preview my thank-you card"
                      : "Preview my finished poster"}{" "}
                    <ArrowRight size={18} />
                  </button>
                  <p className="helper center">
                    Your draft saves automatically on this device.
                  </p>
                </fieldset>
              </form>
              <aside className="preview-column">
                <div className="sticky-preview">
                  <div className="preview-heading">
                    <h2>
                      {pet.notice === "reunited"
                        ? "Your card, coming together"
                        : "Your poster, coming together"}
                    </h2>
                    <span>LIVE PREVIEW</span>
                  </div>
                  <div className="poster-frame">
                    <PosterPreview
                      pet={pet}
                      photo={state.photo}
                      settings={state.settings}
                    />
                  </div>
                  <PosterLibrary
                    pet={pet}
                    photo={state.photo}
                    settings={state.settings}
                    disabled={!ready || busy}
                    onSelect={(template) =>
                      updateSettings({ template, printStyle: "color" })
                    }
                  />
                  <section className="panel export-panel" id="export-panel">
                    <h2>Print or download your poster</h2>
                    <p>
                      Choose a paper size, review your preview, then download a
                      PDF or print.
                    </p>
                    <div className="current-poster-design">
                      <span
                        className="current-design-swatch"
                        style={{
                          backgroundColor: posterAccent(pet, state.settings),
                        }}
                        aria-hidden="true"
                      />
                      <div>
                        <small>Selected design</small>
                        <strong>
                          {posterDesign(state.settings.template).name}
                        </strong>
                      </div>
                      <Check size={17} aria-hidden="true" />
                    </div>
                    <label className="field">
                      Paper size
                      <select
                        value={state.settings.paper}
                        onChange={(e) =>
                          updateSettings({
                            paper: e.target.value as "a4" | "letter",
                          })
                        }
                      >
                        <option value="a4">A4 · 210 × 297 mm</option>
                        <option value="letter">US Letter · 8.5 × 11 in</option>
                      </select>
                    </label>
                    <div className="form-grid output-options">
                      <label className="field">
                        Print appearance
                        <select
                          value={state.settings.printStyle || "color"}
                          onChange={(e) =>
                            updateSettings({
                              printStyle: e.target.value as "color" | "ink",
                            })
                          }
                        >
                          <option value="color">
                            Selected design · colour
                          </option>
                          <option value="ink">
                            Black & white · simple layout
                          </option>
                        </select>
                      </label>
                    </div>
                    <p className="helper">
                      Black & white uses a white page and grayscale photo for
                      the print poster; social images keep your selected design.
                    </p>
                    <PosterChecks
                      pet={pet}
                      photo={state.photo}
                      settings={state.settings}
                    />
                    <details className="export-extras">
                      <summary>More formats & optional QR code</summary>
                      <button
                        className="outline"
                        disabled={busy || !ready}
                        onClick={() => void output("poster")}
                      >
                        Download poster PNG
                      </button>
                      <button
                        className="outline"
                        disabled={busy || !ready}
                        onClick={() => void output("kit")}
                      >
                        <Download size={17} />
                        {kitProgress || "Download complete kit · ZIP"}
                      </button>
                      <p className="helper">
                        ZIP includes PDF, poster PNG, square and story images,
                        and caption.txt.
                      </p>
                      {kitProgress && <p role="status">{kitProgress}</p>}
                      {pet.notice !== "reunited" && (
                        <>
                          <label className="check-label">
                            <input
                              type="checkbox"
                              checked={state.settings.qr}
                              onChange={(e) =>
                                updateSettings({ qr: e.target.checked })
                              }
                            />
                            Add a contact QR code
                          </label>
                          <p className="helper">
                            The QR opens{" "}
                            {pet.preferred === "phone"
                              ? "a call to your selected phone number"
                              : "an email to your selected email address"}
                            . It does not open a pet profile or collect
                            sightings.
                          </p>
                        </>
                      )}
                    </details>
                    <div className="download-actions">
                      <button
                        disabled={busy || !ready}
                        className="button"
                        onClick={() => void output("pdf")}
                      >
                        <Download size={17} /> Download PDF
                      </button>
                      <button
                        type="button"
                        disabled={busy || !ready}
                        className="outline"
                        onClick={printCurrentPoster}
                      >
                        <Printer size={17} /> Print poster
                      </button>
                    </div>
                    <p className="helper">
                      Print opens your browser’s print dialog. Choose a
                      connected printer or save as PDF. Uses the selected paper
                      size.
                    </p>
                    {generated && (
                      <p className="success">
                        <Check size={16} /> Your details are ready for export.
                      </p>
                    )}
                    <p className="helper">
                      High-quality, print-ready files. Preview updates as you
                      edit.
                    </p>
                  </section>
                  <section className="panel">
                    <h2>
                      {pet.notice === "reunited"
                        ? "Thank your community"
                        : "Let your community help"}
                    </h2>
                    <p className="helper">
                      Download an image, then share it with your local groups.
                    </p>
                    <label className="field">
                      Your social caption
                      <CaptionBox value={petSchema.safeParse(pet).success ? caption(pet) : "Complete the required notice details to see your caption here."} />
                    </label>
                    <div className="social-buttons">
                      <button
                        className="outline"
                        onClick={() =>
                          void run(async () => {
                            if (!(await form.trigger(undefined, { shouldFocus: true }))) {
                              setStatus(
                                "Complete your pet details before copying a public caption.",
                              );
                              return;
                            }
                            try {
                              await navigator.clipboard.writeText(
                                caption(form.getValues()),
                              );
                              setStatus("Caption copied.");
                            } catch {
                              setCaptionFallback(true);
                              setStatus(
                                "Select and copy the caption manually from the text box.",
                              );
                            }
                          })
                        }
                      >
                        Copy caption
                      </button>
                    </div>
                    <SharePanel
                      pet={pet}
                      photo={state.photo}
                      settings={state.settings}
                      onInvalid={() => {
                        void form.trigger(undefined, { shouldFocus: true });
                      }}
                    />
                    {captionFallback && (
                      <p className="helper">
                        Clipboard access is unavailable. The caption above is
                        selectable.
                      </p>
                    )}
                  </section>
                  <NextSteps pet={pet} navigate={navigate} />
                  <div className="feedback-prompt">
                    <strong>Was it easy to make your poster?</strong>
                    <span>Tell us what worked or what got in your way.</span>
                    <FeedbackLink className="feedback-button" />
                    <small>
                      Optional feedback on Tally. No pet details are sent
                      automatically.
                    </small>
                  </div>
                </div>
              </aside>
            </div>
          </section>
        )}
        {view === "checklist" && (
          <section className="shell narrow workspace">
            <div className="eyebrow">ONE STEP AT A TIME</div>
            <h1>
              {pet.notice === "found"
                ? "Your found-pet checklist."
                : pet.notice === "reunited"
                  ? "Your follow-up checklist."
                  : "Your search checklist."}
            </h1>
            <p className="lead">
              {pet.notice === "found"
                ? "Start safely, check local reports, and verify anyone claiming ownership."
                : pet.notice === "reunited"
                  ? "Let your community know and close earlier reports."
                  : "Take a breath. Start nearby, and work through what you can."}
            </p>
            <p className="helper">
              For your current {pet.notice || "lost"} {pet.type.toLowerCase()}{" "}
              notice.{" "}
              <AppLink view="create" navigate={navigate}>
                Change notice details
              </AppLink>
            </p>
            <div className="progress-panel">
              <div>
                <strong>
                  {checkedCount} of {checklist.length} steps completed
                </strong>
                <span>Progress saved on this device</span>
              </div>
              <progress max={checklist.length} value={checkedCount} />
            </div>
            <div className="checklist">
              {checklist.map(([id, title, desc]) => (
                <label
                  className={
                    state.checked.includes(id)
                      ? "checklist-item done"
                      : "checklist-item"
                  }
                  key={id}
                >
                  <input
                    type="checkbox"
                    checked={state.checked.includes(id)}
                    onChange={() =>
                      setState((s) => ({
                        ...s,
                        checked: toggleChecked(s.checked, id),
                      }))
                    }
                  />
                  <span>
                    <strong>{title}</strong>
                    <span>{desc}</span>
                  </span>
                </label>
              ))}
            </div>
            <section className="panel">
              <h2>
                {pet.notice === "found"
                  ? "Contact & handover notes"
                  : pet.notice === "reunited"
                    ? "Follow-up notes"
                    : "Sighting notes"}
              </h2>
              <label className="field">
                Times, general locations, and helpful details
                <textarea
                  rows={5}
                  maxLength={3000}
                  value={state.sightings}
                  onChange={(e) =>
                    setState((s) => ({ ...s, sightings: e.target.value }))
                  }
                  placeholder="e.g. Tuesday, 6 pm — seen near the park entrance, heading north."
                />
              </label>
              <p className="helper">
                These notes stay on this device and are never added to your
                poster.
              </p>
            </section>
            <details className="panel guidance-sources">
              <summary>Guidance sources & regional limits</summary>
              <p>
                General information, not veterinary advice or a substitute for
                local reporting rules. Adapted from the resources below;
                reviewed 4 November 2026.
              </p>
              <ul>
                {guidanceSources.map((source) => (
                  <li key={source.url}>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {source.title} ↗
                    </a>
                    <small>{source.scope}</small>
                  </li>
                ))}
              </ul>
            </details>
            <div className="notice">
              If a person or animal is in immediate physical danger, contact the
              appropriate local authority or emergency service. Search safely
              and respect private property.
            </div>
            <AppLink className="button" view="create" navigate={navigate}>
              Back to your poster <ArrowRight size={17} />
            </AppLink>
          </section>
        )}
        {view === "privacy" && (
          <section className="shell narrow workspace">
            <div className="eyebrow">YOUR INFORMATION. YOUR CHOICE.</div>
            <h1>Private by design.</h1>
            <p className="lead">
              Your pet’s details and photos stay in this browser. We don’t send
              them to a server.
            </p>
            <section className="panel">
              <h2>What’s saved here</h2>
              <p>
                Pet details, a resized copy of your photo, poster settings,
                checklist progress, sighting notes and any saved draft copies
                are saved in your browser using local storage technology
                (IndexedDB). Your pet details are never sent to the counter.
                Anonymous download events contain only a random event ID and
                file format. Your theme preference is saved separately in local
                storage.
              </p>
              <p>
                Data is only available in this browser on this device. Clearing
                browser data, using private browsing, or losing your device can
                remove it. Download a backup to keep a copy.
              </p>
              <h2>Download statistics</h2>
              <p>
                When a poster or social image download starts, the site sends a
                random event ID and file format to its counter. The counter
                records the time and publishes only the total. The owner
                dashboard shows totals by day and format. It does not receive
                your pet name, photo, contact details, or sighting notes. A
                short-lived, keyed hash of the connection address limits abusive
                requests and expires after a few minutes; raw IP addresses are
                not saved in the counter database. Hosting providers may keep
                their own connection logs. Clearing a local draft does not
                remove anonymous download counts.
              </p>
              <h2>Optional feedback</h2>
              <p>
                Give feedback opens a separate form hosted by Tally. Anything
                you enter and submit there, including an optional email address,
                is collected through Tally and can be reviewed by the form
                owner. We do not prefill your pet details or send your draft,
                photo or contact details to the feedback form automatically.
                Please avoid including private pet or contact details in your
                message.
              </p>
              <h2>What you choose to share</h2>
              <p>
                Your selected contact details appear in downloaded posters,
                social images, and captions. Anyone you share those files with
                can see them. Optional QR codes contain only your selected
                contact action. Review your exports before sharing.
              </p>
            </section>
            <section className="panel">
              <h2>Manage your saved data</h2>
              <p>
                Backup files include your photo and contact information. Keep
                them somewhere private.
              </p>
              <div className="data-actions">
                <button
                  className="outline"
                  disabled={!ready || busy}
                  onClick={() =>
                    void run(async () => {
                      download(
                        new Blob([serializeBackup(state)], {
                          type: "application/json",
                        }),
                        "petfinder-kit-backup.json",
                      );
                      setStatus(
                        "Backup downloaded. Store it somewhere private.",
                      );
                    })
                  }
                >
                  <Download size={17} /> Export backup
                </button>
                <label className="outline file-button">
                  <Upload size={17} /> Restore backup
                  <input
                    disabled={!ready || busy}
                    type="file"
                    accept="application/json,.json"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f)
                        void run(async () => {
                          if (f.size > 9_000_000)
                            throw new Error(
                              "Backup is too large. Choose a PawNotice backup under 9 MB.",
                            );
                          const next = parseBackup(await f.text());
                          await validateRestoredPhoto(next.photo);
                          setState(next);
                          form.reset(next.pet);
                          setGenerated(false);
                          setStatus(
                            "Backup restored. Your current draft has been replaced.",
                          );
                        });
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
              <p className="helper">
                Restoring a backup replaces your current draft and checklist.
              </p>
              {!confirmDelete ? (
                <button
                  className="danger-button"
                  disabled={!ready}
                  onClick={() => setConfirmDelete(true)}
                >
                  Delete all saved data
                </button>
              ) : (
                <div className="delete-confirm">
                  <p>
                    Delete your current draft, saved copies, photos, settings,
                    and checklist from this browser? Download a backup first if
                    you need one.
                  </p>
                  <button
                    className="danger-button"
                    onClick={() =>
                      void run(async () => {
                        await deleteDraft();
                        const next = fresh();
                        setState(next);
                        form.reset(next.pet);
                        setGenerated(false);
                        setConfirmDelete(false);
                        setStatus("Saved data deleted. You can start fresh.");
                      })
                    }
                  >
                    Yes, delete my saved data
                  </button>
                  <button
                    className="text-button"
                    onClick={() => setConfirmDelete(false)}
                  >
                    Keep my draft
                  </button>
                </div>
              )}
            </section>
          </section>
        )}
      </main>
      {(status || busy) && (
        <div className="status-toast" role="status" aria-live="polite">
          <span>{busy ? "Working locally on your device…" : status}</span>
          {!busy && (
            <button aria-label="Dismiss message" onClick={() => setStatus("")}>
              <X size={17} />
            </button>
          )}
        </div>
      )}
      <footer className="shell">
        <div>
          <span className="footer-brand">
            <BrandLogo compact />
          </span>
          <p>Pet posters. Ready to print and share.</p>
        </div>
        <div>
          <AppLink view="privacy" navigate={navigate}>
            Privacy & saved data
          </AppLink>
          <AppLink view="how" navigate={navigate}>
            How it works
          </AppLink>
          <FeedbackLink />
          <AppLink view="admin" navigate={navigate}>
            Download statistics
          </AppLink>
          <AppLink view="checklist" navigate={navigate}>
            Search checklist <ChevronRight size={13} />
          </AppLink>
        </div>
        <span>Made for the ones you love.</span>
      </footer>
    </>
  );
}
