import { useEffect, useRef, useState } from "react";
import { BarChart3, LockKeyhole, RefreshCw, LogOut } from "lucide-react";
import { readMetrics, type AdminMetrics } from "../features/metrics";
export default function DownloadDashboard() {
  const [key, setKey] = useState("");
  const [data, setData] = useState<AdminMetrics | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const active = useRef(true);
  const session = useRef(0);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  async function refresh() {
    setBusy(true);
    setError("");
    const request = session.current;
    try {
      const result = await readMetrics(key);
      if (active.current && request === session.current) setData(result);
    } catch (e) {
      if (active.current && request === session.current) {
        setData(null);
        setError(e instanceof Error ? e.message : "Could not load statistics.");
      }
    } finally {
      if (active.current && request === session.current) setBusy(false);
    }
  }
  return (
    <section className="shell narrow workspace">
      <div className="eyebrow">
        <BarChart3 size={16} />
        OWNER DASHBOARD
      </div>
      <h1>Download statistics.</h1>
      <p className="lead">
        See file downloads by format and day. No pet details, photos, contact
        information, or visitor profiles are collected.
      </p>
      {!data ? (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            void refresh();
          }}
        >
          <h2>
            <LockKeyhole size={20} />
            Private access
          </h2>
          <label className="field">
            Admin key
            <input
              autoComplete="current-password"
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              required
              minLength={32}
            />
          </label>
          <p className="helper">
            Use the key configured for your counter backend. It stays in memory
            for this visit.
          </p>
          <button className="button" disabled={busy} type="submit">
            {busy ? "Checking…" : "Open dashboard"}
          </button>
        </form>
      ) : (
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
            <button
              className="text-button"
              onClick={() => {
                session.current += 1;
                setKey("");
                setData(null);
                setError("");
                setBusy(false);
              }}
            >
              <LogOut size={16} />
              Lock dashboard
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
