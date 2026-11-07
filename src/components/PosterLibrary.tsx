import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, Heart, LayoutGrid, X } from "lucide-react";
import type { Pet, Settings } from "../features/model";
import {
  posterDesign,
  posterDesigns,
  designUse,
  type TemplateId,
} from "../features/posterDesigns";
import PosterPreview from "./PosterPreview";
import "../poster-library.css";

export default function PosterLibrary({
  pet,
  photo,
  settings,
  onSelect,
  disabled = false,
}: {
  pet: Pet;
  photo: string | null;
  settings: Settings;
  onSelect: (id: TemplateId) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<TemplateId>(settings.template);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const selectedDesign = posterDesign(selected);
  const previewPet = useMemo(
    () =>
      photo
        ? pet
        : {
            ...pet,
            name:
              pet.name ||
              (pet.notice === "found" ? "A familiar face" : "Charlie"),
            area: pet.area || "Your neighborhood",
            city: pet.city || "Your city",
            features:
              pet.features || "Look for their familiar little markings.",
            email: pet.email || "you@example.com",
          },
    [pet, photo],
  );
  useEffect(() => {
    if (!open) return;
    const el = dialog.current;
    if (!el) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    el.showModal();
    return () => {
      el.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);
  function close() {
    dialog.current?.close();
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }
  return (
    <>
      <div className="design-invitation">
        <span className="design-invitation-icon">
          <LayoutGrid size={19} aria-hidden="true" />
        </span>
        <div>
          <strong>Want a different look?</strong>
          <span>Find a design that feels like them.</span>
        </div>
        <button
          ref={trigger}
          type="button"
          className="design-library-link"
          disabled={disabled}
          onClick={() => {
            setSelected(settings.template);
            setOpen(true);
          }}
        >
          Explore poster designs <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
      {open && (
        <dialog
          ref={dialog}
          className="poster-library"
          aria-labelledby="poster-library-title"
          aria-describedby="poster-library-description"
          aria-modal="true"
          onKeyDown={(event) => {
            if (event.key !== "Tab") return;
            const buttons = Array.from(
              event.currentTarget.querySelectorAll<HTMLButtonElement>(
                "button:not(:disabled)",
              ),
            );
            const first = buttons[0];
            const last = buttons.at(-1);
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last?.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first?.focus();
            }
          }}
          onCancel={(e) => {
            e.preventDefault();
            close();
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              const r = e.currentTarget.getBoundingClientRect();
              if (
                e.clientX < r.left ||
                e.clientX > r.right ||
                e.clientY < r.top ||
                e.clientY > r.bottom
              )
                close();
            }
          }}
        >
          <header className="library-header">
            <div>
              <p className="library-eyebrow">
                <Heart size={13} aria-hidden="true" /> MADE FOR THE ONES YOU
                LOVE
              </p>
              <h2 id="poster-library-title">
                A familiar face. A fresh design.
              </h2>
              <p id="poster-library-description">
                Ten thoughtful designs. Choose one, make it yours, and let your
                community see them.
              </p>
            </div>
            <button
              type="button"
              className="library-close"
              aria-label="Close poster library"
              onClick={close}
              autoFocus
            >
              <X size={21} />
            </button>
          </header>
          <div className="library-body">
            <section className="library-collection" aria-label="Poster designs">
              <div className="library-collection-heading">
                <strong>The collection</strong>
                <span>10 designs · print & social</span>
              </div>
              <div className="library-grid">
                {posterDesigns.map((design, index) => (
                  <button
                    type="button"
                    key={design.id}
                    className={`library-tile ${selected === design.id ? "is-selected" : ""}`}
                    aria-pressed={selected === design.id}
                    aria-label={`Preview ${design.name}`}
                    onClick={() => setSelected(design.id)}
                  >
                    <div
                      className="library-thumbnail"
                      style={{ backgroundColor: design.paper }}
                    >
                      <PosterPreview
                        pet={previewPet}
                        photo={photo || "/sample-pet.svg"}
                        settings={{
                          ...settings,
                          template: design.id,
                          printStyle: "color",
                          qr: false,
                        }}
                        previewWidth={240}
                      />
                    </div>
                    <span className="library-tile-name">
                      <span className="library-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>{design.name}</span>
                      {selected === design.id && (
                        <Check size={14} aria-hidden="true" />
                      )}
                    </span>
                    <span className="library-tile-mood">{design.mood}</span>
                    <span className="library-use">{designUse(design.id)}</span>
                  </button>
                ))}
              </div>
            </section>
            <aside
              className="library-detail"
              aria-label="Selected design preview"
            >
              <div className="library-detail-preview">
                <PosterPreview
                  pet={previewPet}
                  photo={photo || "/sample-pet.svg"}
                  settings={{
                    ...settings,
                    template: selected,
                    printStyle: "color",
                  }}
                  previewWidth={640}
                />
              </div>
              <div className="library-detail-copy">
                <span className="library-detail-mood">
                  {selectedDesign.mood}
                </span>
                <h3>{selectedDesign.name}</h3>
                <p>{selectedDesign.note}</p>
                <p className="library-use">{designUse(selected)}</p>
                <small>
                  Your photo, details and crop settings stay with you. Selecting
                  a design returns the print poster to colour.
                </small>
                {!photo && (
                  <small>
                    Sample illustration and details shown. Add your photo in the
                    form.
                  </small>
                )}
              </div>
            </aside>
          </div>
          <div className="library-footer">
            <div aria-live="polite">
              <small>Your selection</small>
              <strong>{selectedDesign.name}</strong>
            </div>
            <button
              type="button"
              className="button"
              onClick={() => {
                onSelect(selected);
                close();
              }}
            >
              Use this design <ArrowRight size={17} />
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
