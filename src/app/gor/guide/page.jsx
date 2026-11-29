import path from "node:path";

import Link from "next/link";

import TripFrame from "@/components/TripFrame";
import { loadGuide } from "@/lib/guide";
import { LIGHT_THEME, pageMeta } from "@/lib/meta";

export const viewport = { themeColor: LIGHT_THEME };

export const metadata = pageMeta({ title: "大洋路自驾攻略", route: "gor", description: "大洋路 3 天 2 晚自驾攻略：租车、驾照、三天照抄、换个季节或人数怎么调、花销和清单。" });

export default function GorGuidePage() {
  const guide = loadGuide(path.join(process.cwd(), "content/gor-guide.md"));
  return (
    <TripFrame trip="gor" view="guide">
      <article className="share-guide">
        <header className="nz-page-head">
          <p className="nz-eyebrow">2026.07.31 – 08.02 · 两对夫妻 · 澳洲冬季</p>
          <h1>{guide.title}</h1>
          <p>
            开完这一段写的攻略：租车、驾照、三天怎么走、住哪、花了多少，两个人或夏天去怎么调。每天怎么走在
            <Link href="/gor">行程</Link>里。
          </p>
        </header>
        <nav className="share-toc" aria-label="目录">
          <ol>
            {guide.headings.map((heading) => <li key={heading.id}><a href={`#${heading.id}`}>{heading.text}</a></li>)}
          </ol>
        </nav>
        <div className="share-prose" dangerouslySetInnerHTML={{ __html: guide.html }} />
      </article>
    </TripFrame>
  );
}
