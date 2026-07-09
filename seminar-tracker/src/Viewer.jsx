import React, { useEffect, useState } from "react";
import {
  ListTodo, Handshake, Users, UtensilsCrossed, BedDouble, Clock, CalendarDays,
  Wallet, Contact, Sparkles, Car, ClipboardCheck, Loader2,
} from "lucide-react";
import {
  API_URL, STATUS, STATUS_COLOR, MEETING_STATUS, MEETING_STATUS_COLOR,
  UNIT_INFO, RECURRING_CLEANING_DUTIES, fmtDate, allSeminarDates, to12h, parseField,
} from "./App.jsx";

/* This page is intentionally read-only: it fetches the same data as the main
   tracker but has no inputs, buttons, or handlers that change anything.
   Share THIS page's URL with people who should only be able to view. */

async function fetchAll() {
  if (!API_URL || !API_URL.startsWith("http")) return null;
  try {
    const res = await fetch(API_URL);
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    return null;
  }
}

function Section({ title, subtitle, children }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(20,20,30,0.04)] p-4 mb-4">
      <h3 className="font-['Space_Grotesk'] font-semibold text-[15px] text-[#1E2F4D] tracking-tight">{title}</h3>
      {subtitle && <p className="text-[12px] text-slate-500 mt-0.5 mb-2">{subtitle}</p>}
      {children}
    </div>
  );
}

function Pill({ children, tone = "neutral" }) {
  const tones = {
    neutral: "bg-slate-100 text-slate-600",
    gold: "bg-[#F0EDE6] text-[#1E2F4D]",
    green: "bg-[#E4F0E9] text-[#2F5F45]",
    amber: "bg-[#FBF0DE] text-[#8A611E]",
  };
  return <span className={`inline-block text-[11px] px-2 py-0.5 rounded-full ${tones[tone]}`}>{children}</span>;
}

function Empty({ children = "Nothing here yet." }) {
  return <p className="text-[12px] text-slate-400 italic">{children}</p>;
}

/* ---------- section renderers ---------- */

function BoardView({ tasks }) {
  return (
    <div>
      {STATUS.map((s) => {
        const items = (tasks || []).filter((t) => t.status === s);
        return (
          <div key={s} className="mb-4">
            <div className="flex items-center gap-2 mb-1.5 px-1">
              <span className="w-2 h-2 rounded-full" style={{ background: STATUS_COLOR[s].dot }} />
              <h4 className="text-[12px] font-semibold text-[#1E2F4D]">{s}</h4>
              <span className="text-[11px] text-slate-400">({items.length})</span>
            </div>
            <div className="space-y-2">
              {items.length === 0 && <Empty />}
              {items.map((t) => (
                <div key={t.id} className="bg-white rounded-xl border border-slate-200 px-3 py-2.5">
                  <p className="text-[13.5px] font-medium leading-snug">{t.title}</p>
                  <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                    <Pill>{t.category}</Pill>
                    {t.assignee && <span className="text-[10px] text-slate-400">→ {t.assignee}</span>}
                  </div>
                  {t.notes && <p className="text-[12px] text-slate-500 mt-1.5 whitespace-pre-wrap">{t.notes}</p>}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function MeetingsView({ meetings }) {
  return (
    <div>
      {MEETING_STATUS.map((s) => {
        const items = (meetings || []).filter((m) => m.status === s);
        return (
          <div key={s} className="mb-4">
            <div className="flex items-center gap-2 mb-1.5 px-1">
              <span className="w-2 h-2 rounded-full" style={{ background: MEETING_STATUS_COLOR[s].dot }} />
              <h4 className="text-[12px] font-semibold text-[#1E2F4D]">{s}</h4>
              <span className="text-[11px] text-slate-400">({items.length})</span>
            </div>
            <div className="space-y-2">
              {items.length === 0 && <Empty />}
              {items.map((m) => (
                <div key={m.id} className="bg-white rounded-xl border border-slate-200 px-3 py-2.5">
                  <p className="text-[13.5px] font-medium leading-snug">{m.title}</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {m.date ? fmtDate(new Date(`${m.date}T00:00:00`)) : "No date set"}
                    {m.time ? ` · ${to12h(m.time)}` : ""}
                  </p>
                  {(m.attendees || []).length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {m.attendees.map((a) => <Pill key={a.id} tone="gold">{a.name}</Pill>)}
                    </div>
                  )}
                  {m.minutes && <p className="text-[12px] text-slate-500 mt-1.5 whitespace-pre-wrap">{m.minutes}</p>}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function PeopleView({ facilitators }) {
  if (!facilitators || facilitators.length === 0) return <Empty />;
  return (
    <div>
      {facilitators.map((f) => (
        <Section key={f.id} title={f.name} subtitle={f.contact}>
          <div className="flex flex-wrap gap-1.5">
            {f.participants.map((p) => <Pill key={p.id} tone="gold">{p.name}</Pill>)}
            {f.participants.length === 0 && <Empty children="No participants listed." />}
          </div>
        </Section>
      ))}
    </div>
  );
}

function MealsView({ meals }) {
  if (!meals) return <Empty />;
  return (
    <div>
      <Section title="Meal Times">
        <div className="space-y-1.5">
          {(meals.schedule || []).slice().sort((a, b) => a.time.localeCompare(b.time)).map((s) => (
            <div key={s.id} className="flex items-center justify-between bg-slate-50 rounded-lg px-2 py-1.5">
              <span className="text-[12.5px] font-medium">{s.label}</span>
              <span className="text-[12px] text-slate-500">{to12h(s.time)}{s.notes ? ` — ${s.notes}` : ""}</span>
            </div>
          ))}
          {(!meals.schedule || meals.schedule.length === 0) && <Empty />}
        </div>
      </Section>

      <Section title="Dietary Restrictions" subtitle={meals.dietaryNote}>
        <div className="space-y-1.5">
          {(meals.dietary || []).map((d) => (
            <div key={d.id} className="flex items-center justify-between bg-slate-50 rounded-lg px-2 py-1.5">
              <span className="text-[12.5px] font-medium">{d.name}</span>
              <span className="text-[12px] text-slate-500">{d.restriction}</span>
            </div>
          ))}
          {(!meals.dietary || meals.dietary.length === 0) && <Empty />}
        </div>
      </Section>

      <Section title="Snacks & Drinks" subtitle={meals.fieldSnacks?.note}>
        <div className="flex flex-wrap gap-1.5">
          {(meals.fieldSnacks?.items || []).map((s) => <Pill key={s.id} tone="gold">{s.text}</Pill>)}
        </div>
      </Section>

      <Section title="Meal Support Team">
        <div className="space-y-1.5">
          {(meals.members || []).map((m) => (
            <div key={m.id} className="flex items-center justify-between bg-slate-50 rounded-lg px-2 py-1.5">
              <span className="text-[12.5px] font-medium">{m.name}</span>
              <span className="text-[12px] text-slate-500">{m.role}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Menu Reference">
        <p className="text-[11px] font-semibold text-[#2F5F45] mb-1.5">Good options</p>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {(meals.menu?.good || []).map((m) => <Pill key={m.id} tone="green">{m.text}</Pill>)}
        </div>
        <p className="text-[11px] font-semibold text-[#B5482A] mb-1.5">Avoid</p>
        <div className="flex flex-wrap gap-1.5">
          {(meals.menu?.avoid || []).map((m) => <Pill key={m.id}>{m.text}</Pill>)}
        </div>
      </Section>
    </div>
  );
}

function DormsView({ dorms }) {
  const keys = ["A", "B", "C", "D"];
  return (
    <div>
      {keys.map((k) => {
        const info = UNIT_INFO[k];
        const people = (dorms && dorms[k]) || [];
        return (
          <Section key={k} title={`Unit ${k}`} subtitle={`${info.address} · ${people.length}/${info.capacity} assigned`}>
            <div className="flex flex-wrap gap-1.5">
              {people.map((p) => <Pill key={p.id} tone="gold">{p.name}</Pill>)}
              {people.length === 0 && <Empty children="No one assigned yet." />}
            </div>
          </Section>
        );
      })}
    </div>
  );
}

function WeeklyView({ weekly }) {
  if (!weekly || weekly.length === 0) return <Empty />;
  return (
    <div>
      {weekly.map((d) => {
        const dt = new Date(d.date);
        const blocks = (d.blocks || []).slice().sort((a, b) => a.start.localeCompare(b.start));
        return (
          <Section key={d.date} title={fmtDate(dt)} subtitle={d.theme || undefined}>
            {d.note && <p className="text-[11.5px] font-medium text-[#8A611E] bg-[#FBF0DE] rounded-md px-2 py-1 mb-2">{d.note}</p>}
            <div className="space-y-1">
              {blocks.map((b) => (
                <div key={b.id} className="flex items-start gap-2 text-[12px]">
                  <span className="text-slate-400 shrink-0 w-[92px]">{to12h(b.start)}–{to12h(b.end)}</span>
                  <span className="text-[#22242A]">{b.label}{b.notes ? ` — ${b.notes}` : ""}</span>
                </div>
              ))}
              {blocks.length === 0 && <Empty children="No schedule for this day yet." />}
            </div>
          </Section>
        );
      })}
    </div>
  );
}

function CleanupView({ cleanup }) {
  return (
    <div>
      <Section title="Recurring Duties" subtitle="Happens every day (or close to it)">
        <div className="space-y-1.5">
          {RECURRING_CLEANING_DUTIES.map((d, i) => (
            <div key={i} className="flex items-center justify-between bg-slate-50 rounded-lg px-2 py-1.5">
              <span className="text-[12.5px]">{d.task}</span>
              <span className="text-[10.5px] text-slate-500">{d.who ? `${d.who} · ` : ""}{d.freq}</span>
            </div>
          ))}
        </div>
      </Section>
      {(cleanup || []).map((d) => {
        const dt = new Date(d.date);
        if (!d.notes && (!d.crew || d.crew.length === 0)) return null;
        return (
          <Section key={d.date} title={fmtDate(dt)}>
            {d.notes && <p className="text-[11.5px] font-medium text-[#8A611E] bg-[#FBF0DE] rounded-md px-2 py-1 mb-2">{d.notes}</p>}
            <div className="flex flex-wrap gap-1.5">
              {(d.crew || []).map((c) => <Pill key={c.id} tone="green">{c.name}</Pill>)}
            </div>
          </Section>
        );
      })}
    </div>
  );
}

function TransportationView({ transportation }) {
  const withRides = (transportation || []).filter((d) => (d.rides || []).length > 0);
  if (withRides.length === 0) return <Empty children="No rides scheduled yet." />;
  return (
    <div>
      {withRides.map((d) => (
        <Section key={d.date} title={fmtDate(new Date(d.date))}>
          <div className="space-y-2">
            {d.rides.map((r) => (
              <div key={r.id} className="bg-slate-50 rounded-lg px-2.5 py-2">
                <p className="text-[12.5px] font-medium">{r.driver || "No driver assigned"} · {r.time ? to12h(r.time) : ""}</p>
                <p className="text-[12px] text-slate-500">{r.from} → {r.to}</p>
                {(r.passengers || []).length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {r.passengers.map((p) => <Pill key={p.id} tone="gold">{p.name}</Pill>)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Section>
      ))}
    </div>
  );
}

function FinanceView({ finance }) {
  const requests = finance?.requests || [];
  return (
    <Section title="Reimbursement Requests" subtitle={`${requests.filter((r) => r.reimbursed).length}/${requests.length} reimbursed`}>
      <div className="space-y-1.5">
        {requests.map((r) => (
          <div key={r.id} className="flex items-center justify-between bg-slate-50 rounded-lg px-2 py-1.5">
            <div>
              <p className="text-[12.5px] font-medium">{r.name}</p>
              <p className="text-[11px] text-slate-500">{r.item}</p>
            </div>
            <div className="text-right">
              <p className="text-[12.5px] font-medium">{r.amount}</p>
              <Pill tone={r.reimbursed ? "green" : "amber"}>{r.reimbursed ? "Reimbursed" : "Pending"}</Pill>
            </div>
          </div>
        ))}
        {requests.length === 0 && <Empty />}
      </div>
    </Section>
  );
}

function TeamsView({ teams }) {
  if (!teams || teams.length === 0) return <Empty />;
  return (
    <div>
      {teams.map((t) => (
        <Section key={t.id} title={t.name} subtitle={t.poc ? `Point of contact: ${t.poc}` : undefined}>
          <div className="flex flex-wrap gap-1.5">
            {t.roster.map((p) => <Pill key={p.id} tone="gold">{p.name}</Pill>)}
            {t.roster.length === 0 && <Empty children="No roster listed." />}
          </div>
        </Section>
      ))}
    </div>
  );
}

function ConsentView({ consentForm }) {
  const submissions = consentForm?.submissions || [];
  return (
    <Section title="Consent Form Status" subtitle={`${submissions.filter((s) => s.done).length}/${submissions.length} submitted`}>
      <div className="flex flex-wrap gap-1.5">
        {submissions.map((s) => <Pill key={s.id} tone={s.done ? "green" : "amber"}>{s.name}{s.done ? " ✓" : ""}</Pill>)}
        {submissions.length === 0 && <Empty />}
      </div>
    </Section>
  );
}

/* ---------- app ---------- */

const SECTIONS = [
  { id: "board", label: "Board", icon: ListTodo },
  { id: "meetings", label: "Meetings", icon: Handshake },
  { id: "people", label: "People", icon: Users },
  { id: "meals", label: "Meals", icon: UtensilsCrossed },
  { id: "dorms", label: "Units", icon: BedDouble },
  { id: "weekly", label: "Schedule", icon: CalendarDays },
  { id: "cleanup", label: "Cleanup", icon: Sparkles },
  { id: "transport", label: "Rides", icon: Car },
  { id: "finance", label: "Finance", icon: Wallet },
  { id: "teams", label: "Teams", icon: Contact },
  { id: "consent", label: "Consent", icon: ClipboardCheck },
];

export default function Viewer() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("checking");
  const [section, setSection] = useState("board");

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const all = await fetchAll();
      if (cancelled) return;
      if (all) {
        setData({
          tasks: parseField(all.tasks, []),
          meetings: parseField(all.meetings, []),
          facilitators: parseField(all.facilitators, []),
          meals: parseField(all.meals, {}),
          dorms: parseField(all.dorms, {}),
          weekly: parseField(all.weeklySchedule, []),
          cleanup: parseField(all.cleanup, []),
          transportation: parseField(all.transportation, []),
          finance: parseField(all.finance, {}),
          teams: parseField(all.teams, []),
          consentForm: parseField(all.consentForm, {}),
        });
        setStatus("connected");
      } else {
        setStatus("offline");
      }
    };
    load();
    const interval = setInterval(load, 45000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#FAF8F4] font-['Inter'] text-[#22242A] pb-20">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap');
      `}</style>

      <div className="sticky top-0 z-20 bg-[#1E2F4D] text-white px-4 pt-4 pb-3 shadow-md">
        <h1 className="font-['Space_Grotesk'] font-bold text-[17px] tracking-tight leading-none">Seminar Site Desk</h1>
        <p className="text-[11px] text-[#AEBBD6] mt-1">View-only · Vanguard coordination · Jul 10 – Aug 2, 2026</p>
        <p className="text-[10px] mt-0.5 font-medium" style={{ color: status === "connected" ? "#8FD9A8" : "#E3A45C" }}>
          {status === "connected" && "● Live"}
          {status === "checking" && "● Connecting…"}
          {status === "offline" && "● Couldn't reach the data — showing nothing"}
        </p>
      </div>

      <div className="max-w-2xl mx-auto px-3 pt-4">
        <div className="flex gap-1.5 overflow-x-auto pb-2 mb-3 -mx-1 px-1">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => setSection(s.id)}
              className={`shrink-0 text-[11px] font-semibold px-3 py-1.5 rounded-full border ${
                section === s.id ? "bg-[#1E2F4D] text-white border-[#1E2F4D]" : "bg-white text-slate-500 border-slate-200"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {!data ? (
          <div className="flex items-center justify-center py-24 text-slate-400 gap-2">
            <Loader2 size={18} className="animate-spin" /> <span className="text-sm">Loading…</span>
          </div>
        ) : (
          <>
            {section === "board" && <BoardView tasks={data.tasks} />}
            {section === "meetings" && <MeetingsView meetings={data.meetings} />}
            {section === "people" && <PeopleView facilitators={data.facilitators} />}
            {section === "meals" && <MealsView meals={data.meals} />}
            {section === "dorms" && <DormsView dorms={data.dorms} />}
            {section === "weekly" && <WeeklyView weekly={data.weekly} />}
            {section === "cleanup" && <CleanupView cleanup={data.cleanup} />}
            {section === "transport" && <TransportationView transportation={data.transportation} />}
            {section === "finance" && <FinanceView finance={data.finance} />}
            {section === "teams" && <TeamsView teams={data.teams} />}
            {section === "consent" && <ConsentView consentForm={data.consentForm} />}
          </>
        )}
      </div>
    </div>
  );
}
