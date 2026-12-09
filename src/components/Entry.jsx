import { useEffect, useState } from "react";

function Entry({ entry }) {
  const [viewMode, setViewMode] = useState("simplified");

  useEffect(() => {
    setViewMode("simplified");
  }, [entry]);

  const originalText = entry.original_jargon ?? "";
  const words = originalText.trim().split(/\s+/).filter(Boolean);
  const isTruncated = words.length > 4;
  const shortOriginal = isTruncated
    ? `${words.slice(0, 4).join(" ")}...`
    : words.join(" ");

  return (
    <section className="jargon-card">
      <div className="entry-header">
        <div className="entryHeading">
          <h2>
            {shortOriginal || entry.title}
            {entry.context && (
              <span className="entry-context"> ({entry.context})</span>
            )}
          </h2>
        </div>

        <div className="entry-meta-row">
          {entry.title && (
            <p className="entry-subtitle">{entry.title}</p>
          )}

          {/* Only render the toggle when the heading was actually truncated */}
          {isTruncated && (
            <div
              className="mode-pill-group"
              role="group"
              aria-label="Toggle between original and simplified text"
            >
              <button
                type="button"
                className={`mode-pill ${viewMode === "original" ? "is-active" : ""}`}
                aria-pressed={viewMode === "original"}
                onClick={() => setViewMode("original")}
              >
                Original
              </button>
              <button
                type="button"
                className={`mode-pill ${viewMode === "simplified" ? "is-active" : ""}`}
                aria-pressed={viewMode === "simplified"}
                onClick={() => setViewMode("simplified")}
              >
                Simplified
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="entry-body-stack">
        <p
          className={`entry-body entry-body-layer is-simplified ${
            viewMode === "simplified" || !isTruncated ? "is-visible" : "is-hidden"
          }`}
        >
          {entry.explanation}
        </p>

        {isTruncated && (
          <p
            className={`entry-body entry-body-layer is-original ${
              viewMode === "original" ? "is-visible" : "is-hidden"
            }`}
          >
            {originalText}
          </p>
        )}
      </div>
    </section>
  );
}

export default Entry;