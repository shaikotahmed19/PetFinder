import { useEffect, useRef, useState } from "react";
import { BarChart3, RefreshCw } from "lucide-react";
import { readMetrics, type DownloadMetrics } from "../features/metrics";
export default function DownloadDashboard() {
  const [data, setData] = useState<DownloadMetrics | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    void refresh();
    return () => {
      active.current = false;
    };
  }, []);
  async function refresh() {
    setBusy(true);
    setError("");
    try {
      const result = await readMetrics();
      if (active.current) setData(result);
    } catch (e) {
      if (active.current) {
        setData(null);
        setError(e instanceof Error ? e.message : "Could not load statistics.");
      }
    } finally {
      if (active.current) setBusy(false);
    }
  }
  return (
    <section className="shell narrow workspace">
      <div className="eyebrow">
        <BarChart3 size={16} />
        PUBLIC DOWNLOAD STATISTICS
      </div>
      <h1>Download statistics.</h1>
      <p className="lead">
        See file downloads by format and day. No pet details, photos, contact
        information, or visitor profiles are collected.
      </p>
      {!data && (
        <p role="status">
          {busy ? "Loading statistics�" : "Statistics could not load."}
        </p>
      )}
      {!data && !busy && (
        <button className="outline" onClick={() => void refresh()}>
          Try again
        </button>
      )}
      {data && (
        <>
          <div className="dashboard-toolbar">
            <span className="save-status">
              {data.mode === "local"
                ? "Local development data · separate from production"
                : "Live website data · dates shown in UTC"}
            </span>
            <button
              className="outline"
              disabled={busy}
              onClick={() => void refresh()}
            >
              <RefreshCw size={16} />
              {busy ? "Refreshing…" : "Refresh"}
            </button>
          </div>
          <div className="metric-cards">
            <article className="panel">
              <span>All downloads</span>
              <strong>{data.total.toLocaleString("en")}</strong>
            </article>
            {[
              ["pdf", "Printable PDF"],
              ["poster", "Poster PNG"],
              ["square", "Square image"],
              ["story", "Story image"],
              ["kit", "Complete ZIP kit"],
            ].map(([kind, label]) => (
              <article key={kind} className="panel">
                <span>{label}</span>
                <strong>
                  {(
                    data.formats.find((r) => r.kind === kind)?.total ?? 0
                  ).toLocaleString("en")}
                </strong>
              </article>
            ))}
          </div>
          <section className="panel">
            <h2>Last 30 days</h2>
            {data.daily.length ? (
              <div className="metrics-table">
                <table>
                  <caption>Downloads started each day (UTC)</caption>
                  <thead>
                    <tr>
                      <th scope="col">Date</th>
                      <th scope="col">Downloads</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.daily.map((row) => (
                      <tr key={row.day}>
                        <th scope="row">{row.day}</th>
                        <td>{row.total.toLocaleString("en")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p>
                No downloads recorded yet. The first poster or social image
                download will appear here.
              </p>
            )}
          </section>
          <p className="helper">
            Counts record download actions, not unique people, completed disk
            writes, or pet reunions. Repeated downloads count separately.
            Backups, previews, and direct shares do not count. Offline or
            blocked event requests may not be recorded.
          </p>
        </>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
