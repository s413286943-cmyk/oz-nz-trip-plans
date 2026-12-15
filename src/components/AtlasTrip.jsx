"use client";

// A route we already drove (the 2026 trip, or the Great Ocean Road cut from it) in the route-atlas layout,
// with what we learned added for the whole trip, each stage and each day.
import Image from "next/image";
import Link from "next/link";

import CopyNotes from "@/components/CopyNotes";
import CostPie from "@/components/CostPie";
import LazyDayDetails from "@/components/LazyDayDetails";
import { atlasLayout, shortDay as formatShortDate, stageRange as formatStageRange } from "@/lib/atlas";
import { amountIn, pieSlices } from "@/lib/pie";
import { ROUTE_PAGES } from "@/lib/routes";
import { buildDayTimeline, collectMapActions, parseMealPlan } from "@/lib/today";
import { useTripCopy } from "@/lib/useTripCopy";

const resourceLabels = { map: "地图", official: "官网", booking: "预订", restaurant: "餐厅", photo: "图片参考", note: "备注" };
// What the 2026 page says where a route's notes (`retro.hero`) say nothing.
const HERO = {
  meta: ["两对夫妻 · 4 人", "城市风光 · 海岸自驾 · 大堡礁"],
  span: "16 天路线",
  lead: "按阶段看每天去哪、住哪、吃什么，每天都附了经验。",
};

export default function AtlasTrip({ original, retro, tripId = "au2026" }) {
  const copy = useTripCopy(tripId, original);
  const pages = ROUTE_PAGES[tripId];
  const hero = { ...HERO, ...(retro.hero || {}) };
  const { data, mine } = copy;
  const { trip, stages, days } = data;
  const layout = atlasLayout(stages, days);
  // A saved copy this page cannot show is said here too, with the way to keep it, not only on the editing page.
  const notes = copy.problem || !copy.storageOk || copy.notice;

  return (
    <div className="itinerary-shell route-atlas travel-mode-after share-atlas">
      <Hero trip={trip} stages={stages} retro={retro} hero={hero} />
      {notes && (
        <section className="share-atlas-notes" aria-label="存的修改">
          <CopyNotes copy={copy} tripId={tripId} />
        </section>
      )}
      <RetroSummary retro={retro} mine={mine} guide={pages.guide} />
      <RouteManifest layout={layout} hero={hero} />
      <section className="day-jump route-jump" aria-label="快速跳转">
        {days.map((day) => <a key={day.id} href={`#${day.id}`}>{day.label}</a>)}
      </section>
      <section className="final-day share-bookend-out">
        {layout.out.map((day) => <DayCard key={day.id} day={day} retro={retro.days[day.id]} compact />)}
      </section>
      <section className="stage-stack" aria-label="行程时间线">
        {layout.stages.map(({ stage, days: stageDays }, index) => (
          <StageSection
            key={stage.id}
            stage={stage}
            stageRetro={retro.stages[stage.id]}
            days={stageDays}
            dayRetro={retro.days}
            eagerImage={index === 0}
          />
        ))}
      </section>
      <section className="final-day">
        {layout.home.map((day) => <DayCard key={day.id} day={day} retro={retro.days[day.id]} compact />)}
      </section>
      <section className="share-atlas-cta" aria-label="改行程">
        <div>
          <span className="section-kicker">想照着走</span>
          <h2>在这条路线上改</h2>
          <p>在“改行程”里可以改每一天的标题和每一步、加一步、删一步，也能导出文字版。改动只存在这台手机或电脑上，这一页也会显示改过的样子。</p>
        </div>
        <div className="share-atlas-cta-links">
          <Link href={pages.days} className="post-trip-primary">改行程</Link>
          <Link href={pages.guide}>看攻略</Link>
        </div>
      </section>
    </div>
  );
}

function Hero({ trip, stages, retro, hero }) {
  return (
    <header className="itinerary-hero route-hero">
      {trip.coverImageUrl && <Image className="itinerary-hero-image" src={trip.coverImageUrl} alt={trip.coverImageAlt || ""} fill loading="eager" priority sizes="(max-width: 1180px) 100vw, 1180px" />}
      <div className="itinerary-hero-copy">
        <p>{trip.route}</p>
        <h1>
          <span>{trip.title} ·</span>
          <span>{trip.subtitle}</span>
        </h1>
        <div className="hero-meta">
          <span>{trip.dates}</span>
          {hero.meta.map((item) => <span key={item}>{item}</span>)}
        </div>
        <div className="hero-route-strip" aria-label="行程阶段">
          {stages.map((stage) => <span key={stage.id}>{stage.title}</span>)}
        </div>
      </div>
      <aside className="hero-weather share-hero-retro">
        <span>{retro.headline.kicker}</span>
        <p>{retro.stats[2].label}{retro.stats[2].value} · {retro.stats[3].label}{retro.stats[3].value}</p>
        <small>{retro.stats[2].note}；{retro.stats[3].note}</small>
      </aside>
    </header>
  );
}

function RetroSummary({ retro, mine, guide }) {
  const costSlices = pieSlices(retro.costs.rows.map(([label, value]) => ({ id: "", label, amount: amountIn(value) })));
  return (
    <section className="share-retro" aria-label="这一趟的总结">
      <div className="share-retro-head">
        <span className="section-kicker">{retro.headline.kicker}</span>
        <h2>{retro.headline.title}</h2>
        <p>{retro.headline.text}</p>
        {mine && <p className="share-retro-mine">下面每天的安排是改过的样子，经验部分是原来的。</p>}
      </div>

      <div className="share-retro-stats">
        {retro.stats.map((stat) => (
          <article key={stat.label}>
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
            <small>{stat.note}</small>
          </article>
        ))}
      </div>

      <h3 className="share-retro-sub">经验</h3>
      <div className="share-retro-lessons">
        {retro.lessons.map((lesson) => (
          <article key={lesson.title}>
            <strong>{lesson.title}</strong>
            <p>{lesson.text}</p>
          </article>
        ))}
      </div>

      <div className="share-retro-split">
        <section aria-label="行前时间线">
          <h3 className="share-retro-sub">行前时间线</h3>
          <ol className="share-retro-timeline">
            {retro.timeline.map(([when, what]) => <li key={when}><b>{when}</b><span>{what}</span></li>)}
          </ol>
        </section>
        <section aria-label="花了多少">
          <h3 className="share-retro-sub">花了多少</h3>
          <p className="share-retro-total">{retro.costs.total}</p>
          {/* The amounts are in the table underneath; the ring only shows how they compare. */}
          <CostPie name="按类别" slices={costSlices} plain />
          <table className="share-retro-table">
            <caption>{retro.costs.note}</caption>
            <tbody>
              {retro.costs.rows.map(([label, value]) => <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}
            </tbody>
          </table>
          <p className="share-retro-tip">{retro.costs.tip}</p>
        </section>
      </div>

      <p className="share-retro-more">
        攻略里有更细的：<Link href={`${guide}#s-出发前`}>出发前</Link> · <Link href={`${guide}#s-取车和上路`}>取车和上路</Link> · <Link href={`${guide}#s-花销`}>花销和要提前订的</Link> · <Link href={`${guide}#s-清单`}>出发前清单</Link>
      </p>
    </section>
  );
}

function RouteManifest({ layout, hero }) {
  const bookendDays = [...layout.out, ...layout.home];
  return (
    <section className="route-manifest" aria-label="路线总览">
      <div className="manifest-lead">
        <span>{hero.span}</span>
        <h2>每天怎么走</h2>
        <p>{hero.lead}</p>
      </div>
      <div className="manifest-stages">
        {bookendDays.length > 0 && <article className="manifest-stage manifest-bookends">
          <span>出发 / 返程</span>
          <h3>国内往返</h3>
          <p>{bookendDays.map((day) => day.city).join(" → ")}</p>
          <div className="manifest-days">
            {bookendDays.map((day) => (
              <a key={day.id} href={`#${day.id}`}><strong>{day.label}</strong><small>{formatShortDate(day)}</small></a>
            ))}
          </div>
        </article>}
        {layout.stages.map(({ stage, days: stageDays }, index) => {
          return (
            <article className={`manifest-stage stage-tone-${index + 1}`} key={stage.id}>
              <span>{formatStageRange(stageDays)}</span>
              <h3>{stage.title}</h3>
              <p>{stageDays[0].city} → {stageDays.at(-1).city}</p>
              <div className="manifest-days">
                {stageDays.map((day) => (
                  <a key={day.id} href={`#${day.id}`}><strong>{day.label}</strong><small>{formatShortDate(day)}</small></a>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function StageSection({ stage, stageRetro, days, dayRetro, eagerImage }) {
  if (!days.length) return null;
  return (
    <section className="stage-section route-stage">
      <div className="stage-head">
        <div>
          <span>{formatStageRange(days)}</span>
          <h2>{stage.title}</h2>
          <p>{days.map((day) => day.city).join(" / ")}</p>
          <div className="stage-days">
            {days.map((day) => <a key={day.id} href={`#${day.id}`}>{day.label}</a>)}
          </div>
        </div>
        <div className="stage-image">
          {stage.imageUrl && <Image src={stage.imageUrl} alt={stage.title} fill loading={eagerImage ? "eager" : "lazy"} sizes="(max-width: 860px) 100vw, 430px" />}
        </div>
      </div>
      {stageRetro && <StageRetro retro={stageRetro} />}
      <div className="day-grid">
        {days.map((day) => <DayCard key={day.id} day={day} retro={dayRetro[day.id]} />)}
      </div>
    </section>
  );
}

function StageRetro({ retro }) {
  return (
    <section className="share-stage-retro" aria-label={`这一段的经验 · ${retro.title}`}>
      <span className="section-kicker">这一段的经验</span>
      <h3>{retro.title}</h3>
      {retro.facts?.length > 0 && (
        <dl>
          {retro.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      )}
      {retro.notes?.length > 0 && <ul>{retro.notes.map((note) => <li key={note}>{note}</li>)}</ul>}
    </section>
  );
}

function DayCard({ day, retro, compact = false }) {
  if (!day) return null;
  const stops = day.blocks.filter((block) => block.period !== "饮食");
  const keyStops = stops.slice(0, 4);
  const foodBlock = day.blocks.find((block) => block.period === "饮食");
  const resourcesCount = day.blocks.reduce((total, block) => total + (block.resources?.length || 0), 0);
  const timeline = buildDayTimeline(day);
  const mapActions = collectMapActions(day);
  const meals = parseMealPlan(day);

  return (
    <article className={["day-card route-day-card", compact ? "compact" : "", retro ? "has-retro" : ""].filter(Boolean).join(" ")} id={day.id}>
      <div className="day-cover">
        {day.coverImageUrl && <Image className="day-cover-image" src={day.coverImageUrl} alt={day.coverImageAlt || ""} fill sizes="(max-width: 860px) 100vw, 560px" />}
        <div>
          <span>{day.label}</span>
          <strong>{formatShortDate(day)} {day.date ? day.weekday : ""}</strong>
        </div>
      </div>
      <div className="day-body">
        <div className="day-title-row">
          <div>
            <p>{day.city}</p>
            <h3>{day.title}</h3>
          </div>
          {day.lodging && <span>{day.lodging === "-" ? "返程" : day.lodging}</span>}
        </div>
        {day.focus && <p className="focus">{day.focus}</p>}
        <div className="day-brief-grid">
          <div className="weather-strip">
            <strong>天气参考</strong>
            <p>{day.climateNote}</p>
            <small>季节穿衣参考 · {day.clothingNote}</small>
          </div>
          <article className="day-brief-card">
            <span>这天去哪</span>
            <strong>{stops.length ? `${stops.length} 站` : "自由安排"}</strong>
            <small>{resourcesCount ? `${resourcesCount} 个地图和官网链接` : "没有链接"}</small>
          </article>
        </div>
        <div className="route-stop-list" aria-label={`${day.label} 主要停靠`}>
          {keyStops.map((block) => <span key={`${day.id}-stop-${block.id || block.sortOrder}`}>{block.place}</span>)}
        </div>
        {foodBlock && (
          <div className="food-brief" data-food-block="true">
            <span>饮食安排</span>
            <p>{foodBlock.activity}</p>
            {foodBlock.tip && <small>{foodBlock.tip}</small>}
          </div>
        )}
        {retro && (retro.notes?.length > 0 || retro.nav) && <DayRetro retro={retro} />}
        <LazyDayDetails>
          <div className="day-operational-details">
            <DayExecutionGrid timeline={timeline} />
            <DayDocket day={day} />
            <section className="day-map-actions" aria-label="每日地图快捷入口">
              <div>
                <span>地图</span>
                <strong>{meals.dinner}</strong>
              </div>
              {mapActions.map((action) => <a key={action.id} href={action.url} target="_blank" rel="noreferrer">{action.label}</a>)}
            </section>
            <div className="timeline">
              {day.blocks.map((block) => (
                <div className="time-block" key={`${day.id}-${block.id || block.sortOrder}`} data-food-block={block.period === "饮食" ? "true" : undefined}>
                  <span>{block.period}</span>
                  <div>
                    <h4>{block.place}</h4>
                    <p>{block.activity}</p>
                    {block.highlight && <small>{block.highlight}</small>}
                    {block.tip && <em>{block.tip}</em>}
                    <ResourceLinks resources={block.resources} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </LazyDayDetails>
      </div>
    </article>
  );
}

function DayRetro({ retro }) {
  return (
    <section className="share-day-retro" aria-label="经验">
      <span>经验</span>
      {retro.notes?.length > 0 && <ul>{retro.notes.map((note) => <li key={note}>{note}</li>)}</ul>}
      {retro.nav && <a className="share-retro-nav" href={retro.nav} target="_blank" rel="noreferrer">在 Google 地图里打开这天的路线</a>}
    </section>
  );
}

function DayExecutionGrid({ timeline }) {
  return (
    <section className="day-execution-grid" aria-label="每日时间轴">
      {timeline.map((slot) => (
        <article className={`slot-${slot.id}`} key={slot.id}>
          <span>{slot.label}</span>
          {slot.blocks.slice(0, 2).map((block) => (
            <div key={`${block.dayId}-${block.id || block.sortOrder}`}>
              <strong>{block.place}</strong>
              <p>{block.activity}</p>
            </div>
          ))}
        </article>
      ))}
    </section>
  );
}

// Where we slept, how we got around and what needed a ticket that day.
function DayDocket({ day }) {
  const items = [
    // A day with no stay: the flight home, or (`lodgingNote`) the day a drive ends, like the Great Ocean Road's last day.
    { id: "lodging", label: "住哪", title: day.lodging && day.lodging !== "-" ? day.lodging : day.lodgingNote || "飞机上", detail: day.lodging && day.lodging !== "-" ? "点开看地图" : day.lodgingNote ? "这条路线到这里结束" : "这天回程", href: day.lodgingResource?.url || "" },
    { id: "transport", label: "怎么走", title: day.transport || "", detail: day.leaveBy || "", href: day.primaryResource?.url || "" },
    { id: "ticket", label: "门票和团", title: day.ticketResource && day.ticketResource.type !== "note" ? day.ticketResource.title : "这天不用买票", detail: day.ticketResource && day.ticketResource.type !== "note" ? "要提前订" : "到了再说", href: day.ticketResource?.type !== "note" ? day.ticketResource?.url || "" : "" },
  ];
  return (
    <section className="day-docket" aria-label="住哪、怎么走、门票">
      {items.map((item) => (
        <a className={[`docket-${item.id}`, !item.href ? "is-disabled" : ""].filter(Boolean).join(" ")} key={item.id} href={item.href || undefined} target={item.href ? "_blank" : undefined} rel={item.href ? "noreferrer" : undefined}>
          <span>{item.label}</span>
          <strong>{item.title}</strong>
          <small>{item.detail}</small>
        </a>
      ))}
    </section>
  );
}

function ResourceLinks({ resources }) {
  const linked = (resources || []).filter((resource) => resource.url);
  if (!linked.length) return null;
  return (
    <div className="resource-links">
      {linked.map((resource) => (
        <a key={resource.id} href={resource.url} target="_blank" rel="noreferrer">{resourceLabels[resource.type] || "链接"} · {resource.title}</a>
      ))}
    </div>
  );
}
