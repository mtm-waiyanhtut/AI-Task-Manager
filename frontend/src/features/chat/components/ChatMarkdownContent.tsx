import { Fragment, type ReactNode } from "react";

function stripTaskIds(text: string): string {
  return text
    .replace(/\[Task\s*#\d+\][ \t]*/gi, "")
    .replace(/[ \t]*\(#\d+\)/g, "")
    .replace(/[ \t]+\bTask\s*#\d+\b/gi, "");
}

function normalizeNewlines(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/\\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function renderInline(line: string): ReactNode[] {
  const tokens = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);

  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-foreground">
          {renderInline(token.slice(2, -2))}
        </strong>
      );
    }
    if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-background/80 px-1.5 py-0.5 font-mono text-[0.85em] text-foreground"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{token}</span>;
  });
}

function renderMultilineInline(lines: string[]): ReactNode[] {
  return lines.map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {renderInline(line)}
    </Fragment>
  ));
}

export function ChatMarkdownContent({ content }: { content: string }) {
  const cleaned = normalizeNewlines(stripTaskIds(content));
  if (!cleaned) return null;

  const lines = cleaned.split("\n");
  const blocks: ReactNode[] = [];

  let paragraphLines: string[] = [];
  let listType: "ul" | "ol" | null = null;
  let listItems: string[][] = [];

  const flushParagraph = (keyPrefix: string) => {
    if (paragraphLines.length === 0) return;
    blocks.push(
      <p
        key={`${keyPrefix}-p`}
        className="my-1.5 leading-relaxed first:mt-0 last:mb-0"
      >
        {renderMultilineInline(paragraphLines)}
      </p>,
    );
    paragraphLines = [];
  };

  const flushList = (keyPrefix: string) => {
    if (!listType || listItems.length === 0) return;
    const ListTag = listType;
    blocks.push(
      <ListTag
        key={`${keyPrefix}-${listType}`}
        className={
          listType === "ul"
            ? "my-2 list-disc space-y-1.5 pl-4 marker:text-muted-foreground"
            : "my-2 list-decimal space-y-1.5 pl-4 marker:text-muted-foreground"
        }
      >
        {listItems.map((itemLines, i) => (
          <li key={`${keyPrefix}-li-${i}`} className="leading-relaxed">
            {renderMultilineInline(itemLines)}
          </li>
        ))}
      </ListTag>,
    );
    listType = null;
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const trimmedEnd = rawLine.trimEnd();
    const trimmed = trimmedEnd.trim();

    // Blank line ends current paragraph or list
    if (!trimmed) {
      flushParagraph(`b-${idx}`);
      flushList(`b-${idx}`);
      return;
    }

    // Indented continuation line inside an active list item
    if (listType && listItems.length > 0 && /^\s{2,}\S/.test(trimmedEnd)) {
      listItems[listItems.length - 1].push(trimmed);
      return;
    }

    // Unordered list item (- or *)
    const bulletMatch = trimmed.match(/^[-*]\s+(.*)$/);
    if (bulletMatch) {
      flushParagraph(`ul-${idx}`);
      if (listType && listType !== "ul") flushList(`ul-${idx}`);
      listType = "ul";
      listItems.push([bulletMatch[1]]);
      return;
    }

    // Ordered list item (1. , 2. , etc.)
    const orderedMatch = trimmed.match(/^\d+\.\s+(.*)$/);
    if (orderedMatch) {
      flushParagraph(`ol-${idx}`);
      if (listType && listType !== "ol") flushList(`ol-${idx}`);
      listType = "ol";
      listItems.push([orderedMatch[1]]);
      return;
    }

    flushList(`h-${idx}`);

    // Headings
    if (trimmed.startsWith("### ")) {
      flushParagraph(`h3-${idx}`);
      blocks.push(
        <h3
          key={`h3-${idx}`}
          className="mt-2.5 mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
        >
          {renderInline(trimmed.slice(4))}
        </h3>,
      );
      return;
    }

    if (trimmed.startsWith("## ")) {
      flushParagraph(`h2-${idx}`);
      blocks.push(
        <h2
          key={`h2-${idx}`}
          className="mt-3 mb-1 text-sm font-semibold text-foreground"
        >
          {renderInline(trimmed.slice(3))}
        </h2>,
      );
      return;
    }

    if (trimmed.startsWith("# ")) {
      flushParagraph(`h1-${idx}`);
      blocks.push(
        <h1
          key={`h1-${idx}`}
          className="mt-3 mb-1.5 text-sm font-bold text-foreground"
        >
          {renderInline(trimmed.slice(2))}
        </h1>,
      );
      return;
    }

    // Normal paragraph line (accumulates until a blank line or block element)
    paragraphLines.push(trimmed);
  });

  flushParagraph("end");
  flushList("end");

  return <div className="space-y-1.5 break-words text-sm">{blocks}</div>;
}
