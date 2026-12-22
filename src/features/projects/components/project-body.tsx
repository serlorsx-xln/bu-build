import * as React from "react";

/**
 * Render a project's long description. Bodies are written in a plain
 * textarea, so we format them like a note: blank lines split paragraphs,
 * "- " or "* " lines become lists, "## " lines become subheadings and bare
 * URLs become links. React escapes everything, so no HTML is trusted.
 */
export function ProjectBody({ body }: { body: string }) {
  const blocks = parseBlocks(decode(body));
  if (blocks.length === 0) return null;
  return (
    <div className="prose-bu break-words">
      {blocks.map((block, i) => {
        if (block.kind === "heading") return <h3 key={i}>{linkify(block.text)}</h3>;
        if (block.kind === "list") {
          const List = block.ordered ? "ol" : "ul";
          return (
            <List key={i}>
              {block.items.map((item, j) => (
                <li key={j}>{linkify(item)}</li>
              ))}
            </List>
          );
        }
        return (
          <p key={i}>
            {block.lines.map((line, j) => (
              <React.Fragment key={j}>
                {j > 0 && <br />}
                {linkify(line)}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

type Block =
  | { kind: "heading"; text: string }
  | { kind: "list"; ordered: boolean; items: string[] }
  | { kind: "para"; lines: string[] };

function decode(value: string) {
  return value
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>\s*<p>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

const BULLET = /^\s*[-*•]\s+/;
const NUMBERED = /^\s*\d+[.)]\s+/;

function parseBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  for (const chunk of text.replace(/\r\n/g, "\n").split(/\n{2,}/)) {
    const lines = chunk.split("\n").map((l) => l.trimEnd()).filter((l) => l.trim());
    if (lines.length === 0) continue;
    let para: string[] = [];
    let list: { ordered: boolean; items: string[] } | null = null;
    const flushPara = () => {
      if (para.length) blocks.push({ kind: "para", lines: para });
      para = [];
    };
    const flushList = () => {
      if (list) blocks.push({ kind: "list", ...list });
      list = null;
    };
    for (const line of lines) {
      if (/^#{1,3}\s+/.test(line)) {
        flushPara();
        flushList();
        blocks.push({ kind: "heading", text: line.replace(/^#{1,3}\s+/, "") });
      } else if (BULLET.test(line) || NUMBERED.test(line)) {
        flushPara();
        const ordered = NUMBERED.test(line);
        if (!list || list.ordered !== ordered) {
          flushList();
          list = { ordered, items: [] };
        }
        list.items.push(line.replace(ordered ? NUMBERED : BULLET, ""));
      } else {
        flushList();
        para.push(line.trim());
      }
    }
    flushPara();
    flushList();
  }
  return blocks;
}

const URL_RE = /(https?:\/\/[^\s<>()]+[^\s<>().,!?;:'"])/g;

function linkify(text: string): React.ReactNode {
  const parts = text.split(URL_RE);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer nofollow">
        {part.replace(/^https?:\/\//, "")}
      </a>
    ) : (
      part
    ),
  );
}
