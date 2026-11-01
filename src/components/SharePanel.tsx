import { useEffect, useState } from "react";
import {
  Facebook,
  Instagram,
  MessageCircle,
  Share2,
  Download,
  Mail,
} from "lucide-react";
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
                {
                  type: "image/png",
                },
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
  function handleError(error: unknown) {
    if (error instanceof Error && error.name === "AbortError") return;
    setMessage(
      "Sharing could not open. Download the image and copy the caption instead.",
    );
  }
  function shareImage() {
    if (!check()) return;
    if (!photo) {
      setMessage("Add a pet photo first.");
      return;
    }
    if (!file) return;
    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      navigator
        .share({
          files: [file],
          title: `${noticeHeading(pet)}: ${pet.name || pet.type}`,
          text: caption(pet),
        })
        .catch(handleError);
    } else {
      download(file, file.name);
      setMessage(
        "Image downloaded. Attach it to a post in your chosen app; copy the caption below.",
      );
    }
  }
  function platform(
    target: "whatsapp" | "x" | "email" | "facebook" | "instagram",
  ) {
    if (!check()) return;
    const text = caption(pet);
    if (target === "facebook" || target === "instagram") {
      window.open(
        target === "facebook"
          ? "https://www.facebook.com/"
          : "https://www.instagram.com/",
        "_blank",
        "noopener,noreferrer",
      );
      if (navigator.clipboard?.writeText)
        navigator.clipboard
          .writeText(text)
          .then(() =>
            setMessage(
              `Caption copied. Paste it into a new ${target === "facebook" ? "Facebook" : "Instagram"} post and attach your downloaded image.`,
            ),
          )
          .catch(() =>
            setMessage(
              "Copy the caption manually, then paste it into your new post.",
            ),
          );
      else
        setMessage(
          "Copy the caption manually, then paste it into your new post.",
        );
    } else if (target === "email")
      window.location.href = textShareLink(target, text);
    else {
      window.open(textShareLink(target, text), "_blank", "noopener,noreferrer");
      if (target === "x")
        setMessage(
          "X opens with your caption. You may need to shorten it to fit your account’s post limit.",
        );
    }
  }
  return (
    <div className="share-panel">
      {!poster && (
        <>
          <h3>Share your caption</h3>
          <div className="platform-buttons">
            <button type="button" onClick={() => platform("whatsapp")}>
              <MessageCircle size={17} />
              WhatsApp
            </button>
            <button type="button" onClick={() => platform("facebook")}>
              <Facebook size={17} />
              Facebook
            </button>
            <button type="button" onClick={() => platform("x")}>
              <span aria-hidden="true">𝕏</span>X
            </button>
            <button type="button" onClick={() => platform("instagram")}>
              <Instagram size={17} />
              Instagram
            </button>
            <button type="button" onClick={() => platform("email")}>
              <Mail size={17} />
              Email
            </button>
          </div>
          <p className="helper">
            WhatsApp and X open with your text. Facebook and Instagram copy the
            caption for you to paste into a new post.
          </p>
          <h3>Share an image directly</h3>
          <label className="field">
            Image format
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as Output)}
            >
              <option value="square">Square · 1080 × 1080</option>
              <option value="story">Story · 1080 × 1920</option>
            </select>
          </label>
        </>
      )}
      <div className="social-buttons">
        <button
          type="button"
          className="outline"
          disabled={valid && !!photo && !file && errorKey !== key}
          onClick={shareImage}
        >
          <Share2 size={17} />
          {valid && photo && !file && errorKey !== key
            ? "Preparing image…"
            : poster
              ? "Share poster image"
              : "Share image"}
        </button>
        {file && (
          <button
            type="button"
            className="text-button"
            onClick={() => download(file, file.name)}
          >
            <Download size={16} />
            Save image
          </button>
        )}
        {!poster && typeof navigator.share === "function" && (
          <button
            type="button"
            className="text-button"
            onClick={() => {
              if (check())
                navigator
                  .share({
                    text: caption(pet),
                    title: `${noticeHeading(pet)}: ${pet.name || pet.type}`,
                  })
                  .catch(handleError);
            }}
          >
            More apps <Share2 size={16} />
          </button>
        )}
      </div>
      {errorKey === key && !file && (
        <p className="error" role="alert">
          Could not prepare the image. Try selecting the photo again.
        </p>
      )}
      <p className="helper">
        Choose an installed app from your device’s share sheet. If image sharing
        is unavailable, the image downloads so you can attach it manually. Each
        app decides whether it accepts both image and caption.
      </p>
      {message && (
        <p className="share-feedback" role="status">
          {message}
        </p>
      )}
    </div>
  );
}
