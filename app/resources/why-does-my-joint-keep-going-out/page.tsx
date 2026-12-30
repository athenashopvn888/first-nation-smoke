import type { Metadata } from "next";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import Footer from "../../components/Footer";
import Navbar from "../../components/Navbar";
import { stringifyJsonLd } from "../../lib/storeIdentity";
import { ARTICLE_BODY } from "./body";
import styles from "./page.module.css";

const CANONICAL = "https://www.firstnationsmokez.com/resources/why-does-my-joint-keep-going-out";
const DESCRIPTION =
  "First Nation Smoke breaks down why does my joint keep going out, check by check, in plain words.";
const PUBLISHED = "2026-12-30";
const PUBLISHER = "First Nation Smoke Cannabis Dispensary Toronto";
const EXPECTED_TITLE = "Why Does My Joint Keep Going Out? Five Checks That Get It Burning Again";
const INTERNAL_LINKS = new Set([
  "/resources/how-to-use-a-rolling-machine",
  "/resources/pre-rolls-explained-toronto",
  "/resources/why-is-it-called-a-joint",
]);

type H1Block = { type: "h1"; text: string };
type H2Block = { type: "h2"; text: string };
type H3Block = { type: "h3"; text: string };
type ParagraphBlock = { type: "p"; text: string };
type UlBlock = { type: "ul"; items: string[] };
type OlBlock = { type: "ol"; items: string[] };
type TableBlock = { type: "table"; headers: string[]; rows: string[][] };
type Block = H1Block | H2Block | H3Block | ParagraphBlock | UlBlock | OlBlock | TableBlock;

function tableCells(row: string): string[] {
  return row.replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
}

function isTableRule(row: string): boolean {
  return /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(row);
}

function parseArticle(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let index = 0;

  while (index < lines.length) {
    const trimmed = lines[index].trim();
    if (!trimmed) {
      index += 1;
      continue;
    }

    if (trimmed.startsWith("|")) {
      const rows: string[] = [];
      while (index < lines.length && lines[index].trim().startsWith("|")) {
        const row = lines[index].trim();
        if (!isTableRule(row)) rows.push(row);
        index += 1;
      }
      const parsed = rows.map(tableCells);
      if (parsed.length > 0) {
        blocks.push({ type: "table", headers: parsed[0], rows: parsed.slice(1) });
      }
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (index < lines.length && /^\d+\.\s+/.test(lines[index].trim())) {
        items.push(lines[index].trim().replace(/^\d+\.\s+/, ""));
        index += 1;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    if (trimmed.startsWith("- ")) {
      const items: string[] = [];
      while (index < lines.length && lines[index].trim().startsWith("- ")) {
        items.push(lines[index].trim().slice(2));
        index += 1;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    const heading = /^(#{1,3})\s+(.+)$/.exec(trimmed);
    if (heading) {
      const text = heading[2];
      if (heading[1].length === 1) blocks.push({ type: "h1", text });
      else if (heading[1].length === 2) blocks.push({ type: "h2", text });
      else blocks.push({ type: "h3", text });
      index += 1;
      continue;
    }

    blocks.push({ type: "p", text: trimmed });
    index += 1;
  }

  return blocks;
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  return text
    .split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g)
    .filter((part) => part.length > 0)
    .map((part, index) => {
      const key = `${keyPrefix}-${index}`;
      const strong = /^\*\*([^*]+)\*\*$/.exec(part);
      if (strong) return <strong key={key}>{strong[1]}</strong>;
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
      if (link) {
        if (INTERNAL_LINKS.has(link[2])) {
          return (
            <Link key={key} href={link[2]}>
              {link[1]}
            </Link>
          );
        }
        return <Fragment key={key}>{link[1]}</Fragment>;
      }
      return <Fragment key={key}>{part}</Fragment>;
    });
}

const BLOCKS = parseArticle(ARTICLE_BODY);
const titleBlock = BLOCKS.find((block): block is H1Block => block.type === "h1");
if (!titleBlock || titleBlock.text !== EXPECTED_TITLE) {
  throw new Error("Joint going-out article heading does not match the required title");
}
if (DESCRIPTION.length > 155 || DESCRIPTION.includes("3.5")) {
  throw new Error("Joint going-out meta description is too long or contains a blocked string");
}
if (ARTICLE_BODY.includes("3.5")) {
  throw new Error("Joint going-out article contains a blocked string");
}
if (!ARTICLE_BODY.includes("Last checked: 2026-12-22")) {
  throw new Error("Joint going-out article is missing the Last checked line");
}
const linkedHrefs = [...ARTICLE_BODY.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)].map((match) => match[1]);
if (linkedHrefs.length !== 3 || linkedHrefs.some((href) => !INTERNAL_LINKS.has(href))) {
  throw new Error("Joint going-out article links do not match the allowed internal paths");
}

const TITLE = titleBlock.text;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: CANONICAL },
  robots: { index: true, follow: true },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: CANONICAL,
    type: "article",
  },
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: TITLE,
  description: DESCRIPTION,
  mainEntityOfPage: {
    "@type": "WebPage",
    "@id": CANONICAL,
  },
  url: CANONICAL,
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  author: {
    "@type": "Organization",
    name: PUBLISHER,
  },
  publisher: {
    "@type": "Organization",
    name: PUBLISHER,
  },
};

function ArticleBlock({ block, index }: { block: Block; index: number }) {
  if (block.type === "h1") {
    return <h1>{block.text}</h1>;
  }
  if (block.type === "h2") {
    return <h2>{block.text}</h2>;
  }
  if (block.type === "h3") {
    return <h3>{block.text}</h3>;
  }
  if (block.type === "p") {
    return (
      <p className={block.text.startsWith("Last checked:") ? styles.checked : undefined}>
        {renderInline(block.text, `p-${index}`)}
      </p>
    );
  }
  if (block.type === "ul" || block.type === "ol") {
    const ListTag = block.type;
    return (
      <ListTag>
        {block.items.map((item, itemIndex) => (
          <li key={itemIndex}>{renderInline(item, `${block.type}-${index}-${itemIndex}`)}</li>
        ))}
      </ListTag>
    );
  }
  if (block.type !== "table") return null;
  return (
    <div className={styles.tableWrap}>
      <table>
        <thead>
          <tr>
            {block.headers.map((cell, cellIndex) => (
              <th key={cellIndex} scope="col">
                {renderInline(cell, `th-${index}-${cellIndex}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>{renderInline(cell, `td-${index}-${rowIndex}-${cellIndex}`)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function WhyDoesMyJointKeepGoingOutPage() {
  return (
    <main className={styles.main}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: stringifyJsonLd(articleJsonLd) }} />
      <Navbar />
      <article className={styles.article}>
        {BLOCKS.map((block, index) => (
          <ArticleBlock key={index} block={block} index={index} />
        ))}
      </article>
      <Footer />
    </main>
  );
}
