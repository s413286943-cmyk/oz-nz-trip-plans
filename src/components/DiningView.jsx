"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

import { MEAL_PERIOD } from "@/lib/edits";
import { MEALS, dayWhen, parseMealPlan } from "@/lib/format";
import { mealPicture } from "@/lib/mealPicture";
import { useTripCopy } from "@/lib/useTripCopy";

import DayStrip from "./DayStrip";

const statusClass = { 要提前订: "is-todo", 不用订: "is-walkin" };
const keyOf = (dayId, meal) => `${dayId}-${meal}`;

export default function DiningView({ tripId, original }) {
  const { data, mine } = useTripCopy(tripId, original);
  const bookings = new Map((data.dining || []).map((item) => [keyOf(item.dayId, item.meal), item]));
  // Each meal is one line until it is opened; the ones to book ahead start open, their rules are the point.
  const [opened, setOpened] = useState({});
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    const before = () => flushSync(() => setPrinting(true));
    const after = () => setPrinting(false);
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);

  const rows = data.days.map((day) => {
    const plan = parseMealPlan(day.blocks.find((block) => block.period === MEAL_PERIOD)?.activity);
    return {
      day,
      meals: MEALS.map((meal) => {
        const booking = bookings.get(keyOf(day.id, meal.id));
        const planned = plan[meal.id];
        const links = (booking?.resources || []).filter((resource) => resource.url);
        const picture = booking ? mealPicture(booking, original.dining) : "";
        const other = booking && planned && !planned.includes(booking.place.split("（")[0].trim()) ? planned : "";
        const key = keyOf(day.id, meal.id);
        return { meal, key, booking, planned, links, picture, other, more: Boolean(booking && (picture || booking.note || links.length)) };
      }),
    };
  });
  const foldable = rows.flatMap((row) => row.meals).filter((item) => item.more);
  const isOpen = (item) => printing || (opened[item.key] ?? item.booking.status === "要提前订");
  const allOpen = foldable.length > 0 && foldable.every(isOpen);
  const setAll = (value) => setOpened(Object.fromEntries(foldable.map((item) => [item.key, value])));

  return (
    <section className="nz-dining" aria-labelledby="dining-title">
      <header className="nz-page-head">
        <h1 id="dining-title">吃什么</h1>
        <p>每天早午晚吃什么，要提前订的餐厅单独标出来，带营业和订位规矩。{mine ? "早午晚按改过的行程显示。" : "在“行程”里改了哪天吃什么，这里会跟着变。"}</p>
      </header>

      <DayStrip days={data.days} prefix="dining" />
      {foldable.length > 0 && (
        <p className="nz-dining-fold">
          <span>要提前订的已经展开，其余每餐一行。图是示意图，不是餐厅实拍。</span>
          <button type="button" className="share-link" onClick={() => setAll(!allOpen)}>{allOpen ? "全部收起" : "全部展开"}</button>
        </p>
      )}

      <ol className="nz-dining-days">
        {rows.map(({ day, meals }) => (
          <li key={day.id} id={`dining-${day.id}`} className="nz-dining-day">
            <header>
              <span>{day.date ? `${day.label} · ${dayWhen(day)}` : dayWhen(day)}</span>
              <strong>{day.base}</strong>
            </header>
            <ul className="nz-meals">
              {meals.map((item) => {
                const { meal, booking, planned, links, picture, other } = item;
                const open = item.more && isOpen(item);
                return (
                  <li key={meal.id} className={`nz-meal${open ? " is-open" : ""}`}>
                    <div className="nz-meal-row">
                      <div className="nz-meal-main">
                        <div className="nz-meal-head">
                          <span className="nz-meal-label">{meal.label}</span>
                          <p>{booking ? booking.place : planned || "随意"}</p>
                        </div>
                        {booking && (
                          <div className="nz-meal-booking">
                            <span className={`nz-meal-status ${statusClass[booking.status] || ""}`}>{booking.status}</span>
                            {booking.time && <span>{booking.time}</span>}
                            {item.more && (
                              <button
                                type="button"
                                className="nz-meal-toggle"
                                aria-expanded={open}
                                aria-label={`${open ? "收起" : "展开"}${dayWhen(day)}${meal.label}`}
                                onClick={() => setOpened((current) => ({ ...current, [item.key]: !open }))}
                              >
                                {open ? "收起" : "展开"}
                              </button>
                            )}
                          </div>
                        )}
                        {other && <small className="nz-meal-plan">行程里写的：{other}</small>}
                      </div>
                      {picture && !open && (
                        <span className="nz-meal-thumb" aria-hidden="true">
                          <Image src={picture} alt="" width={960} height={540} sizes="72px" />
                        </span>
                      )}
                    </div>
                    {open && (
                      <div className="nz-meal-more">
                        {picture && (
                          <figure className="nz-meal-picture">
                            <Image src={picture} alt={`${booking.place}大概吃什么的示意图`} width={960} height={540} sizes="(max-width: 640px) calc(100vw - 108px), 532px" />
                            <figcaption>示意图</figcaption>
                          </figure>
                        )}
                        {booking.note && <small>{booking.note}</small>}
                        {links.length > 0 && (
                          <span className="nz-meal-links">
                            {links.map((resource) => (
                              <a key={resource.id} href={resource.url} target="_blank" rel="noreferrer">{resource.type === "map" ? "地图" : "餐厅"}</a>
                            ))}
                          </span>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
