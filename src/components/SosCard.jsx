import { telHref } from "@/lib/sos";

// "应急电话": `sos` from lib/sos.js ({ note, groups }). A number is a link that dials it.
export default function SosCard({ sos }) {
  if (!sos?.groups?.length) return null;
  const { groups, note } = sos;
  return (
    <section className="share-sos" aria-labelledby="sos-title">
      <h2 id="sos-title">应急电话</h2>
      {note && <p className="share-fine">{note}</p>}
      <div className="share-sos-groups">
        {groups.map((group) => (
          <div key={group.title} className="share-sos-group">
            <h3>{group.title}</h3>
            <ul>
              {group.lines.map((line) => (
                <li key={line.number}>
                  <a href={telHref(line.number)}>{line.number}</a>
                  <span>
                    <b>{line.label}</b>
                    {line.note && <small>{line.note}</small>}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
