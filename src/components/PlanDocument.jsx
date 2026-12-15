"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { localToday } from "@/lib/dates";
import { MEAL_PERIOD } from "@/lib/edits";
import { dayNumber, mealPairs, monthDay, stayEnds } from "@/lib/format";
import { DOC_PARTS, budgetPart, checklistPart, dayRows } from "@/lib/planDocument";
import { checksKey, readChecks } from "@/lib/sideStore";
import { countriesOf, sosFor, telHref } from "@/lib/sos";
import { useTripCopy } from "@/lib/useTripCopy";

import CostPie from "./CostPie";

const CURRENCY_NAME = { CNY: "人民币", NZD: "纽币", AUD: "澳币" };
const LINK_LABELS = { map: "地图", official: "官网", booking: "预订", restaurant: "餐厅", photo: "图片" };
const webLinks = (resources) => (resources || []).filter((resource) => /^https?:\/\//i.test(resource?.url || ""));

// The visitor's whole plan on one page, laid out for paper: the days, the budget, what to book and get
// ready, and the emergency numbers. The browser's own print window saves it as a PDF.
export default function PlanDocument({ original, library }) {
  const copy = useTripCopy("mine", original);
  const [checks, setChecks] = useState({});
  const [today, setToday] = useState("");
  const [parts, setParts] = useState(() => Object.fromEntries(DOC_PARTS.map((part) => [part.id, true])));
  useEffect(() => {
    const read = () => {
      try {
        setChecks(readChecks(window.localStorage, "mine"));
      } catch {
        setChecks({});
      }
    };
    Promise.resolve().then(() => {
      read();
      setToday(localToday());
    });
    // Ticked on the checklist page in another tab: the document follows.
    const onStorage = (event) => {
      if (event.key === null || event.key === checksKey("mine")) read();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  if (!copy.ready) return null;
  const data = copy.data;
  if (!copy.mine || !data.days.length || !data.plan?.stops) {
    return (
      <section className="nz-page-head plan-doc-empty">
        <h1>存成 PDF</h1>
        <p>这台设备上还没有排好的方案。<Link href="/plan">先排路线</Link>，排好、改好以后回到这里，就能把行程、预算和清单存成一份 PDF。</p>
        <p>在别处排好的方案（比如在微信里、在另一台设备上）不会自己过来：在那边的行程页点“存成文件”，再到<Link href="/mine">这里的行程页</Link>点“打开存的文件”。</p>
      </section>
    );
  }

  const { trip, plan, days } = data;
  const rows = dayRows(days);
  const budget = parts.budget ? budgetPart(library, data) : null;
  const list = parts.prep ? checklistPart(library, data, { prep: data.prep, checks, today }) : null;
  const sos = parts.sos ? sosFor(library, countriesOf(days)) : null;
  const party = `${plan.adults} 个大人${plan.children ? `、${plan.children} 个小孩` : ""} · ${plan.rooms} 间房${days.some((day) => day.car) ? ` · ${plan.cars} 辆车` : ""}`;

  return (
    <>
      <section className="plan-doc-bar" aria-labelledby="plan-doc-title">
        <h1 id="plan-doc-title">存成 PDF</h1>
        <p className="share-lede">行程、预算、要订要办的事和应急电话排成一份。存成 PDF 发给同行的人，或者打印出来带着。</p>
        <fieldset className="plan-doc-parts">
          <legend>放进这一份的内容</legend>
          {DOC_PARTS.map((part) => (
            <label key={part.id}>
              <input type="checkbox" checked={parts[part.id]} onChange={(event) => setParts({ ...parts, [part.id]: event.target.checked })} />
              {part.label}
            </label>
          ))}
        </fieldset>
        <div className="share-tool-buttons plan-doc-actions">
          <button type="button" className="is-primary" onClick={() => window.print()}>存成 PDF</button>
          <Link className="share-tool-link" href="/mine">回去接着改</Link>
        </div>
        <ul className="plan-doc-how">
          <li><b>电脑</b>：在弹出的打印窗口里，把打印机选成“另存为 PDF”或“存储为 PDF”。</li>
          <li><b>iPhone、iPad</b>：在打印预览上用两根手指放大，再点分享，存到“文件”或直接发出去。</li>
          <li><b>安卓</b>：打印机选“保存为 PDF”。</li>
          <li><b>在微信里</b>：微信自带的浏览器存不了 PDF，方案也只留在微信里，换到浏览器不会跟过去。先回行程页点“存成文件”，再点右上角“…”选“在浏览器打开”，到行程页点“打开存的文件”，然后存成 PDF。</li>
        </ul>
        <p className="share-fine">下面就是存下来的样子。要改内容，回行程页点“开始改”；预算和清单在各自的页面改，这里会跟着变。</p>
      </section>

      <article className="plan-doc" aria-label="整份方案">
        <header className="plan-doc-cover">
          <p className="plan-doc-kicker">出行方案</p>
          <h2>{trip.subtitle || trip.title}</h2>
          <p className="plan-doc-meta">{[plan.startDate && days.at(-1)?.date ? `${monthDay(plan.startDate)} – ${monthDay(days.at(-1).date)}` : "日子还没定", `${days.length} 天`, party].join(" · ")}</p>
          {trip.route && <p className="plan-doc-route">{trip.route}</p>}
        </header>

        <section className="plan-doc-section" aria-labelledby="doc-overview">
          <h3 id="doc-overview">行程一览</h3>
          <table className="plan-doc-table plan-doc-overview">
            <thead>
              <tr><th scope="col">天</th>{rows.some((row) => row.date) && <th scope="col">日期</th>}<th scope="col">这一天</th><th scope="col">住哪儿</th><th scope="col">怎么走</th></tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <th scope="row">{row.number}</th>
                  {rows.some((item) => item.date) && <td>{row.date}</td>}
                  <td>{row.title}</td>
                  <td>{row.base || "—"}</td>
                  <td>{row.way || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {parts.days && (
          <section className="plan-doc-section" aria-labelledby="doc-days">
            <h3 id="doc-days">每天行程</h3>
            {days.map((day) => <DocDay key={day.id} day={day} />)}
            {data.lodgings?.length > 0 && (
              <div className="plan-doc-block">
                <h4>住哪儿</h4>
                <ul className="plan-doc-list">
                  {data.lodgings.map((stay, index) => (
                    <li key={`${stay.name}-${index}`}><b>{stay.name}</b>（{stayEnds(stay).join(" – ")}）{[stay.room, stay.detail].filter((value) => value && value !== "—").map((value) => ` · ${value}`).join("")}</li>
                  ))}
                </ul>
              </div>
            )}
            {data.advice?.length > 0 && (
              <div className="plan-doc-block">
                <h4>出行提示</h4>
                <ul className="plan-doc-list">
                  {data.advice.map((item, index) => (
                    <li key={`${item.title}-${index}`}><b>{item.title}</b>{item.verdict ? `（${item.verdict}）` : ""}：{[item.detail, item.action].filter(Boolean).join(" ")}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {budget && (
          <section className="plan-doc-section plan-doc-budget" aria-labelledby="doc-budget">
            <h3 id="doc-budget">预算（估算）</h3>
            <p>{budget.intro}</p>
            <p className="plan-doc-totals">
              {budget.totals.map((total) => <span key={total.currency}><small>{CURRENCY_NAME[total.currency] || total.currency}</small><b>{total.amount}</b></span>)}
            </p>
            {budget.pies.length > 0 && (
              <div className="share-pies">
                {budget.pies.map((pie) => (
                  <CostPie key={pie.currency} name={CURRENCY_NAME[pie.currency] || pie.currency} slices={pie.slices} plain />
                ))}
              </div>
            )}
            <table className="plan-doc-table">
              <thead><tr><th scope="col">项目</th><th scope="col">金额</th><th scope="col">怎么算的</th></tr></thead>
              <tbody>
                {budget.lines.map((line) => (
                  <tr key={line.kind}>
                    <th scope="row">{line.label}</th>
                    <td className="plan-doc-amount">{line.amount}{line.edited && <small>改过的金额</small>}</td>
                    <td>{line.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="plan-doc-fine">按付款时的币种分开算，没有换算合并。</p>
          </section>
        )}

        {list && list.total > 0 && (
          <section className="plan-doc-section" aria-labelledby="doc-prep">
            <h3 id="doc-prep">要订、要办的事</h3>
            <p>{list.hint}已办完 {list.done} / {list.total}。</p>
            {list.groups.map((group) => (
              <div key={group.id} className="plan-doc-block">
                <h4>{group.title}</h4>
                <ul className="plan-doc-checks">
                  {group.items.map((item) => (
                    <li key={item.id} className={item.done ? "is-done" : ""}>
                      <span className="plan-doc-box" aria-hidden="true">{item.done ? "✓" : ""}</span>
                      <span>
                        {item.when && <b>{item.when} </b>}
                        {item.title}
                        {item.about && <span className="plan-doc-about">（{item.about}）</span>}
                        {item.done && <span className="plan-doc-done">（已办完）</span>}
                        {item.detail && <small>{item.detail}</small>}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        {sos && (
          <section className="plan-doc-section plan-doc-sos" aria-labelledby="doc-sos">
            <h3 id="doc-sos">应急电话</h3>
            {sos.note && <p>{sos.note}</p>}
            {sos.groups.map((group) => (
              <div key={group.title} className="plan-doc-block">
                <h4>{group.title}</h4>
                <ul className="plan-doc-list">
                  {group.lines.map((line) => (
                    <li key={line.number}><a href={telHref(line.number)}><b>{line.number}</b></a> · {line.label}{line.note ? `：${line.note}` : ""}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        <footer className="plan-doc-foot">
          <p>这份方案按参考路线排出来，改动都在里面。营业时间、价格和路况会变，出发前再核对一遍；预算是估算，不是报价。{today ? `存于 ${monthDay(today)}。` : ""}</p>
        </footer>
      </article>
    </>
  );
}

function DocDay({ day }) {
  const steps = day.blocks.filter((block) => block.period !== MEAL_PERIOD);
  const meals = mealPairs(day.blocks.find((block) => block.period === MEAL_PERIOD)?.activity);
  const facts = [
    ["出发", day.leaveBy],
    ["怎么走", day.transport],
    ["住哪儿", day.lodging && day.lodging !== "-" ? day.lodging : ""],
    ["天气", day.climateNote],
    ["穿什么", day.clothingNote],
  ].filter(([, value]) => value);
  return (
    <section className="plan-doc-day" aria-label={`第 ${dayNumber(day)} 天`}>
      <div className="plan-doc-day-head">
        <h4>
          <span>第 {dayNumber(day)} 天{day.date ? ` · ${monthDay(day.date)} ${day.weekday || ""}` : ""}</span>
          {day.title}
        </h4>
        {day.city && <p className="plan-doc-city">{day.city}</p>}
        {day.focus && <p>{day.focus}</p>}
        {facts.length > 0 && (
          <dl className="plan-doc-facts">
            {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        )}
      </div>
      {steps.length > 0 && (
        <table className="plan-doc-table plan-doc-steps">
          <tbody>
            {steps.map((block, index) => (
              <tr key={block.id || index}>
                <th scope="row">{block.period}</th>
                <td>
                  {block.place && <b>{block.place}</b>}
                  {block.choice && <em>{block.choice}</em>}
                  {block.activity && <span>{block.activity}</span>}
                  {block.tip && <small>提示：{block.tip}</small>}
                  {block.miss && <small>选这个会错过：{block.miss}</small>}
                  {webLinks(block.resources).length > 0 && (
                    <small className="plan-doc-links">
                      {webLinks(block.resources).map((resource, at) => <a key={resource.id || at} href={resource.url}>{LINK_LABELS[resource.type] || "链接"}</a>)}
                    </small>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {meals.length > 0 && <p className="plan-doc-meals"><b>吃什么</b>：{meals.map(([meal, place]) => `${meal} ${place}`).join("；")}</p>}
      {day.drive?.legs?.length > 0 && (
        <table className="plan-doc-table plan-doc-drive">
          <thead><tr><th scope="col">路段{day.drive.duration ? `（${day.drive.duration}）` : ""}</th><th scope="col">开车</th><th scope="col">停车与停留</th></tr></thead>
          <tbody>
            {day.drive.legs.map((leg, index) => <tr key={index}><td>{leg.segment}</td><td>{leg.driveTime}</td><td>{leg.stopNote}</td></tr>)}
          </tbody>
        </table>
      )}
      {day.notes?.length > 0 && (
        <ul className="plan-doc-list plan-doc-notes">
          {day.notes.map((note, index) => <li key={index}>{note.label && <b>{note.label}：</b>}{note.text}</li>)}
        </ul>
      )}
    </section>
  );
}
