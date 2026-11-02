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
type Platform = "whatsapp" | "x" | "email" | "facebook" | "instagram";
const platformNames = {
  whatsapp: "WhatsApp",
  x: "X",
  email: "Email",
  facebook: "Facebook",
  instagram: "Instagram",
};
function shareCancelled(error: unknown) {
  return (
    !!error &&
    typeof error === "object" &&
    "name" in error &&
    error.name === "AbortError"
  );
}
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
  const [content, setContent] = useState<"image" | "text">("image");
  const [manualTarget, setManualTarget] = useState<Platform | null>(null);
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
    if (shareCancelled(error)) return;
    setMessage(
      "Sharing could not open. Download the image and copy the caption instead.",
    );
  }
  function saveForPosting(target?: Platform) {
    if (!file) return;
    download(file, file.name);
    setManualTarget(target ?? null);
    const destination = target ? platformNames[target] : "your chosen app";
    const instructions = `Image saved. Attach it in ${destination}.`;
    setMessage(
      `${instructions} Copy the caption to include it with your image.`,
    );
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(caption(pet)).then(
        () =>
          setMessage(`${instructions} Caption copied; paste it into the post.`),
        () =>
          setMessage(
            `${instructions} Clipboard access was unavailable. Use Copy caption.`,
          ),
      );
    }
  }
  function shareImage(target?: Platform) {
    if (!check()) return;
    if (!photo) {
      setMessage("Add a pet photo first.");
      return;
    }
    if (!file) {
      setMessage(
        errorKey === key
          ? "Could not prepare the image. Choose your photo again."
          : "Your image is still preparing. Try again in a moment.",
      );
      return;
    }
    setManualTarget(null);
    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      setMessage(
        target
          ? `Choose ${platformNames[target]} in your device's share menu. If it is not listed, save the image and attach it manually. Some apps accept the image but require you to paste the caption separately.`
          : "Choose an app in your device's share menu. If its caption is empty, use Copy caption and paste it into the post.",
      );
      navigator
        .share({
          files: [file],
          title: `${noticeHeading(pet)}: ${pet.name || pet.type}`,
          text: caption(pet),
        })
        .catch((error: unknown) => {
          if (shareCancelled(error)) return;
          saveForPosting(target);
        });
    } else {
      saveForPosting(target);
    }
  }
  function platform(target: Platform) {
    if (!check()) return;
    if (content === "image") {
      shareImage(target);
      return;
    }
    const text = caption(pet);
    if (target === "facebook" || target === "instagram") {
      setManualTarget(target);
      if (navigator.clipboard?.writeText)
        navigator.clipboard
          .writeText(text)
          .then(() =>
            setMessage(
              `Caption copied. Open ${platformNames[target]}, create a post and paste it. This site cannot prefill its post editor.`,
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
          <h3>Share your image and caption</h3>
          <label className="field">
            Share content
            <select
              value={content}
              onChange={(e) => {
                setContent(e.target.value as "image" | "text");
                setManualTarget(null);
                setMessage("");
              }}
            >
              <option value="image">Image + caption</option>
              <option value="text">Caption only</option>
            </select>
          </label>
          {content === "image" && (
            <label className="field">
              Image format
              <select
                value={format}
                onChange={(e) => {
                  setFormat(e.target.value as Output);
                  setManualTarget(null);
                  setMessage("");
                }}
              >
                <option value="square">Square · 1080 × 1080</option>
                <option value="story">Story · 1080 × 1920</option>
              </select>
            </label>
          )}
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
            {content === "image"
              ? "Choose an app, then select it in your device's share menu. If file sharing is unavailable, we save the image and help you attach it. Apps may require you to paste the caption separately."
              : "WhatsApp, X and Email open with your text. For Facebook and Instagram, copy the caption and paste it into a new post."}
          </p>
        </>
      )}
      <div className="social-buttons">
        {(poster || content === "image") && (
          <button
            type="button"
            className="outline"
            disabled={valid && !!photo && !file && errorKey !== key}
            onClick={() => shareImage()}
          >
            <Share2 size={17} />
            {valid && photo && !file && errorKey !== key
              ? "Preparing image…"
              : poster
                ? "Share poster image"
                : "Share image"}
          </button>
        )}
        {file && content === "image" && (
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
              if (content === "image") shareImage();
              else if (check())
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
      {manualTarget && (
        <div className="share-manual">
          <strong>Finish your {platformNames[manualTarget]} post</strong>
          <ol>
            {content === "image" && (
              <li>
                Find the downloaded {format === "story" ? "story" : "image"} in
                your Downloads folder.
              </li>
            )}
            <li>
              Open {platformNames[manualTarget]} and start a{" "}
              {manualTarget === "email" ? "message" : "post or chat"}.
              {content === "image" &&
                " Attach the downloaded image using Photo or the attachment button."}
            </li>
            <li>Paste the caption, review it and send when ready.</li>
          </ol>
          <a
            className="outline"
            href={
              manualTarget === "facebook"
                ? "https://www.facebook.com/"
                : manualTarget === "instagram"
                  ? "https://www.instagram.com/"
                  : textShareLink(manualTarget, caption(pet))
            }
            target={manualTarget === "email" ? undefined : "_blank"}
            rel="noopener noreferrer"
          >
            Open {platformNames[manualTarget]}
          </a>
        </div>
      )}
    </div>
  );
}
