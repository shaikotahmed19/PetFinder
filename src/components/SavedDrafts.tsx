import { useEffect, useState } from "react";
import {
  listDraftCopies,
  saveDraftCopy,
  removeDraftCopy,
  type DraftCopy,
} from "../lib/storage";
import { fresh, type Saved } from "../features/model";

export default function SavedDrafts({
  state,
  disabled,
  onRestore,
}: {
  state: Saved;
  disabled: boolean;
  onRestore: (state: Saved) => void | Promise<void>;
}) {
  const [copies, setCopies] = useState<DraftCopy[]>([]);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [confirm, setConfirm] = useState<{
    id: string;
    action: "load" | "remove" | "new";
  } | null>(null);
  useEffect(() => {
    if (disabled) return;
    let active = true;
    void listDraftCopies()
      .then((rows) => {
        if (active) setCopies(rows);
      })
      .catch(() => {
        if (active) setMessage("Saved copies are unavailable in this browser.");
      });
    return () => {
      active = false;
    };
  }, [disabled]);
  async function run(task: () => Promise<void>) {
    setPending(true);
    setMessage("");
    try {
      await task();
      setCopies(await listDraftCopies());
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "The saved draft could not be updated.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <details className="saved-drafts">
      <summary>
        Saved drafts on this device <span>{copies.length}/6 copies</span>
      </summary>
      <p className="helper">
        Helping more than one pet? Save a copy before starting another notice.
        Copies stay in this browser and can be lost if browser data is cleared.
        Export private backups from Privacy & saved data.
      </p>
      <button
        type="button"
        className="outline small"
        disabled={disabled || pending}
        onClick={() =>
          void run(async () => {
            await saveDraftCopy(state);
            setMessage("A copy of this draft was saved on this device.");
          })
        }
      >
        Save a copy of this draft
      </button>
      <button
        type="button"
        className="text-button"
        disabled={disabled || pending}
        onClick={() => setConfirm({ id: "new", action: "new" })}
      >
        Start another notice
      </button>
      {confirm?.action === "new" && (
        <div
          className="draft-confirm"
          role="group"
          aria-label="Confirm new notice"
        >
          <p>
            Start with an empty editor? Save a copy of your current work first
            if you need it. Existing saved copies are kept.
          </p>
          <button
            type="button"
            className="outline small"
            disabled={disabled || pending}
            onClick={() =>
              void run(async () => {
                await onRestore(fresh());
                setConfirm(null);
                setMessage(
                  "A new notice is ready. Your saved copies are kept.",
                );
              })
            }
          >
            Start empty notice
          </button>
          <button
            type="button"
            className="text-button"
            onClick={() => setConfirm(null)}
          >
            Cancel
          </button>
        </div>
      )}
      <ul>
        {copies.map((copy) => (
          <li key={copy.id}>
            <div>
              <strong>{copy.name}</strong>
              <small>
                {copy.draft.pet.notice || "lost"} ·{" "}
                {new Date(copy.savedAt).toLocaleDateString()}
              </small>
            </div>
            <button
              type="button"
              className="text-button"
              disabled={disabled || pending}
              onClick={() => setConfirm({ id: copy.id, action: "load" })}
            >
              Load copy
            </button>
            <button
              type="button"
              className="text-button"
              disabled={disabled || pending}
              onClick={() => setConfirm({ id: copy.id, action: "remove" })}
            >
              Remove
            </button>
            {confirm?.id === copy.id && (
              <div
                className="draft-confirm"
                role="group"
                aria-label="Confirm saved draft action"
              >
                <p>
                  {confirm.action === "load"
                    ? "This replaces the current editor, photo and checklist. Save a copy of your current work first if you need it."
                    : "Remove this saved copy? The current editor and downloaded files are kept."}
                </p>
                <button
                  type="button"
                  className="outline small"
                  disabled={disabled || pending}
                  onClick={() => {
                    if (confirm.action === "load") {
                      void run(async () => {
                        await onRestore(copy.draft);
                        setConfirm(null);
                        setMessage(
                          "Saved copy loaded. Your current editor now shows this notice.",
                        );
                      });
                    } else
                      void run(async () => {
                        await removeDraftCopy(copy.id);
                        setConfirm(null);
                      });
                  }}
                >
                  {confirm.action === "load"
                    ? "Replace current draft"
                    : "Remove saved copy"}
                </button>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setConfirm(null)}
                >
                  Cancel
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
      {message && (
        <p className="helper" role="status">
          {message}
        </p>
      )}
    </details>
  );
}
