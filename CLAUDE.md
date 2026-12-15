# oz-nz-trip-plans（澳新两次旅行 · 公开分享版）

两次澳新旅行的行程和自驾攻略，读者打开就能在浏览器里改成自己的。纯静态，没有数据库、登录和后端接口；访客的修改只存在其浏览器 localStorage（键 `trip-share:<trip>:v1`，清单勾选 `trip-share:<trip>:checks`）。存的副本和导出的文件带 `v: 2` 和 `trip` 写明属于哪条路线，只有旧版留下的才按内容推断；勾选和清单按单项写进存储里的最新状态，打开文件时行程和清单一起写、不成就全部退回（`openWithSide`），提醒按 id 改，另一个标签页删掉的东西不会改到别处。

## 不可破坏的约束

- **页面文字**：不用人称，不出现「我 / 你 / 我们 / 你们」（`tests/voice.test.mjs` 检查 `src`、地点库、路线图数据和方法页）。参考路线有三条（新西兰参考路线、澳洲参考路线、大洋路参考路线），排出来的叫「方案」，排的动作叫「排路线」；按钮只写动作（排路线、看参考路线、改金额、存成文件），不写开发口吻（数据、浏览器存储、源码之类）。两趟行程自带的游记文字（每天的安排、2026 的经验、攻略）是导出内容，按导出那边的规则改。
- **2026 页面结构**：`/au2026` 是行程（`src/components/AtlasTrip.jsx`，样式在 `src/styles/atlas/`），附整趟、每一段、每一天的经验（`data/au2026-retro.json`）；`/au2026/guide` 是攻略；`/au2026/days` 是可编辑版本，访客的修改也会显示在 `/au2026`。
- **导出内容不手改**：`data/`（含 `places.json`）、`content/au2026-guide.md`、`content/method.md`、`public/nz/`、`public/au2026/` 都是导出结果，在这里改了会被下次导出覆盖。
- **大洋路路线**：`/gor`、`/gor/guide`、`/gor/days` 和 2026 用同一套组件（`AtlasTrip` 收 `tripId`，顶部几行字来自 `data/gor-retro.json` 的 `hero`），数据 `data/gor.json`、`data/gor-retro.json`、`content/gor-guide.md`、`public/gor/` 都是导出结果。新加一条路线时要改的地方：`src/lib/routes.js`、`TripFrame.jsx`、`meta.js`、`edits.js` 的 `KNOWN_ROUTES` / `ROUTE_HOME`、`recover.js`、`sitemap.js`、首页封面、`check-privacy.mjs` 的 `ownDates`、e2e。
- **Te Anau 和 Milford 走法**：`/nz/te-anau`（`src/components/OtherWay.jsx`，只读）是参考路线里 Wānaka 之后三天的另一种走法，数据 `data/nz-te-anau.json` 是导出结果；地点库用 `tea:d1`–`tea:d3` 引用，排路线页有对应的预设 `te-anau`。
- **关于这里**：新西兰参考路线每一步的历史、文化、名字来历等（`data/stop-facts.json`，导出结果，不手改）。`src/components/WithFacts.jsx` 只包在 `/nz` 和 `/mine` 外面，其他页面不显示也不下载；`src/lib/stopFacts.js` 按地点名对应，`StopFacts.jsx` 显示在每一步和“路上”。读者改了地点就不再显示；路线里出现两次的地点（例如 Bondi Beach）再按“做什么”区分，改了“做什么”也不再显示。打印时只印展开的。文件里有历史年份（到 2025 为止），所以 `/nz` 展开后会出现年份，`scripts/check-privacy.mjs` 对这个文件另有一套规则：2026 及以后的年份、没有过去年份的月份、星期照样拦。
- **排你自己的路线**：`/plan`（`src/components/RouteBuilder.jsx`）由读者定地点、顺序和晚数，草稿存 `trip-share:mine:route`；`src/lib/compose.js` 用 `data/places.json` 拼出每一天：到达那天优先用我们走同一段路的那一天，其余用我们在那个地方过的日子（优先同一趟旅行的），不够就加「在某地多留一天」，我们没走过的路段和没去过的地方写明要自己查。`reviewRoute` 给提醒（长途、搬家太频繁、给天气留一天、没有国际航班、没走过的路）。生成的方案存成 `trip-share:mine:v1`（`plan` 记路线、人数、节奏、预算里自己填的数，`prep` 记清单里删掉的和自己加的），页面在 `/mine`、`/mine/budget`、`/mine/prep`、`/mine/pdf`。加减天数后 `renumberDays` 重新编号、重排日期，并把文字里的「第 N 天」改成新编号；从我们那趟搬过来、对不上的写成「我们那趟的 DN」。
- **路线图、起伏、光带、路上**：`/nz` 顶部是南岛手绘路线图（`src/components/RouteMap.jsx`、`src/lib/routeMap.js`，数据 `data/nz-overview.json`），点一站出卡片，下面是「这一路的起伏」（`src/lib/ride.js`）。**`/nz` 只按“第 N 天”写，不放日出日落时刻和按日期的气温**，这些只在读者自己的方案里按读者的日子算（有 e2e 断言）。读者自己的方案 `/mine` 和排路线页 `/plan` 有路线图，按路线里的国家给图（`src/lib/routeMap.js` 的 `SHEETS`：新西兰南岛、澳洲东部；两国都有就上方切换，另一国直飞过来的地方画在角上的圆圈里，奥克兰在南岛图右上角）、起伏、「每天的光」（`src/lib/sun.js` 在读者手机上按地点和时区算日出日落，气温用 `places.json` 每个地方 12 个月的往年平均，出发前 16 天内由读者浏览器向 Open-Meteo 取预报：请求只带地点坐标、时区和天数（`forecast_days`），不带方案的日期，因为部署平台的统计脚本会记下页面发出的请求地址；按地点存在 `trip-share:mine:weather`，6 小时内只在缺地点或缺日子时再取，10 秒超时，失败的地点 10 分钟内不重试），出发后显示「路上」（`src/components/RoadBoard.jsx`：当地时钟（换时区那天写「某地时间」；参考路线以外的澳洲地方在加的时候选州定时区，其他地方按手机时间）、光带上的此刻、离日落多久、接下来、今晚住、明天第一件事；`?preview=road` 按第 1 天上午 10 点预览）。
- **`/nz` 按“第 N 天”写**：方便读者套到自己的日期；住处写到区域。
- **不放私人信息**：订单号、订位号、确认号、姓名、付款说明、私人邮箱都不能出现。地点名称和价格可以。
- **提意见**：每页底部的「提意见」（`src/components/FeedbackLink.jsx`，地址在 `src/lib/feedback.js`）链到金数据问卷，问卷只有一道「意见或建议」。链接只能是问卷的原始地址，不带任何参数，读者方案里的东西不能放进链接；新开页面、`rel="noopener noreferrer"`。`tests/feedback.test.mjs` 和冒烟测试会查。问卷页面上不能出现真名或学校。
- **仓库是公开的**：提交身份固定是 `oz-nz-trip-plans <trips@example.invalid>`（本机 `.git/config` 已设；Coze 终端只 pull，不提交），不用真实姓名和私人邮箱；提交说明只写中性的话（例如“更新分享内容”）。推送前要通过导出那边的身份、提交说明和文件检查。
- **示例日期**：测试、e2e 和文档里的日期只用 3–6 月、9–11 月（`npm run check:privacy` 检查所有被跟踪的文件；2026 那条路线自己的日期除外）。

- **响应头和外部请求**：`next.config.mjs` 给每页发 `Content-Security-Policy`（`scripts/security-headers.mjs`）：脚本、样式、图片只来自本站，网络请求只到本站和 `https://api.open-meteo.com`，只有本站和 Coze 编辑器能嵌入页面。托管平台插进页面的统计脚本因此加载不了、发不出数据；页面文字写的是“方案不会上传，托管平台可能统计打开次数，取预报时各地的位置会发给 Open-Meteo，方案的日子不发”（和请求一致：只带坐标、时区和天数）。加任何外部服务（字体、统计、地图）都要先改这条策略，`tests/headers.test.mjs` 和 e2e 的“no requests to other sites”会拦下。`public/nz`、`public/au2026` 的图片缓存一周，换图不换文件名时读者最多一周后才看到新图。
- **存成 PDF**：分享站的用法是“选参考路线或自己排 → 在 `/mine` 点“开始改”微调 → 存成 PDF”。`/mine/pdf`（`src/components/PlanDocument.jsx`，数据由 `src/lib/planDocument.js` 整理）把行程一览、每天行程、住哪儿、预算、要订要办的事和应急电话排成一份白底文档，“存成 PDF”只调 `window.print()`，不引 PDF 库；页面写明电脑、iPhone、安卓和微信里各怎么存。清单的 id 和 `/mine/prep` 用同一套（`plan:<id>`），预算用 `/mine/budget` 同一份数，所以那两页改了这里跟着变。打印样式在 `share.css` 的 `.plan-doc` 一节，文档自己带一套浅色变量，不跟页面深浅走。
- **路线链接**：“复制路线链接”（`src/components/RouteLinkButton.jsx`、`src/lib/routeLink.js`）把路线写在 `/plan#r=…` 的 `#` 后面：只有去哪儿、住几晚、出发日、人数和节奏，改过的每一天、清单、预算不在里面（那些用“存成文件”）。`#` 后面的内容不会发给服务器；页面读完就用 `history.replaceState` 去掉。打开时这里没有路线就直接排上，已经有路线就问“换成链接里的 / 留着现在的”，读不出来只提示、什么都不改。链接里的内容用 `readDraftFile` 同一套校验。
- **饼图**：`src/components/CostPie.jsx` + `src/lib/pie.js`，用在 `/nz/costs`、`/mine/budget`、2026 和大洋路的回看、PDF。每个币种一张，不换算合并；图旁边的列表写名字、金额和占比，`aria-label` 把占比读出来，颜色不是唯一的信息。`CostView` 是服务端组件，不能把函数传给 `CostPie`，金额先用 `withText` 写成文字。三套配色（深色页、浅色页、PDF）都在 `share.css` 的 `--pie-*`。
- **吃什么的图和折叠**：`/nz/dining` 每餐一行带小图，点“展开”看大图、说明和链接；要提前订的默认展开，打印时全部展开。图是导出的 `public/nz/dining-*.jpg`（为行程画的示意图，不是餐厅实拍，页面标“示意图”），`src/lib/mealPicture.js` 只认本站这类路径。页面顶部的 `DayStrip` 是跳到某一天的一排链接，`/mine` 行程页也用。
- **应急电话**：`data/places.json` 的 `sos`（导出，不手改）按国家列报警、非紧急报警、健康咨询和外交部领保热线，`src/lib/sos.js` 按路线经过的国家挑，`SosCard` 显示在清单页、行程页底部和 PDF 里，号码是 `tel:` 链接。只放官方公开号码。
- **分享预览和搜索**：每页用 `src/lib/meta.js` 的 `pageMeta` 写自己的简介和分享卡片图（导出的 `/nz/card.jpg`、`/au2026/card.jpg`，1200×630），`/mine` 系列不进搜索；`src/app/not-found.jsx` 是中文 404。

## 运行与检查

- Node 24 开发（`.nvmrc`），`engines` 允许 >=20.9。
- `npm ci` → `npm test` → `npm run check:privacy` → `npm run build` → `npm run test:e2e`（用本机 Chrome；有代理时去掉 `HTTP(S)_PROXY` 等变量再跑）。
- 构建 `next build`，运行 `next start`（读 `PORT`）。
