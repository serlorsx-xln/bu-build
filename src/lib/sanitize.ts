import "server-only";
import sanitizeHtml from "sanitize-html";

// Strip all HTML — for plain-text fields (names, titles, headlines).
export function sanitizePlain(input: string): string {
  return sanitizeHtml(input, { allowedTags: [], allowedAttributes: {} }).trim();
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
