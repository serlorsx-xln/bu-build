import "server-only";
import sanitizeHtml from "sanitize-html";

// Strip all HTML for plain-text fields (names, titles, headlines).
// sanitize-html entity-encodes text ("&" -> "&amp;"); plain text is rendered
// by React, which escapes on output, so store the decoded characters.
export function sanitizePlain(input: string): string {
  return decodeEntities(
    sanitizeHtml(input, { allowedTags: [], allowedAttributes: {} }),
  ).trim();
}

function decodeEntities(value: string): string {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&amp;/g, "&");
}

/** Escape text for interpolation into HTML (emails). */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Allow a safe, minimal subset of formatting for long-form bodies.
export function sanitizeRich(input: string): string {
  return sanitizeHtml(input, {
    allowedTags: [
      "p", "br", "b", "strong", "i", "em", "u", "s",
      "ul", "ol", "li", "blockquote", "code", "pre",
      "h2", "h3", "a",
    ],
    allowedAttributes: { a: ["href", "target", "rel"] },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          target: "_blank",
          rel: "noopener noreferrer nofollow",
        },
      }),
    },
  }).trim();
}
