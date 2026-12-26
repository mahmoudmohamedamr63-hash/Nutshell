import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Secure, React-element-only Markdown & mathematical notation renderer.
 *
 * Security guarantee:
 *   - Never uses `dangerouslySetInnerHTML`.
 *   - Raw HTML tags in user input are rendered as inert text.
 *   - Hyperlinks are validated to allow only `http://`, `https://`, `mailto:`, or internal `/` paths.
 *
 * Supported syntax:
 *   - Headings (`##`, `###`, `####`)
 *   - Key-idea callouts / blockquotes (`> ...`)
 *   - Display mathematical equations (`$$ ... $$`) and inline equations (`$ ... $`) with LaTeX symbol normalization
 *   - Pipe tables (`| Col 1 | Col 2 |`)
 *   - Unordered (`- ` or `* `) and ordered (`1. `) lists
 *   - Figures / images (`![Caption](url)`)
 *   - Inline bold (`**...**`), italic (`*...*`), inline code (`` `...` ``), and safe links (`[label](url)`)
 */

const LATEX_SYMBOLS: [RegExp, string][] = [
  [/\\vec\{([^}]+)\}/g, "$1\u20D7"],
  [/\\sqrt\{([^}]+)\}/g, "√($1)"],
  [/\\frac\{([^}]+)\}\{([^}]+)\}/g, "($1) / ($2)"],
  [/\\Big\[/g, "["],
  [/\\Big\]/g, "]"],
  [/\\left\(/g, "("],
  [/\\right\)/g, ")"],
  [/\\left\|/g, "|"],
  [/\\right\|/g, "|"],
  [/\\text\{([^}]+)\}/g, "$1"],
  [/\\quad/g, "   "],
  [/\\,/g, " "],
  [/\\sum/g, "∑"],
  [/\\int/g, "∫"],
  [/\\prod/g, "∏"],
  [/\\Delta/g, "Δ"],
  [/\\theta/g, "θ"],
  [/\\alpha/g, "α"],
  [/\\beta/g, "β"],
  [/\\gamma/g, "γ"],
  [/\\lambda/g, "λ"],
  [/\\mu/g, "μ"],
  [/\\pi/g, "π"],
  [/\\sigma/g, "σ"],
  [/\\omega/g, "ω"],
  [/\\infty/g, "∞"],
  [/\\implies/g, "⇒"],
  [/\\iff/g, "⇔"],
  [/\\to/g, "→"],
  [/\\neq/g, "≠"],
  [/\\approx/g, "≈"],
  [/\\le/g, "≤"],
  [/\\ge/g, "≥"],
  [/\\times/g, "×"],
  [/\\cdot/g, "·"],
  [/\\pm/g, "±"],
  [/\\propto/g, "∝"],
  [/\^\\circ/g, "°"],
];

export function formatMathNotation(expr: string): string {
  let out = expr.trim();
  for (const [pattern, replacement] of LATEX_SYMBOLS) {
    out = out.replace(pattern, replacement);
  }
  // Convert simple braced subscripts/superscripts like E_{a} or t_{1/2}
  out = out.replace(/_\{([^}]+)\}/g, "_($1)").replace(/\^\{([^}]+)\}/g, "^($1)");
  return out;
}

function isSafeUrl(url: string): boolean {
  const clean = url.trim();
  if (clean.startsWith("/")) return true;
  return /^(https?:|mailto:)/i.test(clean);
}

export function renderInlineMarkdown(text: string, keyPrefix = "inl"): ReactNode[] {
  const nodes: ReactNode[] = [];
  const tokenRegex = /(\$\$[^$]+\$\$|\$[^$\n]+\$|\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`\n]+`|\[([^\]]+)\]\(([^)]+)\))/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const raw = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (raw.startsWith("$$") && raw.endsWith("$$")) {
      nodes.push(
        <span
          key={key}
          className="mx-1 inline-block rounded bg-paperInk/5 px-2 py-0.5 font-semibold tracking-tight text-paperInk"
        >
          {formatMathNotation(raw.slice(2, -2))}
        </span>
      );
    } else if (raw.startsWith("$") && raw.endsWith("$")) {
      nodes.push(
        <span
          key={key}
          className="mx-0.5 inline-block rounded bg-paperInk/5 px-1.5 py-0.5 font-medium tracking-tight text-paperInk"
        >
          {formatMathNotation(raw.slice(1, -1))}
        </span>
      );
    } else if (raw.startsWith("**") && raw.endsWith("**")) {
      nodes.push(
        <strong key={key} className="font-semibold text-paperInk">
          {raw.slice(2, -2)}
        </strong>
      );
    } else if (raw.startsWith("*") && raw.endsWith("*")) {
      nodes.push(
        <em key={key} className="italic">
          {raw.slice(1, -1)}
        </em>
      );
    } else if (raw.startsWith("`") && raw.endsWith("`")) {
      nodes.push(
        <code key={key} className="rounded bg-creamDeep px-1.5 py-0.5 text-caption font-medium text-paperInk">
          {raw.slice(1, -1)}
        </code>
      );
    } else if (raw.startsWith("[")) {
      const label = match[2] ?? "";
      const href = match[3] ?? "";
      if (isSafeUrl(href)) {
        nodes.push(
          <a
            key={key}
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
            className="font-medium text-brand underline underline-offset-2 transition-colors hover:text-brandHover"
          >
            {label}
          </a>
        );
      } else {
        nodes.push(label);
      }
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
  const lines = (content || "").replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      i++;
      continue;
    }

    // 1. Display Math Block: $$ ... $$
    if (line.startsWith("$$")) {
      const mathLines: string[] = [];
      if (line.endsWith("$$") && line.length > 4) {
        mathLines.push(line.slice(2, -2));
        i++;
      } else {
        mathLines.push(line.slice(2));
        i++;
        while (i < lines.length && !lines[i].trim().endsWith("$$")) {
          mathLines.push(lines[i]);
          i++;
        }
        if (i < lines.length) {
          mathLines.push(lines[i].trim().slice(0, -2));
          i++;
        }
      }
      blocks.push(
        <div
          key={`math-${i}`}
          role="math"
          aria-label={mathLines.join(" ")}
          className="my-6 overflow-x-auto rounded-xl border border-paperInk/10 bg-creamDeep px-6 py-4 text-center text-lg font-semibold tracking-tight text-paperInk"
        >
          {formatMathNotation(mathLines.join(" "))}
        </div>
      );
      continue;
    }

    // 2. Image / Figure: ![Caption](url)
    const imgMatch = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(line);
    if (imgMatch) {
      const alt = imgMatch[1];
      const src = imgMatch[2].trim();
      if (isSafeUrl(src)) {
        blocks.push(
          <figure
            key={`fig-${i}`}
            className="my-7 overflow-hidden rounded-xl border border-paperInk/10 bg-inkDark p-4 text-ink"
          >
            <Image
              src={src}
              alt={alt || "Scientific diagram"}
              width={640}
              height={360}
              unoptimized
              className="mx-auto max-h-72 w-auto object-contain"
            />
            {alt && <figcaption className="mt-3 text-center text-xs text-paperDim">{alt}</figcaption>}
          </figure>
        );
      }
      i++;
      continue;
    }

    // 3. Headings
    if (line.startsWith("## ")) {
      blocks.push(
        <h2
          key={`h2-${i}`}
          className="mb-4 mt-8 text-2xl font-semibold tracking-tight text-paperInk first:mt-0 sm:text-3xl"
        >
          {renderInlineMarkdown(line.slice(3), `h2-${i}`)}
        </h2>
      );
      i++;
      continue;
    }
    if (line.startsWith("### ")) {
      blocks.push(
        <h3 key={`h3-${i}`} className="mb-3 mt-8 text-xl font-semibold tracking-tight text-paperInk">
          {renderInlineMarkdown(line.slice(4), `h3-${i}`)}
        </h3>
      );
      i++;
      continue;
    }
    if (line.startsWith("#### ")) {
      blocks.push(
        <h4 key={`h4-${i}`} className="mb-2 mt-6 text-base font-semibold text-paperInk">
          {renderInlineMarkdown(line.slice(5), `h4-${i}`)}
        </h4>
      );
      i++;
      continue;
    }

    // 4. Blockquote / Key idea callout
    if (line.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      const rawQuote = quoteLines.join(" ").replace(/^\*\*Key idea:\*\*\s*/i, "");
      blocks.push(
        <div key={`quote-${i}`} className="my-7 rounded-r-xl border-l-2 border-brand bg-creamDeep p-5">
          <p className="mb-1.5 text-2xs font-semibold tracking-normal text-brandHover">Key idea</p>
          <p className="text-lg font-semibold leading-snug text-paperInk sm:text-xl">
            {renderInlineMarkdown(rawQuote, `q-${i}`)}
          </p>
        </div>
      );
      continue;
    }

    // 5. Pipe Table
    if (line.startsWith("|") && line.endsWith("|")) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        tableLines.push(lines[i].trim());
        i++;
      }
      const rows = tableLines
        .filter((row) => !/^\|[\s:|-]+\|$/.test(row))
        .map((row) =>
          row
            .slice(1, -1)
            .split("|")
            .map((cell) => cell.trim())
        );

      if (rows.length > 0) {
        const [header, ...bodyRows] = rows;
        blocks.push(
          <div key={`tbl-${i}`} className="my-6 overflow-x-auto rounded-xl border border-paperInk/10 bg-surface">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-paperInk/10 bg-creamDeep text-xs font-semibold text-paperInk">
                  {header.map((cell, cIdx) => (
                    <th key={cIdx} scope="col" className="px-4 py-3">
                      {renderInlineMarkdown(cell, `th-${i}-${cIdx}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-paperInk/10">
                {bodyRows.map((r, rIdx) => (
                  <tr key={rIdx}>
                    {r.map((cell, cIdx) => (
                      <td key={cIdx} className="px-4 py-3 text-paperText">
                        {renderInlineMarkdown(cell, `td-${i}-${rIdx}-${cIdx}`)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      continue;
    }

    // 6. Unordered List
    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-4 list-disc space-y-2 pl-6 text-base leading-7 text-paperText">
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineMarkdown(item, `ul-${i}-${idx}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // 7. Ordered List
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-4 list-decimal space-y-2 pl-6 text-base leading-7 text-paperText">
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineMarkdown(item, `ol-${i}-${idx}`)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // 8. Standard Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("#") &&
      !lines[i].trim().startsWith(">") &&
      !lines[i].trim().startsWith("|") &&
      !lines[i].trim().startsWith("$$") &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push(
      <p key={`p-${i}`} className="my-4 text-base leading-8 text-paperText">
        {renderInlineMarkdown(paraLines.join(" "), `p-${i}`)}
      </p>
    );
  }

  return <div className={cn("max-w-3xl", className)}>{blocks}</div>;
}
