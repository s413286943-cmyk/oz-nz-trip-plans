"use client";

import { useState } from "react";

import { linkCarries, routeHash, routeLink } from "@/lib/routeLink";

// "复制路线链接": the route as a link for the people coming along. `route` is the form on /plan or a
// plan's record of it; null when there is no route to send. Gives back the button's action and what to
// say after it, so a page can put the two where its own buttons and messages go.
export function useRouteLink(route) {
  const [made, setMade] = useState(null);
  const copy = async () => {
    if (!linkCarries(route)) {
      setMade({ hash: routeHash(route), tooLong: true });
      return;
    }
    const link = routeLink(window.location.origin, route);
    let copied = false;
    try {
      await navigator.clipboard.writeText(link);
      copied = true;
    } catch {
      // No clipboard here (an older browser, or the page is not allowed): the link is shown to copy by hand.
    }
    setMade({ hash: routeHash(route), link, copied });
  };
  // Said about the route as it was when the button was pressed; a change to the route takes it away.
  const current = route && made && made.hash === routeHash(route) ? made : null;
  const message = current && (current.tooLong ? (
    <div className="route-link-made" role="status">
      <p>这条路线太长，链接装不下（最多 40 处，每处最多 30 晚，自己加的地名最多 40 个字）。用“存成文件”发给同行的人。</p>
    </div>
  ) : (
    <div className="route-link-made" role="status">
      <p>
        {current.copied ? "链接已复制。发给同行的人，打开就是这条路线，可以接着改。" : "这里不能直接复制，长按下面这一行复制，发给同行的人。"}
        链接里只有去哪儿、住几晚、出发日、人数和节奏；改过的每一天、清单和预算不在里面，要一起带上就用“存成文件”。
      </p>
      {!current.copied && <input readOnly value={current.link} aria-label="路线链接" onFocus={(event) => event.target.select()} />}
    </div>
  ));
  return { copy, message };
}

export default function RouteLinkButton({ route }) {
  const link = useRouteLink(route.stops.length ? route : null);
  if (!route.stops.length) return null;
  return (
    <div className="route-link">
      <button type="button" className="share-link" onClick={link.copy}>复制路线链接</button>
      {link.message}
    </div>
  );
}
