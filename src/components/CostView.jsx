import { money, stayEnds } from "@/lib/format";
import { piesByCurrency, withText } from "@/lib/pie";

import CostPie from "./CostPie";

const CURRENCY_NAME = { CNY: "人民币", NZD: "纽币", AUD: "澳币" };

export default function CostView({ costs, lodgings }) {
  const currencies = Object.keys(costs.totals);
  const pies = piesByCurrency(costs.categories.map((row) => ({ id: row.category, label: row.label, amounts: row.amounts })), currencies);
  return (
    <section className="share-costs" aria-labelledby="costs-title">
      <header className="nz-page-head">
        <h1 id="costs-title">花销</h1>
        <p>{costs.note}</p>
      </header>

      <div className="share-cost-totals">
        {currencies.map((currency) => (
          <div key={currency}>
            <small>{currency === "CNY" ? "人民币部分" : currency === "NZD" ? "纽币部分" : currency}</small>
            <strong>{money(costs.totals[currency], currency)}</strong>
          </div>
        ))}
      </div>

      <h2 className="share-h2">钱花在哪儿</h2>
      <div className="share-pies">
        {pies.map((pie) => (
          <CostPie key={pie.currency} name={CURRENCY_NAME[pie.currency] || pie.currency} slices={withText(pie.slices, (value) => money(value, pie.currency))} />
        ))}
      </div>
      <p className="share-fine">按付款时的币种分开记，没有换算合并。</p>

      {lodgings?.length > 0 && (
        <>
          <h2 className="share-h2">每晚住哪、多少钱</h2>
          <ul className="nz-stays">
            {lodgings.map((stay) => (
              <li key={stay.sortOrder}>
                <span className="nz-stays-dates">{stayEnds(stay)[0]}<i>–</i>{stayEnds(stay)[1]}</span>
                <div>
                  <strong>{stay.name}</strong>
                  <small>{[stay.room, stay.detail].filter((value) => value && value !== "—").join(" · ")}</small>
                </div>
                {stay.status && <span className="nz-stays-status">{stay.status}</span>}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
