import { useEffect, useState } from "react";
import { Download, ShieldCheck } from "lucide-react";
import { readMetrics, type PublicMetrics } from "../features/metrics";
export default function DownloadCounter() {
  const [data, setData] = useState<PublicMetrics | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    const update = () => {
      readMetrics(undefined, controller.signal)
        .then(setData)
        .catch(() => setData(null));
    };
    update();
    window.addEventListener("download-count-updated", update);
    return () => {
      controller.abort();
      window.removeEventListener("download-count-updated", update);
    };
  }, []);
  if (!data) return null;
  return (
    <section
      className="download-counter shell"
      aria-label="Download statistics"
    >
      <span className="benefit-icon">
        <Download size={24} />
      </span>
      <div>
        <strong>
          {data.total.toLocaleString("en")}{" "}
          <span>
            {data.mode === "local"
              ? "local test downloads"
              : "poster & social image downloads"}
          </span>
        </strong>
        <p>
          {data.mode === "local"
            ? "These development counts are separate from your live website."
            : "A count of file downloads started, not unique people or pets found."}
        </p>
      </div>
      <span className="counter-private">
        <ShieldCheck size={16} />
        No pet details collected
      </span>
    </section>
  );
}
