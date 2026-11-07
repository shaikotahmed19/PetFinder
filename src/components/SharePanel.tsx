import { useEffect, useState } from "react";
import { MessageCircle, Share2, Download, Mail } from "lucide-react";
import { petSchema, type Pet, type Settings } from "../features/model";
import { caption, noticeHeading, filePrefix } from "../features/content";
import { renderPoster, type Output } from "../lib/export";
import { download } from "../lib/image";

export function textShareLink(
  platform: "whatsapp" | "x" | "email",
  text: string,
) {
  return platform === "whatsapp"
    ? `https://wa.me/?text=${encodeURIComponent(text)}`
    : platform === "x"
      ? `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`
      : `mailto:?subject=${encodeURIComponent("Pet notice")}&body=${encodeURIComponent(text)}`;
}
export default function SharePanel({
  pet,
  photo,
  settings,
  poster = false,
  onInvalid,
}: {
  pet: Pet;
  photo: string | null;
  settings: Settings;
  poster?: boolean;
  onInvalid: () => void;
}) {
  const [format, setFormat] = useState<Output>(poster ? "poster" : "square");
  const [message, setMessage] = useState("");
  const [prepared, setPrepared] = useState<{ key: string; file: File } | null>(
    null,
  );
  const [errorKey, setErrorKey] = useState("");
  const [deviceSharing, setDeviceSharing] = useState(false);
  useEffect(() => {
    setDeviceSharing(
      typeof navigator.share === "function" &&
        typeof navigator.canShare === "function",
    );
  }, []);
  const key = JSON.stringify({ pet, photo, settings, format });
  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      const data = JSON.parse(key) as {
        pet: Pet;
        photo: string | null;
        settings: Settings;
        format: Output;
      };
      const valid = petSchema.safeParse(data.pet);
      if (!valid.success || !data.photo) return;
      renderPoster(valid.data, data.photo, data.settings, data.format)
        .then(
          (canvas) =>
            new Promise<Blob>((resolve, reject) =>
              canvas.toBlob(
                (blob) =>
                  blob
                    ? resolve(blob)
                    : reject(new Error("Image preparation failed.")),
                "image/png",
              ),
            ),
        )
        .then((blob) => {
          if (active)
            setPrepared({
              key,
              file: new File(
                [blob],
                `${filePrefix(data.pet)}-${data.format}.png`,
                { type: "image/png" },
              ),
            });
        })
        .catch(() => {
          if (active) setErrorKey(key);
        });
    }, 450);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [key]);
  const valid = petSchema.safeParse(pet).success;
  const file = prepared?.key === key ? prepared.file : null;
  function check() {
    if (!valid) {
      onInvalid();
      setMessage("Complete the pet details before sharing.");
      return false;
    }
    return true;
  }
  function platform(target: "whatsapp" | "x" | "email") {
    if (!check()) return;
    window.open(
      textShareLink(target, caption(pet)),
      "_blank",
      "noopener,noreferrer",
    );
  }
  function shareError(error: unknown) {
    if (
      error &&
      typeof error === "object" &&
      "name" in error &&
      error.name === "AbortError"
    ) {
      setMessage("Sharing cancelled.");
      return;
    }
    setMessage(
      "Image sharing could not open in this browser. No file was downloaded.",
    );
  }
  function shareImage() {
    if (!check()) return;
    if (!photo) {
      setMessage("Add a pet photo first.");
      return;
    }
    if (!file) {
      setMessage("Your image is not ready yet. Try again in a moment.");
      return;
    }
    try {
      if (!navigator.share || !navigator.canShare?.({ files: [file] })) {
        setMessage(
          "This browser does not support sharing image files. No file was downloaded.",
        );
        return;
      }
      setMessage(
        "Choose an installed app in your device's share menu. The app decides whether it accepts the caption with the image.",
      );
      void navigator
        .share({
          files: [file],
          title: `${noticeHeading(pet)}: ${pet.name || pet.type}`,
          text: caption(pet),
        })
        .catch(shareError);
    } catch (error) {
      shareError(error);
    }
  }
  return (
    <div className="share-panel">
      {!poster && (
        <>
          <h3>Share your caption</h3>
          <div className="platform-buttons">
            <button type="button" onClick={() => platform("whatsapp")}>
              <MessageCircle size={17} /> WhatsApp
            </button>
            <button
              type="button"
              aria-label="X"
              title="Share caption on X"
              onClick={() => platform("x")}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.64 7.584H.47l8.6-9.835L0 1.154h7.594l5.243 6.932 6.064-6.933Zm-1.29 19.49h2.039L6.487 3.24H4.3l13.31 17.403Z" />
              </svg>
            </button>
            <button type="button" onClick={() => platform("email")}>
              <Mail size={17} /> Email
            </button>
          </div>
          <p className="helper">
            These buttons share text only. Images are not attached.
          </p>
          <h3>Image file</h3>
          <label className="field">
            Image format
            <select
              value={format}
              onChange={(e) => {
                setFormat(e.target.value as Output);
                setMessage("");
              }}
            >
              <option value="square">Square · 1080 × 1080</option>
              <option value="story">Story · 1080 × 1920</option>
            </select>
          </label>
        </>
      )}
      <div className="social-buttons">
        {deviceSharing && (
          <button
            type="button"
            className="outline"
            disabled={valid && !!photo && !file && errorKey !== key}
            onClick={shareImage}
          >
            <Share2 size={17} />
            {valid && photo && !file && errorKey !== key
              ? "Preparing image…"
              : "Device share menu"}
          </button>
        )}
        {file && (
          <button
            type="button"
            className="text-button"
            onClick={() => download(file, file.name)}
          >
            <Download size={16} /> Save image
          </button>
        )}
      </div>
      {!file && valid && photo && errorKey !== key && !deviceSharing && (
        <p role="status" className="helper">
          Preparing your image…
        </p>
      )}
      {!deviceSharing && (
        <p className="helper">
          Image sharing is unavailable in this browser. Use Save image to keep
          the selected file.
        </p>
      )}
      <p className="helper">
        Device sharing requires a compatible browser and installed app. It does
        not prepare posts on social websites.
      </p>
      {errorKey === key && !file && (
        <p className="error" role="alert">
          Could not prepare the image. Try selecting the photo again.
        </p>
      )}
      {message && (
        <p className="share-feedback" role="status">
          {message}
        </p>
      )}
    </div>
  );
}
