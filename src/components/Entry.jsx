import { useEffect, useState } from "react";

const splitParagraphs = (text = "") =>
  text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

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

  const headingDisplay = shortOriginal || entry.title || "";
  const headingLength = headingDisplay.length;

  const headingSizeClass =
    headingLength >= 28
      ? "is-heading-compact"
      : headingLength >= 18
        ? "is-heading-medium"
        : "";

  const simplifiedParagraphs = splitParagraphs(entry.explanation);
  const originalParagraphs = splitParagraphs(originalText);

  return (
    <section className="jargon-card">
      <div className="entry-header">
        <div className={`entryHeading ${headingSizeClass}`.trim()}>
          <h2>
            {headingDisplay}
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
        <div
          className={`entry-body-layer is-simplified ${
            viewMode === "simplified" || !isTruncated ? "is-visible" : "is-hidden"
          }`}
        >
          {simplifiedParagraphs.map((paragraph, index) => (
            <p key={index} className="entry-body">
              {paragraph}
            </p>
          ))}
        </div>

        {isTruncated && (
          <div
            className={`entry-body-layer is-original ${
              viewMode === "original" ? "is-visible" : "is-hidden"
            }`}
          >
            {originalParagraphs.map((paragraph, index) => (
              <p key={index} className="entry-body">
                {paragraph}
              </p>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Entry;