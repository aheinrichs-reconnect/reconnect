"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { JournalConfig } from "@/lib/courses";

type DayEntry = { seen?: boolean; done?: boolean; note?: string };
type Cycle = { id: string; start: string; variant: string; days: Record<number, DayEntry> };
type Store = { cycles: Cycle[]; current: string };

const EMPTY: Store = { cycles: [], current: "" };

/** Date locale au format AAAA-MM-JJ. */
function isoDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
/** Aujourd'hui si c'est un lundi, sinon le lundi suivant. */
function nextMonday() {
  const d = new Date();
  d.setDate(d.getDate() + ((8 - d.getDay()) % 7));
  return d;
}
function dayDate(start: string, day: number) {
  const [y, m, d] = start.split("-").map(Number);
  return new Date(y, m - 1, d + day - 1);
}
const longDate = (d: Date) => d.toLocaleDateString("fr-CH", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const shortDate = (d: Date) => d.toLocaleDateString("fr-CH", { day: "numeric", month: "short" });

/**
 * Journal enregistré uniquement dans le navigateur : les notes peuvent être intimes
 * et ne quittent pas l'appareil. Un nouveau cycle ne remplace jamais les précédents.
 */
export default function Journal({
  courseSlug,
  storageKey,
  config,
}: {
  courseSlug: string;
  storageKey: string;
  config: JournalConfig;
}) {
  const [store, setStore] = useState<Store | null>(null);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(1);
  const [creating, setCreating] = useState(false);
  const [newStart, setNewStart] = useState("");
  const panel = useRef<HTMLElement>(null);

  useEffect(() => {
    setNewStart(isoDate(config.start === "monday" ? nextMonday() : new Date()));
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null") as Store | null;
      setStore(saved?.cycles ? saved : EMPTY);
      const cycle = saved?.cycles?.find((c) => c.id === saved.current);
      if (cycle) setSelected(todayIn(cycle) ?? 1);
    } catch {
      setStore(EMPTY);
      setError("Votre navigateur ne permet pas de relire le journal sur cet appareil.");
    }
  }, [storageKey, config.start]);

  function save(next: Store) {
    setStore(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setError("");
    } catch {
      setError("Votre navigateur refuse l'enregistrement. Téléchargez votre journal avant de quitter cette page.");
    }
  }

  if (!store) return <p className="muted">Ouverture du journal…</p>;
  const cycle = store.cycles.find((c) => c.id === store.current);

  function todayIn(c: Cycle): number | null {
    const [y, m, d] = isoDate(new Date()).split("-").map(Number);
    const [sy, sm, sd] = c.start.split("-").map(Number);
    const n = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(sy, sm - 1, sd)) / 86400000) + 1;
    return n >= 1 && n <= 30 ? n : null;
  }

  function updateCycle(change: Partial<Cycle>) {
    if (!store || !cycle) return;
    save({ ...store, cycles: store.cycles.map((c) => (c.id === cycle.id ? { ...c, ...change } : c)) });
  }
  function updateDay(day: number, change: DayEntry) {
    if (!cycle) return;
    updateCycle({ days: { ...cycle.days, [day]: { ...cycle.days[day], ...change } } });
  }
  function openDay(day: number) {
    setSelected(day);
    updateDay(day, { seen: true });
    panel.current?.focus();
  }
  function createCycle(e: React.FormEvent) {
    e.preventDefault();
    if (!store || !newStart) return;
    const c: Cycle = { id: String(Date.now()), start: newStart, variant: "", days: {} };
    save({ cycles: [...store.cycles, c], current: c.id });
    setSelected(todayIn(c) ?? 1);
    setCreating(false);
  }
  function download() {
    if (!cycle) return;
    const lines = [`Journal de 30 jours, démarré le ${longDate(dayDate(cycle.start, 1))}`, ""];
    for (const d of config.days) {
      const entry = cycle.days[d.day];
      lines.push(`Jour ${d.day} - ${d.action}${entry?.done ? " (fait)" : ""}`);
      if (entry?.note) lines.push(entry.note);
      lines.push("");
    }
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `journal-${cycle.start}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const startForm = (
    <form className="form journal-start" onSubmit={createCycle}>
      <label htmlFor="journal-start">Mon jour 1</label>
      <input id="journal-start" type="date" required value={newStart} onChange={(e) => setNewStart(e.target.value)} />
      <div className="card-actions">
        <button className="cta" type="submit">Démarrer mon journal</button>
        {cycle && (
          <button className="link-button" type="button" onClick={() => setCreating(false)}>Annuler</button>
        )}
      </div>
    </form>
  );
  const privacy = (
    <p className="notice">
      Vos notes restent dans ce navigateur, sur cet appareil. Elles ne sont pas envoyées à Alexandre et disparaissent
      si vous effacez les données du navigateur. Évitez d&apos;y écrire des informations médicales.
    </p>
  );

  if (!cycle || creating) {
    return (
      <div>
        {error && <p className="alert" role="alert">{error}</p>}
        {privacy}
        {cycle && <p>Un nouveau cycle commence avec un journal vide. Le précédent est conservé.</p>}
        {startForm}
      </div>
    );
  }

  const today = todayIn(cycle);
  const day = config.days[selected - 1];
  const entry = cycle.days[selected] ?? {};
  const doneCount = config.days.filter((d) => cycle.days[d.day]?.done).length;

  return (
    <div className="journal">
      {error && <p className="alert" role="alert">{error}</p>}
      {privacy}

      <div className="journal-settings">
        {store.cycles.length > 1 && (
          <label>
            Cycle
            <select
              value={cycle.id}
              onChange={(e) => {
                const next = store.cycles.find((c) => c.id === e.target.value)!;
                save({ ...store, current: next.id });
                setSelected(todayIn(next) ?? 1);
              }}
            >
              {store.cycles.map((c, i) => (
                <option key={c.id} value={c.id}>
                  {`Cycle ${i + 1}, dès le ${dayDate(c.start, 1).toLocaleDateString("fr-CH")}`}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          Mon jour 1
          <input type="date" value={cycle.start} onChange={(e) => e.target.value && updateCycle({ start: e.target.value })} />
        </label>
        {config.variants.length > 0 && (
          <label>
            Ma variante (facultatif)
            <select value={cycle.variant} onChange={(e) => updateCycle({ variant: e.target.value })}>
              <option value="">Non sélectionnée</option>
              {config.variants.map((v) => <option key={v}>{v}</option>)}
            </select>
          </label>
        )}
      </div>

      <section className="journal-day" ref={panel} tabIndex={-1} aria-label={`Jour ${selected}`}>
        <p className="label">
          Jour {selected} · {longDate(dayDate(cycle.start, selected))}
          {today === selected ? " · aujourd'hui" : ""}
        </p>
        <h2>{day.action}</h2>
        {day.lesson && (
          <p><Link href={`/cours/${courseSlug}/${day.lesson}`}>Ouvrir la leçon « {day.lessonTitle} »</Link></p>
        )}
        <label className="access-option">
          <input type="checkbox" checked={Boolean(entry.done)} onChange={(e) => updateDay(selected, { done: e.target.checked, seen: true })} />
          Action accomplie
        </label>
        <label className="journal-note">
          Ma note personnelle
          <textarea rows={4} value={entry.note ?? ""} onChange={(e) => updateDay(selected, { note: e.target.value, seen: true })} />
        </label>
        <div className="journal-nav">
          <button className="link-button" type="button" disabled={selected === 1} onClick={() => openDay(selected - 1)}>← Jour précédent</button>
          <button className="link-button" type="button" disabled={selected === 30} onClick={() => openDay(selected + 1)}>Jour suivant →</button>
        </div>
      </section>

      <p className="muted">{doneCount} {doneCount > 1 ? "actions accomplies" : "action accomplie"} sur 30, sans objectif à atteindre.</p>

      {config.phases.map((phase) => (
        <section key={phase.title} className="journal-phase">
          <h3>{phase.title} <small>Jours {phase.from} à {phase.to} · {phase.text}</small></h3>
          <ol>
            {config.days.slice(phase.from - 1, phase.to).map((d) => {
              const e = cycle.days[d.day];
              const state = e?.done ? "Accompli" : e?.seen ? "Consulté" : "À découvrir";
              return (
                <li key={d.day}>
                  <button
                    type="button"
                    onClick={() => openDay(d.day)}
                    aria-current={d.day === selected ? "true" : undefined}
                    className={`journal-cell${e?.done ? " done" : ""}${d.day === today ? " today" : ""}`}
                  >
                    <span className="journal-number">{d.day}<small>{shortDate(dayDate(cycle.start, d.day))}</small></span>
                    <span>{d.action}</span>
                    <small className="journal-state">{e?.done ? "✓ " : ""}{state}</small>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      ))}

      <div className="card-actions">
        <button className="link-button secondary-link" type="button" onClick={download}>Télécharger mon journal</button>
        <button
          className="link-button secondary-link"
          type="button"
          onClick={() => { setNewStart(isoDate(new Date())); setCreating(true); }}
        >
          Commencer un nouveau cycle
        </button>
      </div>
    </div>
  );
}
