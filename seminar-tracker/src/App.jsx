import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  ListTodo, Users, UtensilsCrossed, BedDouble, Clock, CalendarDays,
  Plus, X, Trash2, ChevronDown, ChevronUp, GripVertical, Check,
  AlertCircle, Loader2, Wallet, Mail, Contact, Sparkles, Car, ClipboardCheck, ExternalLink, Handshake
} from "lucide-react";

/* ---------- constants ---------- */

export const START_DATE = new Date(2026, 6, 10); // July 10, 2026
export const END_DATE = new Date(2026, 7, 2);    // Aug 2, 2026

export const STATUS = ["To Do", "In Progress", "Holding", "Done"];
export const STATUS_COLOR = {
  "To Do": { bg: "#EEF0F3", fg: "#4A5568", dot: "#94A3B8" },
  "In Progress": { bg: "#E7ECF7", fg: "#2C4470", dot: "#2C4470" },
  "Holding": { bg: "#FBF0DE", fg: "#8A611E", dot: "#C68A2E" },
  "Done": { bg: "#E4F0E9", fg: "#2F5F45", dot: "#3F7D5C" },
};
export const MEETING_STATUS = ["Need to Meet", "Met"];
export const MEETING_STATUS_COLOR = {
  "Need to Meet": { bg: "#FBF0DE", fg: "#8A611E", dot: "#C68A2E" },
  "Met": { bg: "#E4F0E9", fg: "#2F5F45", dot: "#3F7D5C" },
};
const CATEGORIES = ["General", "Coordination", "Facilitators", "Meals", "Cleanliness", "Accommodations", "Program", "Transportation", "Medical", "Miscellaneous", "Administration"];

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}


// Generic fallback used for any seminar day that doesn't have a specific
// schedule below yet (currently July 20 – Aug 2). Fully editable per day.
const GENERIC_DAY_BLOCKS = () => ([
  { id: uid(), start: "08:00", end: "09:00", label: "Breakfast", notes: "" },
  { id: uid(), start: "09:00", end: "09:30", label: "Devotional", notes: "" },
  { id: uid(), start: "09:30", end: "12:30", label: "Study", notes: "" },
  { id: uid(), start: "12:30", end: "13:30", label: "Lunch", notes: "" },
  { id: uid(), start: "13:30", end: "18:00", label: "Study / Field", notes: "" },
  { id: uid(), start: "19:00", end: "19:30", label: "Dinner", notes: "" },
  { id: uid(), start: "19:30", end: "20:30", label: "Reflection", notes: "" },
  { id: uid(), start: "20:30", end: "22:00", label: "Back to Dorms", notes: "" },
  { id: uid(), start: "23:00", end: "23:15", label: "Lights Out", notes: "" },
]);

const blocks = (arr) => arr.map(([start, end, label]) => ({ id: uid(), start, end, label, notes: "" }));

// Transcribed from the meal/schedule sheet (photos shared July 10–19).
// Worth double-checking against the sheet — some merged-cell boundaries were interpreted.
const SCHEDULE_BY_DATE = {
  "2026-07-10": blocks([
    ["16:00", "19:00", "Arrival & Settling In"],
    ["19:00", "19:30", "Dinner"],
    ["23:00", "23:15", "Lights Out"],
  ]),
  "2026-07-11": blocks([
    ["08:00", "09:00", "Breakfast"], ["09:00", "09:30", "Devotional"],
    ["09:30", "11:00", "Welcome, Counsellor's Address, Orientation"],
    ["11:00", "11:15", "Break"], ["11:15", "12:30", "Study"],
    ["12:30", "13:30", "Lunch"], ["13:30", "15:00", "Study with Arts"],
    ["15:00", "16:00", "Physical Activity"], ["16:00", "17:00", "Study"],
    ["17:00", "17:15", "Break"], ["17:15", "18:00", "Study with Arts"],
    ["19:00", "19:30", "Dinner"], ["19:30", "20:30", "Study & Reflection"],
    ["20:30", "21:00", "Closing Devotionals"], ["21:00", "22:00", "Back to Dorms"],
    ["23:00", "23:15", "Lights Out"],
  ]),
  "2026-07-12": blocks([
    ["08:00", "09:00", "Breakfast"], ["09:00", "09:30", "Devotional"],
    ["09:30", "10:30", "Study"], ["10:30", "10:45", "Break"],
    ["10:45", "12:30", "Study"], ["12:30", "13:30", "Lunch"],
    ["13:30", "15:00", "Study with Arts"], ["15:00", "16:00", "Physical Activity"],
    ["16:00", "17:00", "Study"], ["17:00", "17:15", "Break"],
    ["17:15", "18:00", "Study with Arts"], ["19:00", "19:30", "Dinner"],
    ["19:30", "20:30", "Study & Reflection"], ["20:30", "21:00", "Closing Devotionals"],
    ["21:00", "22:00", "Back to Dorms"], ["23:00", "23:15", "Lights Out"],
  ]),
};

const FIELD_WEEKDAY = () => blocks([
  ["08:00", "09:00", "Breakfast"], ["09:00", "09:30", "Devotional"],
  ["09:30", "10:30", "Study"], ["10:30", "10:45", "Break"],
  ["10:45", "12:30", "Study / Field Prep"], ["12:30", "13:00", "Lunch"],
  ["13:00", "14:00", "Study / Field Prep"], ["14:00", "14:30", "Travel to Field"],
  ["14:30", "18:00", "Field"], ["18:00", "18:30", "*Dinner at Field"],
  ["18:30", "19:00", "Travel Back"], ["19:00", "20:30", "Collective Reflection, Closing Devotional"],
  ["20:30", "22:00", "Back to Dorms"], ["23:00", "23:15", "Lights Out"],
]);
["2026-07-13", "2026-07-14", "2026-07-15", "2026-07-16", "2026-07-17", "2026-07-18"]
  .forEach((d) => { SCHEDULE_BY_DATE[d] = FIELD_WEEKDAY(); });

SCHEDULE_BY_DATE["2026-07-19"] = blocks([
  ["08:00", "09:00", "Breakfast"], ["09:00", "09:30", "Devotional"],
  ["09:30", "10:00", "Study"], ["10:00", "12:30", "Travel to Field"],
  ["12:30", "18:00", "Field (*Lunch at Field)"], ["18:00", "18:30", "Travel Back"],
  ["19:00", "19:30", "Dinner"], ["19:30", "20:30", "Collective Reflection, Closing Devotional"],
  ["20:30", "22:00", "Back to Dorms"], ["23:00", "23:15", "Lights Out"],
]);

const scheduleForDate = (isoDate) => {
  const key = isoDate.slice(0, 10);
  return SCHEDULE_BY_DATE[key] ? SCHEDULE_BY_DATE[key] : GENERIC_DAY_BLOCKS();
};


const SEED_TASKS = () => ([
  // Done
  { id: uid(), title: "VBCL point-of-contact team set", category: "General", assignee: "Pouria, Bijan, Mrs. Niazi", notes: "Pouria is primary but limited on weekdays (full-time job). Bijan + Mrs. Niazi cover daily. Grace in and out.", status: "Done", createdAt: Date.now() },
  { id: uid(), title: "Main cook confirmed", category: "Meals", assignee: "", notes: "Main cook for the seminar has been decided.", status: "Done", createdAt: Date.now() },
  { id: uid(), title: "Breakfast setup plan resolved", category: "Meals", assignee: "Mrs. Niazi", notes: "VBCL supplies breakfast food/materials; Mrs. Niazi sets it out and clears it. No serving needed.", status: "Done", createdAt: Date.now() },
  { id: uid(), title: "Emergency transport covered", category: "General", assignee: "Grace", notes: "Grace is a certified first-aid attendant and insured to drive students to hospital if needed.", status: "Done", createdAt: Date.now() },
  // In Progress
  { id: uid(), title: "Match dorm units to participant numbers", category: "Accommodations", assignee: "Grace, Pouria", notes: "Working from Pouria's bed-count sheet to separate males/females across units.", status: "In Progress", createdAt: Date.now() },
  { id: uid(), title: "Meal coordination centralized under VBCL", category: "Meals", assignee: "Mrs. Niazi, Pouria", notes: "Per call with VBCL: Mrs. Niazi and Pouria will be the main point of coordination for all meals (breakfast, lunch, dinner, snacks) — not necessarily cooking everything themselves, but avoiding two parallel meal systems (shopping, quantities, leftovers, dietary needs all run through them). They'll draw on Shohreh and Zia to help.", status: "Done", createdAt: Date.now() },
  { id: uid(), title: "Confirm Shohreh & Zia's meal assistance role", category: "Meals", assignee: "Grace", notes: "VBCL asked Grace to confirm whether Shohreh and Zia are assisting with food. Once confirmed, Mrs. Niazi will be in touch with Grace directly.", status: "To Do", createdAt: Date.now() },
  { id: uid(), title: "Check general supplies inventory", category: "General", assignee: "Shiva", notes: "Reviewing what's already on hand vs. what needs buying.", status: "In Progress", createdAt: Date.now() },
  { id: uid(), title: "Draft participant packet: medical forms, minor consent, photo release", category: "General", assignee: "Anees", notes: "Live: \"Vanguard Seminar — Additional Participant Information and Consent Form\" — covers emergency, medical, photo/video, and parent/guardian consent for minors. Sent to participants — see the Consent Form tab.", status: "Done", createdAt: Date.now() },
  { id: uid(), title: "Select chaperones for boys' dorm", category: "Accommodations", assignee: "Grace, Nabi", notes: "Nabi suggested Army and Zia so far; likely need more coverage across 3 weeks. Follow-up call with Nabi needed.", status: "In Progress", createdAt: Date.now() },
  { id: uid(), title: "Clean up sheet access for the team", category: "General", assignee: "", notes: "Make sure everyone has access to the shared meals / dietary / accommodation sheets and knows where info lives.", status: "In Progress", createdAt: Date.now() },
  // Holding
  { id: uid(), title: "Get access to master roster / accommodation sheet", category: "Accommodations", assignee: "Grace", notes: "Waiting for Pouria to send it.", status: "Holding", createdAt: Date.now() },
  { id: uid(), title: "Plan July 10 arrival-night dinner", category: "Meals", assignee: "Carmel", notes: "Not on the schedule yet. Carmel + another lead staying overnight on the 10th will sort it out.", status: "Holding", createdAt: Date.now() },
  { id: uid(), title: "Decide overnight medical / emergency contact plan", category: "General", assignee: "", notes: "Unresolved — needs to go to the facilitators for input.", status: "Holding", createdAt: Date.now() },
  { id: uid(), title: "Give chaperones access to medical forms overnight", category: "Accommodations", assignee: "", notes: "Flagged as needed, no owner assigned yet.", status: "Holding", createdAt: Date.now() },
  { id: uid(), title: "Confirm Bijan's on-site availability", category: "General", assignee: "", notes: "Uncertain due to a foot injury.", status: "Holding", createdAt: Date.now() },
  // To Do
  { id: uid(), title: "Build laundry sign-up schedule", category: "General", assignee: "Grace", notes: "Detergent + laundry system available via the Phoebe Sale Task Force. Need a simple sign-up sheet for wash times.", status: "To Do", createdAt: Date.now() },
  { id: uid(), title: "Get dorm access codes / passwords", category: "Accommodations", assignee: "Pouria → Grace", notes: "Pouria to send codes to Grace, who relays to the team.", status: "To Do", createdAt: Date.now() },
  { id: uid(), title: "Check and restock first aid kit", category: "General", assignee: "Grace", notes: "Kit is in the garage at Anees's — check supplies once on site, purchase and get reimbursed if needed.", status: "To Do", createdAt: Date.now() },
  { id: uid(), title: "Line up several drivers for daily field return rides", category: "Transportation", assignee: "Nabih", notes: "Rides needed every day around 8pm from 3–4 field locations back to VBCL. Group is ~25 people, so this needs several drivers/vehicles. Nabih will reach out to his assistants about rides. Awaiting confirmation.", status: "Holding", createdAt: Date.now() },
  { id: uid(), title: "Message Amir & Afshin about being Drs on call; reach out to Gelareh as backup", category: "Medical", assignee: "Lais", notes: "Confirming on-call doctor coverage for the seminar. Gelareh is the backup if Amir/Afshin aren't available.", status: "Holding", createdAt: Date.now() },
]);

const SEED_MEALS = () => ({
  members: [
    { id: uid(), name: "Mrs. Niazi", role: "Meal coordination lead (VBCL) — all breakfast, lunch, dinner, snacks" },
    { id: uid(), name: "Pouria", role: "Meal coordination lead (VBCL)" },
    { id: uid(), name: "Shohreh", role: "Assisting with food (role to be confirmed)" },
    { id: uid(), name: "Zia", role: "Assisting with food (role to be confirmed)" },
  ],
  dietary: [
    { id: uid(), name: "Participant (name TBD)", restriction: "Dairy Free" },
    { id: uid(), name: "Participant (name TBD)", restriction: "Vegetarian" },
  ],
  foodList: [],
  fieldSnacks: {
    items: [
      "Fruits", "Granola bars", "Yogurt", "Cookies", "Cake / baked goods", "Juice boxes",
    ].map((text) => ({ id: uid(), text })),
    note: "Covers snacks both at VBCL and out in the field. Simple, easy plan unless VBCL flags specific requests — confirm with Mrs. Niazi / Pouria. Also: ask participants to bring their own reusable water bottle, for use at VBCL and out in the field.",
  },
  schedule: [
    { id: uid(), label: "Breakfast", time: "08:00", notes: "" },
    { id: uid(), label: "Lunch", time: "12:30", notes: "Shifts later on field days" },
    { id: uid(), label: "Dinner", time: "19:00", notes: "On field days, dinner happens at the field instead of VBCL" },
    { id: uid(), label: "Late-night snack / second dinner", time: "22:00", notes: "" },
  ],
  menu: {
    good: [
      "Breakfast: Toast and spread", "Breakfast: Cereal", "Breakfast: Eggs", "Breakfast: Fruit",
      "Lunch: Hot dogs, fries and salad", "Lunch: Coldcut sandwiches", "Lunch: Vegetable soup, bread and salad",
      "Lunch: Tomato soup, bread and salad", "Lunch: Mac n cheese and salad",
      "Dinner: Chicken nuggets, fries, and salad", "Dinner: Pasta with cream sauce, garlic bread, and salad",
      "Dinner: Pasta with tomato sauce, garlic bread, and salad", "Dinner: Tacos", "Dinner: Roast chicken, rice, and salad",
      "Snacks: Fruits", "Snacks: Granola bars", "Snacks: Yogurt", "Snacks: Cookies", "Snacks: Cake / baked goods",
    ].map((text) => ({ id: uid(), text })),
    avoid: [
      "Carb-heavy meals (potato salad, lentil rice)", "Seafood (tuna sandwiches, salmon)",
      "Meat-only options (e.g. rice and chicken + veggies)", "Too much garlic",
    ].map((text) => ({ id: uid(), text })),
  },
  dietaryNote: "Confirmed with VBCL: ALL meals can be made gluten free, vegetarian, or vegan on request.",
  plan: allSeminarDates().map((d) => ({ date: d.toISOString(), slots: [] })),
});

const rosterOf = (names) => names.map((name) => ({ id: uid(), name }));

const SEED_TEAMS = () => ([
  { id: uid(), name: "Facilitators", poc: "Tiffany", roster: rosterOf([]) },
  { id: uid(), name: "Logistics", poc: "Grace", roster: rosterOf(["Lais", "Nabih", "Armin", "Taban"]) },
  { id: uid(), name: "Meals", poc: "Shohreh, Zia", roster: rosterOf(["Shohreh", "Zia"]) },
  { id: uid(), name: "VBCL", poc: "Nabih, Anees", roster: rosterOf(["Nabih", "Anees"]) },
  { id: uid(), name: "Medical", poc: "Amir Neystani, Afshin (Drs on call)", roster: rosterOf(["Amir Neystani", "Afshin", "Gelareh (backup)"]) },
]);

export const UNIT_INFO = {
  A: { address: "5868 Main Street", capacity: 13, beds: "6 bottom bunks, 6 top bunks, 1 floor mattress", wc: true, note: "" },
  B: { address: "5866 Main Street", capacity: 6, beds: "2 bottom bunks, 2 top bunks, 2 floor mattresses", wc: true, note: "" },
  C: { address: "5856 Main Street", capacity: 0, beds: "Currently office space, no beds set up", wc: false, note: "Use only after A, B, D are at capacity" },
  D: { address: "5854 Main Street", capacity: 13, beds: "5 bottom bunks, 5 top bunks, 1 floor mattress, 2 queen beds", wc: true, note: "" },
};

// Seeded from the participant roster. Females split 6/6 across Unit A and
// Unit B (B's capacity is 6); grouped so no home "Cluster" is split across
// the two units (Cluster/DOB sheet, Jul 8) — Calgary + Winnipeg + North
// Shore + Vancouver in A, Cowichan + Edmonton + North Cowichan + the 3
// participants with no cluster on file in B. Males stay together in Unit D
// since there's only one male unit — no split needed. Unit C stays untouched.
const SEED_DORMS = () => ({
  A: rosterOf([
    "Amelia Amodeo", "Emma Yekta Sadeghi",   // Calgary
    "Hasti Saeedi-Amjad", "Teesha Pepin",     // Winnipeg
    "Carmel Mahbouhi",                        // North Shore
    "Saba Behroozi",                          // Vancouver
  ]),
  B: rosterOf([
    "Maëlle Titone",       // Cowichan
    "Alast Sadeghi",       // Edmonton
    "Kyra Marae Fletcher", // North Cowichan
    "Carmel", "Tiffany", "Hannan", // no cluster/DOB on file yet
  ]),
  C: [],
  D: rosterOf([
    "Anees", "Kian Bahador", "Justin Ardekani", "Tommaso Pan", "Aryan Meshkinnafas",
    "Bardia Kermanshahi", "Naysan Behrouzi", "Drew Erickson", "Klaus Ricardo Lozada Gruber", "Justice Bighorn",
  ]),
});



export function fmtDate(d) {
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

export function allSeminarDates() {
  const out = [];
  let cur = new Date(START_DATE);
  while (cur <= END_DATE) {
    out.push(new Date(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return out;
}

export function to12h(t) {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${String(m).padStart(2, "0")} ${period}`;
}

// Recurring cleaning duties, from the Overview tab's Cleanliness category —
// these apply every day (or close to it) rather than on specific dates.
export const RECURRING_CLEANING_DUTIES = [
  { task: "Maintenance of the main hall", who: "VBCL and participants", freq: "Every day" },
  { task: "Washing dishes after meals and snacks", who: "VBCL and participants", freq: "Every day" },
  { task: "Upkeep of the main hall kitchen", who: "VBCL", freq: "Every day" },
  { task: "Cleaning the main hall washrooms", who: "VBCL", freq: "2–3 times a week" },
  { task: "Refilling supplies at the main hall washrooms", who: "VBCL", freq: "Every day" },
  { task: "Maintenance and cleanliness of the prayer room", who: "", freq: "Every day" },
  { task: "Maintenance and cleanliness of the dorms", who: "Participants", freq: "Every day" },
];

// Specific one-off cleaning days, from the Daily Tasks calendar grid
// (screenshots, Jul 8). Everything else defaults to no note.
const CLEANUP_NOTES_BY_DATE = {
  "2026-07-11": "Setting up the dorms and settling in",
  "2026-07-13": "Deep cleaning of the washrooms in the main hall",
  "2026-07-15": "Deep cleaning of the washrooms in the main hall",
  "2026-07-16": "GROUP A: laundry day for participants, cleaning the dorm bathrooms and living space",
  "2026-07-17": "GROUP B: laundry day for participants, cleaning the dorm bathrooms and living space",
  "2026-07-19": "Deep cleaning of the washrooms in the main hall",
  "2026-07-21": "Deep cleaning of the washrooms in the main hall",
  "2026-07-23": "GROUP A: laundry day for participants, cleaning the dorm bathrooms and living space",
  "2026-07-24": "GROUP B: laundry day for participants, cleaning the dorm bathrooms and living space",
  "2026-07-25": "Deep cleaning of the washrooms in the main hall",
  "2026-07-28": "Deep cleaning of the washrooms in the main hall",
  "2026-07-30": "Deep cleaning of the washrooms in the main hall",
  "2026-07-31": "GROUP A: laundry day for participants, cleaning the dorm bathrooms and living space",
  "2026-08-01": "GROUP B: laundry day for participants, cleaning the dorm bathrooms and living space",
  "2026-08-02": "Deep cleaning of every space: main hall, washrooms, dorms, kitchen, prayer room — packing and getting ready to leave",
};

const SEED_CLEANUP = () =>
  allSeminarDates().map((d) => {
    const iso = d.toISOString().slice(0, 10);
    return { date: d.toISOString(), crew: [], notes: CLEANUP_NOTES_BY_DATE[iso] || "" };
  });

/* ---------- storage helpers ----------
   This tracker syncs through a free Google Sheet instead of Claude's
   built-in artifact storage, so nobody needs a Claude account to view
   or use it — it's just a normal webpage talking to a normal API.
   Paste your deployed Google Apps Script Web App URL below. */

export const API_URL = "https://script.google.com/macros/s/AKfycbxeUnCSyH3XaAMg2D5Sgx5N_NhtV6gjX89MNvKJAfZlO0Nfmpk9r982W8ObJSYOj8lM/exec";

const isConfigured = () => typeof API_URL === "string" && API_URL.startsWith("http");

/* ---------- live planning-sheet sync ----------
   Separate from the storage backend above. This points at a SECOND Apps
   Script — deployed from inside the team's actual planning spreadsheet
   (source-sheet-reader.gs) — which returns each tab's raw rows. The
   functions below turn those raw rows into tracker data and merge them in.
   Paste that script's deployed URL below once you have it. */

const SOURCE_URL = "PASTE_YOUR_SOURCE_SHEET_SCRIPT_URL_HERE";

const isSourceConfigured = () => typeof SOURCE_URL === "string" && SOURCE_URL.startsWith("http");

async function fetchSource() {
  if (!isSourceConfigured()) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(SOURCE_URL, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    clearTimeout(timer);
    return null;
  }
}

const OVERVIEW_CATEGORY_MAP = [
  { match: /coordination/i, category: "Coordination" },
  { match: /meal/i, category: "Meals" },
  { match: /clean/i, category: "Cleanliness" },
  { match: /accom/i, category: "Accommodations" },
  { match: /ride/i, category: "Transportation" },
  { match: /admin/i, category: "Administration" },
  { match: /misc/i, category: "Miscellaneous" },
];
function mapOverviewCategory(raw) {
  const found = OVERVIEW_CATEGORY_MAP.find(({ match }) => match.test(raw || ""));
  return found ? found.category : "General";
}

// Overview tab (Category / Tasks / Frequency / Who) -> Board tasks.
// Category forward-fills down blank cells, same as the sheet's own merged look.
function mapOverviewToTasks(rows) {
  if (!rows || rows.length < 2) return [];
  let currentCategory = "";
  const out = [];
  for (let i = 1; i < rows.length; i++) {
    const [catCell, taskCell, freqCell, whoCell] = rows[i] || [];
    if (catCell && String(catCell).trim()) currentCategory = String(catCell).trim();
    const title = (taskCell || "").toString().trim();
    if (!title) continue;
    out.push({
      sourceKey: `overview:${currentCategory.toLowerCase()}:${title.toLowerCase()}`,
      title,
      category: mapOverviewCategory(currentCategory),
      assignee: (whoCell || "").toString().trim(),
      notes: (freqCell || "").toString().trim(),
    });
  }
  return out;
}

// "Logistical support needed" tab -> one follow-up task per participant question.
function mapSupportToTasks(rows) {
  if (!rows || rows.length < 2) return [];
  const out = [];
  for (let i = 1; i < rows.length; i++) {
    const [nameCell, textCell] = rows[i] || [];
    const name = (nameCell || "").toString().trim();
    const text = (textCell || "").toString().trim();
    if (!name || !text) continue;
    out.push({
      sourceKey: `support:${name.toLowerCase()}`,
      title: `Follow up: ${name}'s logistics questions`,
      category: "Coordination",
      assignee: "",
      notes: text,
    });
  }
  return out;
}

// Merge sheet-sourced tasks into the Board: matches by sourceKey so status/id
// survive re-syncs, refreshes title/category/assignee/notes from the sheet,
// adds brand-new rows, and never deletes tasks that later disappear from the
// sheet (including hand-written tasks with no sourceKey at all).
function mergeSourcedTasks(currentTasks, sourcedTasks) {
  const bySourceKey = {};
  (currentTasks || []).forEach((t) => { if (t.sourceKey) bySourceKey[t.sourceKey] = t; });
  const untouched = (currentTasks || []).filter((t) => !t.sourceKey);
  const merged = sourcedTasks.map((s) => {
    const existing = bySourceKey[s.sourceKey];
    if (existing) return { ...existing, title: s.title, category: s.category, assignee: s.assignee, notes: s.notes };
    return { id: uid(), ...s, status: "To Do", createdAt: Date.now() };
  });
  return [...untouched, ...merged];
}

// Participant roster tab -> dorm placement + dietary notes.
// Respects an explicit Unit column (A/B/C/D) if filled in on the sheet;
// otherwise falls back to one unit per gender (Female -> A, Male -> D).
function mapRoster(rows) {
  if (!rows || rows.length < 2) return { placements: [], dietary: [] };
  const header = (rows[0] || []).map((h) => (h || "").toString().trim().toLowerCase());
  const findCol = (label) => header.findIndex((h) => h.includes(label));
  const nameIdx = findCol("name");
  const genderIdx = findCol("gender");
  const dietaryIdx = findCol("diet");
  const unitIdx = findCol("unit");
  const placements = [];
  const dietary = [];
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i] || [];
    const name = (row[nameIdx] || "").toString().trim();
    if (!name) continue;
    const gender = (row[genderIdx] || "").toString().trim().toLowerCase();
    const explicitUnit = unitIdx >= 0 ? (row[unitIdx] || "").toString().trim().toUpperCase() : "";
    const unit = ["A", "B", "C", "D"].includes(explicitUnit)
      ? explicitUnit
      : gender.startsWith("f") ? "A" : gender.startsWith("m") ? "D" : "";
    if (unit) placements.push({ name, unit });
    const dietRaw = dietaryIdx >= 0 ? (row[dietaryIdx] || "").toString().trim() : "";
    if (dietRaw) dietary.push({ name, restriction: dietRaw });
  }
  return { placements, dietary };
}

function applyRosterPlacements(currentDorms, placements) {
  const next = {
    A: [...(currentDorms.A || [])], B: [...(currentDorms.B || [])],
    C: [...(currentDorms.C || [])], D: [...(currentDorms.D || [])],
  };
  placements.forEach(({ name, unit }) => {
    ["A", "B", "C", "D"].forEach((k) => { next[k] = next[k].filter((p) => p.name !== name); });
    next[unit].push({ id: uid(), name });
  });
  return next;
}

function mergeDietary(currentDietary, incoming) {
  const byName = {};
  (currentDietary || []).forEach((d) => { byName[d.name.toLowerCase()] = d; });
  incoming.forEach(({ name, restriction }) => {
    const key = name.toLowerCase();
    byName[key] = byName[key] ? { ...byName[key], restriction } : { id: uid(), name, restriction };
  });
  return Object.values(byName);
}

function parseTimeToHHMM(raw) {
  const m = (raw || "").toString().match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!m) return null;
  let h = parseInt(m[1], 10);
  const min = m[2];
  const ap = (m[3] || "").toUpperCase();
  if (ap === "PM" && h < 12) h += 12;
  if (ap === "AM" && h === 12) h = 0;
  return `${String(h).padStart(2, "0")}:${min}`;
}

const MEAL_SECTION_HEADERS = {
  "list of meal suggestions": "good",
  "sides": "good",
  "drinks": "good",
  "snacks (late night snack and second dinner)": "good",
  "some things to avoid:": "avoid",
};

// Meal suggestions tab -> meal times + good/avoid reference lists.
// The sheet has no per-meal-type grouping for the suggestion items (unlike
// the hand-curated list already in the tracker), so these come through flat.
function mapMealSuggestions(rows) {
  const schedule = [];
  const good = [];
  const avoid = [];
  let section = null;
  (rows || []).forEach((row) => {
    const [a, b, c] = row || [];
    const aText = (a || "").toString().trim();
    const bText = (b || "").toString().trim();
    const cText = (c || "").toString().trim();
    if (bText && cText) schedule.push({ label: bText, timeRaw: cText });
    const key = aText.toLowerCase();
    if (key && MEAL_SECTION_HEADERS[key]) { section = MEAL_SECTION_HEADERS[key]; return; }
    if (aText && section) (section === "avoid" ? avoid : good).push(aText);
  });
  return { schedule, good, avoid };
}

function mergeMealSchedule(current, incoming) {
  const byLabel = {};
  (current || []).forEach((s) => { byLabel[s.label.toLowerCase()] = s; });
  incoming.forEach(({ label, timeRaw }) => {
    const parsed = parseTimeToHHMM(timeRaw);
    const key = label.toLowerCase();
    const existing = byLabel[key];
    byLabel[key] = existing
      ? { ...existing, time: parsed || existing.time, notes: parsed ? existing.notes : timeRaw }
      : { id: uid(), label, time: parsed || "12:00", notes: parsed ? "" : timeRaw };
  });
  return Object.values(byLabel);
}

// Additive rather than a full overwrite: new suggestion/avoid items from the
// sheet get added, but nothing already in the tracker's lists gets removed.
function mergeMenuList(current, incomingTexts) {
  const existingTexts = new Set((current || []).map((m) => m.text.toLowerCase()));
  const additions = incomingTexts.filter((t) => !existingTexts.has(t.toLowerCase())).map((t) => ({ id: uid(), text: t }));
  return [...(current || []), ...additions];
}

function toIsoDateGuess(cell) {
  if (!cell) return null;
  const s = cell.toString().trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (/[A-Za-z]+ \d{1,2},? \d{4}/.test(s)) {
    const d = new Date(s);
    if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  }
  return null;
}

const KNOWN_RECURRING_LABELS = new Set([
  "setting up brakfast", "setting up breakfast", "clearing up after breakfast",
  "setting up snacks", "checking and refilling washroom supplies",
  "lunch prep and set up, and clean up after", "setting up snacks to go to field",
  "rides to the field", "overall maintenance and cleanliness of the mainhall",
  "rides back", "dinner and cleaning up after",
]);

// Daily Tasks grid -> per-date notes only (the recurring hour-by-hour rows are
// filtered out since the tracker already has a more detailed hand-built
// schedule per day; only the one-off notes like "deep cleaning" or
// "GROUP A: laundry day" get pulled in, attached to that date's note field).
function mapDailyGridToNotes(rows) {
  if (!rows || rows.length < 2) return {};
  let headerRowIdx = -1;
  let dateCols = {};
  for (let r = 0; r < Math.min(rows.length, 4); r++) {
    const row = rows[r] || [];
    const found = {};
    let count = 0;
    row.forEach((cell, c) => {
      const iso = toIsoDateGuess(cell);
      if (iso) { found[c] = iso; count++; }
    });
    if (count >= 3) { headerRowIdx = r; dateCols = found; break; }
  }
  if (headerRowIdx === -1) return {};
  const notesByDate = {};
  for (let r = headerRowIdx + 1; r < rows.length; r++) {
    const row = rows[r] || [];
    Object.entries(dateCols).forEach(([c, iso]) => {
      const text = (row[c] || "").toString().trim();
      if (!text || KNOWN_RECURRING_LABELS.has(text.toLowerCase())) return;
      if (!notesByDate[iso]) notesByDate[iso] = [];
      if (!notesByDate[iso].includes(text)) notesByDate[iso].push(text);
    });
  }
  const out = {};
  Object.entries(notesByDate).forEach(([iso, arr]) => { out[iso] = arr.join(" · "); });
  return out;
}

function mergeWeeklyNotes(weekly, notesByDate) {
  return (weekly || []).map((d) => {
    const iso = d.date.slice(0, 10);
    const note = notesByDate[iso];
    return note === undefined ? d : { ...d, note };
  });
}


export function parseField(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

async function fetchAll() {
  if (!isConfigured()) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(API_URL, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    clearTimeout(timer);
    return null;
  }
}

async function saveKey(key, value) {
  if (!isConfigured()) return false;
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      // text/plain avoids a CORS preflight request, which Apps Script doesn't handle
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ key, value: JSON.stringify(value) }),
    });
    return res.ok;
  } catch (e) {
    return false;
  }
}

function useDebouncedSave(key, value, ready, onStatus, delay = 700) {
  const timer = useRef(null);
  useEffect(() => {
    if (!ready) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const ok = await saveKey(key, value);
      if (onStatus) onStatus(ok);
    }, delay);
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, ready]);
}

/* ---------- small UI atoms ---------- */

function Field({ value, onChange, placeholder, type = "text", className = "" }) {
  return (
    <input
      type={type}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={`bg-transparent outline-none border-b border-transparent focus:border-[#C89B3C] text-[13px] py-0.5 w-full placeholder:text-slate-400 ${className}`}
    />
  );
}

function IconBtn({ onClick, children, title, danger }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`shrink-0 grid place-items-center w-7 h-7 rounded-full transition-colors ${
        danger ? "text-[#B5482A] hover:bg-[#F7E7E1]" : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
      }`}
    >
      {children}
    </button>
  );
}

function SectionCard({ title, subtitle, children, right }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(20,20,30,0.04)] p-4 mb-4">
      <div className="flex items-start justify-between mb-3 gap-2">
        <div>
          <h3 className="font-['Space_Grotesk'] font-semibold text-[15px] text-[#1E2F4D] tracking-tight">{title}</h3>
          {subtitle && <p className="text-[12px] text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        {right}
      </div>
      {children}
    </div>
  );
}

function AddRow({ onAdd, placeholder = "Add..." }) {
  const [val, setVal] = useState("");
  const submit = () => {
    if (val.trim()) {
      onAdd(val.trim());
      setVal("");
    }
  };
  return (
    <div className="flex items-center gap-2 mt-2 pt-2 border-t border-dashed border-slate-200">
      <Plus size={14} className="text-[#C89B3C] shrink-0" />
      <input
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
        placeholder={placeholder}
        className="flex-1 text-[13px] outline-none bg-transparent placeholder:text-slate-400 py-1"
      />
      {val.trim() && (
        <button onClick={submit} className="text-[11px] font-medium text-[#1E2F4D] bg-[#F0EDE6] px-2 py-1 rounded-md">
          Add
        </button>
      )}
    </div>
  );
}

/* ================= APP ================= */

export default function App() {
  const [ready, setReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState(isConfigured() ? "checking" : "not-configured");
  const [tab, setTab] = useState("board");

  const [tasks, setTasks] = useState(() => SEED_TASKS());
  const [facilitators, setFacilitators] = useState([]);
  const [meals, setMeals] = useState(() => SEED_MEALS());
  const [dorms, setDorms] = useState(() => SEED_DORMS());
  const [weekly, setWeekly] = useState(() =>
    allSeminarDates().map((d) => {
      const iso = d.toISOString();
      return { date: iso, theme: "", note: "", blocks: scheduleForDate(iso) };
    })
  );
  const [selectedDay, setSelectedDay] = useState(0);
  const [finance, setFinance] = useState({ requests: [] });
  const [teams, setTeams] = useState(() => SEED_TEAMS());
  const [cleanup, setCleanup] = useState(() => SEED_CLEANUP());
  const [transportation, setTransportation] = useState(() =>
    allSeminarDates().map((d) => ({ date: d.toISOString(), rides: [] }))
  );
  const [consentForm, setConsentForm] = useState({ submissions: [] });
  const [meetings, setMeetings] = useState([]);
  const [sourceSyncStatus, setSourceSyncStatus] = useState(isSourceConfigured() ? "checking" : "not-configured");
  const [sourceSyncedAt, setSourceSyncedAt] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const loadOnce = async () => {
      const all = await fetchAll();
      if (cancelled) return;
      if (all) {
        if (all.tasks) setTasks(parseField(all.tasks, []));
        if (all.facilitators) setFacilitators(parseField(all.facilitators, []));
        if (all.meals) setMeals(parseField(all.meals, {}));
        if (all.dorms) {
          const savedDorms = parseField(all.dorms, {});
          const someoneAssigned = Object.values(savedDorms).some((arr) => Array.isArray(arr) && arr.length > 0);
          setDorms(someoneAssigned ? savedDorms : SEED_DORMS());
        }
        if (all.weeklySchedule) setWeekly(parseField(all.weeklySchedule, []));
        if (all.finance) setFinance(parseField(all.finance, {}));
        if (all.teams) setTeams(parseField(all.teams, []));
        if (all.cleanup) {
          const savedCleanup = parseField(all.cleanup, []);
          const hasContent = Array.isArray(savedCleanup) && savedCleanup.some((d) => (d.crew && d.crew.length > 0) || (d.notes && d.notes.trim()));
          setCleanup(hasContent ? savedCleanup : SEED_CLEANUP());
        }
        if (all.transportation) setTransportation(parseField(all.transportation, []));
        if (all.consentForm) setConsentForm(parseField(all.consentForm, {}));
        if (all.meetings) setMeetings(parseField(all.meetings, []));
        setSyncStatus("connected");
      } else if (isConfigured()) {
        setSyncStatus("offline");
      }
      setReady(true);
    };
    loadOnce();
    // Poll every 45s so open tabs pick up changes made by teammates elsewhere.
    const interval = setInterval(loadOnce, 45000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  // Live planning-sheet sync — separate from the primary storage backend above.
  // Gated on `ready` so it always merges onto freshly-hydrated state rather
  // than racing the initial load.
  useEffect(() => {
    if (!ready || !isSourceConfigured()) return;
    let cancelled = false;
    const syncFromSource = async () => {
      const src = await fetchSource();
      if (cancelled) return;
      if (!src) {
        setSourceSyncStatus("offline");
        return;
      }

      const sourcedTasks = [...mapOverviewToTasks(src.overview), ...mapSupportToTasks(src.support)];
      if (sourcedTasks.length) setTasks((prev) => mergeSourcedTasks(prev, sourcedTasks));

      const { placements, dietary } = mapRoster(src.roster);
      if (placements.length) setDorms((prev) => applyRosterPlacements(prev, placements));
      if (dietary.length) setMeals((prev) => ({ ...prev, dietary: mergeDietary(prev.dietary, dietary) }));

      const { schedule, good, avoid } = mapMealSuggestions(src.mealSuggestions);
      if (schedule.length || good.length || avoid.length) {
        setMeals((prev) => ({
          ...prev,
          schedule: schedule.length ? mergeMealSchedule(prev.schedule, schedule) : prev.schedule,
          menu: {
            good: good.length ? mergeMenuList(prev.menu?.good, good) : prev.menu?.good || [],
            avoid: avoid.length ? mergeMenuList(prev.menu?.avoid, avoid) : prev.menu?.avoid || [],
          },
        }));
      }

      const notesByDate = mapDailyGridToNotes(src.dailyTasks);
      if (Object.keys(notesByDate).length) setWeekly((prev) => mergeWeeklyNotes(prev, notesByDate));

      setSourceSyncStatus("connected");
      setSourceSyncedAt(new Date());
    };
    syncFromSource();
    const interval = setInterval(syncFromSource, 45000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [ready]);

  const markStatus = (ok) => setSyncStatus(ok ? "connected" : "offline");

  useDebouncedSave("tasks", tasks, ready, markStatus);
  useDebouncedSave("facilitators", facilitators, ready, markStatus);
  useDebouncedSave("meals", meals, ready, markStatus);
  useDebouncedSave("dorms", dorms, ready, markStatus);
  useDebouncedSave("weeklySchedule", weekly, ready, markStatus);
  useDebouncedSave("finance", finance, ready, markStatus);
  useDebouncedSave("teams", teams, ready, markStatus);
  useDebouncedSave("cleanup", cleanup, ready, markStatus);
  useDebouncedSave("transportation", transportation, ready, markStatus);
  useDebouncedSave("consentForm", consentForm, ready, markStatus);
  useDebouncedSave("meetings", meetings, ready, markStatus);

  const today = new Date();
  const totalDays = Math.round((END_DATE - START_DATE) / 86400000) + 1;
  const dayIndex = Math.round((today.setHours(0,0,0,0), new Date(today) - START_DATE) / 86400000) + 1;
  let dayStatus = null;
  if (dayIndex >= 1 && dayIndex <= totalDays) dayStatus = `Day ${dayIndex} of ${totalDays}`;
  else if (dayIndex < 1) dayStatus = `Starts in ${1 - dayIndex} day${1 - dayIndex === 1 ? "" : "s"}`;
  else dayStatus = "Seminar complete";

  const tabs = [
    { id: "board", label: "Board", icon: ListTodo },
    { id: "consent", label: "Consent", icon: ClipboardCheck },
    { id: "people", label: "People", icon: Users },
    { id: "meals", label: "Meals", icon: UtensilsCrossed },
    { id: "dorms", label: "Units", icon: BedDouble },
    { id: "daily", label: "Daily", icon: Clock },
    { id: "weekly", label: "Weekly", icon: CalendarDays },
    { id: "finance", label: "Finance", icon: Wallet },
    { id: "teams", label: "Teams", icon: Contact },
    { id: "cleanup", label: "Cleanup", icon: Sparkles },
    { id: "transport", label: "Rides", icon: Car },
    { id: "meetings", label: "Meetings", icon: Handshake },
  ];

  return (
    <div className="min-h-screen w-full bg-[#FAF8F4] font-['Inter'] text-[#22242A] pb-20">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap');
        * { -webkit-tap-highlight-color: transparent; }
        input[type="time"]::-webkit-calendar-picker-indicator { opacity: 0.5; }
      `}</style>

      {/* header */}
      <div className="sticky top-0 z-20 bg-[#1E2F4D] text-white px-4 pt-4 pb-3 shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-['Space_Grotesk'] font-bold text-[17px] tracking-tight leading-none">Seminar Site Desk</h1>
            <p className="text-[11px] text-[#AEBBD6] mt-1">Vanguard coordination · Jul 10 – Aug 2, 2026</p>
            <p
              className="text-[10px] mt-0.5 font-medium"
              style={{
                color:
                  syncStatus === "connected" ? "#8FD9A8" :
                  syncStatus === "checking" ? "#AEBBD6" : "#E3A45C",
              }}
            >
              {syncStatus === "connected" && "● Synced — everyone sees the same data"}
              {syncStatus === "checking" && "● Connecting…"}
              {syncStatus === "offline" && "● Not synced right now — changes stay on this device"}
              {syncStatus === "not-configured" && "● Sync not set up yet — ask Grace"}
            </p>
            {isSourceConfigured() && (
              <p
                className="text-[10px] mt-0.5 font-medium"
                style={{
                  color:
                    sourceSyncStatus === "connected" ? "#8FD9A8" :
                    sourceSyncStatus === "checking" ? "#AEBBD6" : "#E3A45C",
                }}
              >
                {sourceSyncStatus === "connected" &&
                  `● Planning sheet last pulled ${sourceSyncedAt ? sourceSyncedAt.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : ""}`}
                {sourceSyncStatus === "checking" && "● Pulling from planning sheet…"}
                {sourceSyncStatus === "offline" && "● Couldn't reach the planning sheet"}
              </p>
            )}
          </div>
          <div className="text-right">
            <div className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#C89B3C] text-[#1E2F4D]">
              {dayStatus}
            </div>
          </div>
        </div>
        {/* progress bar */}
        <div className="mt-3 h-1.5 rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full bg-[#C89B3C] rounded-full transition-all"
            style={{ width: `${Math.min(100, Math.max(0, ((dayIndex - 1) / totalDays) * 100))}%` }}
          />
        </div>
      </div>

      {!ready ? (
        <div className="flex items-center justify-center py-24 text-slate-400 gap-2">
          <Loader2 size={18} className="animate-spin" /> <span className="text-sm">Loading tracker…</span>
        </div>
      ) : (
        <div className="max-w-2xl mx-auto px-3 pt-4">
          {tab === "board" && <BoardTab tasks={tasks} setTasks={setTasks} />}
          {tab === "consent" && <ConsentFormTab consentForm={consentForm} setConsentForm={setConsentForm} />}
          {tab === "people" && <PeopleTab facilitators={facilitators} setFacilitators={setFacilitators} />}
          {tab === "meals" && <MealsTab meals={meals} setMeals={setMeals} />}
          {tab === "dorms" && <DormsTab dorms={dorms} setDorms={setDorms} />}
          {tab === "daily" && (
            <DailyTab weekly={weekly} setWeekly={setWeekly} selectedDay={selectedDay} setSelectedDay={setSelectedDay} />
          )}
          {tab === "weekly" && <WeeklyTab weekly={weekly} setWeekly={setWeekly} />}
          {tab === "finance" && <FinancialTab finance={finance} setFinance={setFinance} />}
          {tab === "teams" && <TeamsTab teams={teams} setTeams={setTeams} />}
          {tab === "cleanup" && <CleanupTab cleanup={cleanup} setCleanup={setCleanup} />}
          {tab === "transport" && <TransportationTab transportation={transportation} setTransportation={setTransportation} />}
          {tab === "meetings" && <MeetingsTab meetings={meetings} setMeetings={setMeetings} />}
        </div>
      )}

      {/* bottom nav */}
      <div className="fixed bottom-0 left-0 right-0 z-20 bg-white border-t border-slate-200 flex justify-around items-stretch px-1 pt-1 pb-[calc(env(safe-area-inset-bottom)+4px)]">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl transition-colors"
            >
              <Icon size={19} strokeWidth={active ? 2.4 : 1.8} color={active ? "#1E2F4D" : "#9AA3B2"} />
              <span className={`text-[10px] ${active ? "text-[#1E2F4D] font-semibold" : "text-slate-400"}`}>{t.label}</span>
              {active && <span className="w-4 h-0.5 rounded-full bg-[#C89B3C] mt-0.5" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ================= BOARD TAB ================= */

function BoardTab({ tasks, setTasks }) {
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("All");

  const addTask = (t) => setTasks((prev) => [...prev, t]);
  const updateTask = (id, patch) => setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  const removeTask = (id) => setTasks((prev) => prev.filter((t) => t.id !== id));

  const filtered = filter === "All" ? tasks : tasks.filter((t) => t.category === filter);

  const counts = STATUS.reduce((acc, s) => {
    acc[s] = filtered.filter((t) => t.status === s).length;
    return acc;
  }, {});

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-['Space_Grotesk'] font-semibold text-[16px] text-[#1E2F4D]">Task Board</h2>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-1 text-[12px] font-semibold bg-[#1E2F4D] text-white px-3 py-1.5 rounded-full"
        >
          <Plus size={14} /> New task
        </button>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-2 mb-2 -mx-1 px-1">
        {["All", ...CATEGORIES].map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`shrink-0 text-[11px] px-2.5 py-1 rounded-full border ${
              filter === c ? "bg-[#1E2F4D] text-white border-[#1E2F4D]" : "bg-white text-slate-500 border-slate-200"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {showForm && (
        <NewTaskForm
          onCancel={() => setShowForm(false)}
          onSubmit={(t) => {
            addTask(t);
            setShowForm(false);
          }}
        />
      )}

      <div className="space-y-4 mt-2">
        {STATUS.map((s) => (
          <div key={s}>
            <div className="flex items-center gap-2 mb-1.5 px-1">
              <span className="w-2 h-2 rounded-full" style={{ background: STATUS_COLOR[s].dot }} />
              <h4 className="text-[12px] font-semibold text-[#1E2F4D]">{s}</h4>
              <span className="text-[11px] text-slate-400">({counts[s] || 0})</span>
            </div>
            <div className="space-y-2">
              {filtered.filter((t) => t.status === s).length === 0 && (
                <p className="text-[12px] text-slate-400 italic px-1 pb-1">Nothing here.</p>
              )}
              {filtered
                .filter((t) => t.status === s)
                .map((t) => (
                  <TaskCard key={t.id} task={t} onUpdate={updateTask} onRemove={removeTask} />
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NewTaskForm({ onSubmit, onCancel }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("General");
  const [assignee, setAssignee] = useState("");
  const [notes, setNotes] = useState("");

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-3 mb-3">
      <input
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Task title"
        className="w-full text-[14px] font-medium outline-none placeholder:text-slate-400 mb-2"
      />
      <div className="flex gap-2 mb-2">
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="text-[12px] border border-slate-200 rounded-lg px-2 py-1.5 bg-slate-50 flex-1"
        >
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <input
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
          placeholder="Assigned to"
          className="text-[12px] border border-slate-200 rounded-lg px-2 py-1.5 bg-slate-50 flex-1"
        />
      </div>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Notes (optional)"
        rows={2}
        className="w-full text-[12px] border border-slate-200 rounded-lg px-2 py-1.5 bg-slate-50 mb-2 outline-none"
      />
      <div className="flex justify-end gap-2">
        <button onClick={onCancel} className="text-[12px] px-3 py-1.5 text-slate-500">Cancel</button>
        <button
          disabled={!title.trim()}
          onClick={() =>
            onSubmit({ id: uid(), title: title.trim(), category, assignee, notes, status: "To Do", createdAt: Date.now() })
          }
          className="text-[12px] font-semibold px-3 py-1.5 rounded-full bg-[#C89B3C] text-[#1E2F4D] disabled:opacity-40"
        >
          Add to board
        </button>
      </div>
    </div>
  );
}

function TaskCard({ task, onUpdate, onRemove }) {
  const [open, setOpen] = useState(false);
  const c = STATUS_COLOR[task.status];
  return (
    <div className="bg-white rounded-xl border border-slate-200 px-3 py-2.5">
      <div className="flex items-start justify-between gap-2">
        <button className="text-left flex-1" onClick={() => setOpen((o) => !o)}>
          <p className="text-[13.5px] font-medium leading-snug">{task.title}</p>
          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500">{task.category}</span>
            {task.assignee && <span className="text-[10px] text-slate-400">→ {task.assignee}</span>}
          </div>
        </button>
        <IconBtn onClick={() => onRemove(task.id)} danger title="Delete task">
          <Trash2 size={13} />
        </IconBtn>
      </div>

      {open && (
        <div className="mt-2 pt-2 border-t border-slate-100">
          {task.notes && <p className="text-[12px] text-slate-500 mb-2 whitespace-pre-wrap">{task.notes}</p>}
          <div className="flex flex-wrap gap-1.5">
            {STATUS.map((s) => (
              <button
                key={s}
                onClick={() => onUpdate(task.id, { status: s })}
                className="text-[11px] px-2 py-1 rounded-full font-medium"
                style={{
                  background: s === task.status ? STATUS_COLOR[s].dot : "#F1F1EF",
                  color: s === task.status ? "#fff" : "#7A7A78",
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= MEETINGS TAB ================= */

function MeetingsTab({ meetings, setMeetings }) {
  const [showForm, setShowForm] = useState(false);

  const addMeeting = (m) => setMeetings((prev) => [...prev, m]);
  const updateMeeting = (id, patch) => setMeetings((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  const removeMeeting = (id) => setMeetings((prev) => prev.filter((m) => m.id !== id));
  const addAttendee = (id, name) =>
    setMeetings((prev) =>
      prev.map((m) => (m.id === id ? { ...m, attendees: [...m.attendees, { id: uid(), name }] } : m))
    );
  const removeAttendee = (id, aid) =>
    setMeetings((prev) =>
      prev.map((m) => (m.id === id ? { ...m, attendees: m.attendees.filter((a) => a.id !== aid) } : m))
    );

  const counts = MEETING_STATUS.reduce((acc, s) => {
    acc[s] = meetings.filter((m) => m.status === s).length;
    return acc;
  }, {});

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-['Space_Grotesk'] font-semibold text-[16px] text-[#1E2F4D]">Meetings</h2>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-1 text-[12px] font-semibold bg-[#1E2F4D] text-white px-3 py-1.5 rounded-full"
        >
          <Plus size={14} /> New meeting
        </button>
      </div>
      <p className="text-[12px] text-slate-500 mb-3">Who you still need to meet with, and minutes once you have.</p>

      {showForm && (
        <NewMeetingForm
          onCancel={() => setShowForm(false)}
          onSubmit={(m) => {
            addMeeting(m);
            setShowForm(false);
          }}
        />
      )}

      <div className="space-y-4 mt-2">
        {MEETING_STATUS.map((s) => (
          <div key={s}>
            <div className="flex items-center gap-2 mb-1.5 px-1">
              <span className="w-2 h-2 rounded-full" style={{ background: MEETING_STATUS_COLOR[s].dot }} />
              <h4 className="text-[12px] font-semibold text-[#1E2F4D]">{s}</h4>
              <span className="text-[11px] text-slate-400">({counts[s] || 0})</span>
            </div>
            <div className="space-y-2">
              {meetings.filter((m) => m.status === s).length === 0 && (
                <p className="text-[12px] text-slate-400 italic px-1 pb-1">Nothing here.</p>
              )}
              {meetings
                .filter((m) => m.status === s)
                .map((m) => (
                  <MeetingCard
                    key={m.id}
                    meeting={m}
                    onUpdate={updateMeeting}
                    onRemove={removeMeeting}
                    onAddAttendee={addAttendee}
                    onRemoveAttendee={removeAttendee}
                  />
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NewMeetingForm({ onSubmit, onCancel }) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-3 mb-3">
      <input
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Who / what's this meeting about"
        className="w-full text-[14px] font-medium outline-none placeholder:text-slate-400 mb-2"
      />
      <div className="flex gap-2 mb-2">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="text-[12px] border border-slate-200 rounded-lg px-2 py-1.5 bg-slate-50 flex-1"
        />
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="text-[12px] border border-slate-200 rounded-lg px-2 py-1.5 bg-slate-50 flex-1"
        />
      </div>
      <div className="flex justify-end gap-2">
        <button onClick={onCancel} className="text-[12px] px-3 py-1.5 text-slate-500">Cancel</button>
        <button
          disabled={!title.trim()}
          onClick={() =>
            onSubmit({
              id: uid(),
              title: title.trim(),
              date,
              time,
              attendees: [],
              minutes: "",
              status: "Need to Meet",
              createdAt: Date.now(),
            })
          }
          className="text-[12px] font-semibold px-3 py-1.5 rounded-full bg-[#C89B3C] text-[#1E2F4D] disabled:opacity-40"
        >
          Add meeting
        </button>
      </div>
    </div>
  );
}

function MeetingCard({ meeting, onUpdate, onRemove, onAddAttendee, onRemoveAttendee }) {
  const [open, setOpen] = useState(false);
  const dateLabel = meeting.date ? fmtDate(new Date(`${meeting.date}T00:00:00`)) : "No date set";
  const timeLabel = meeting.time ? to12h(meeting.time) : "";

  return (
    <div className="bg-white rounded-xl border border-slate-200 px-3 py-2.5">
      <div className="flex items-start justify-between gap-2">
        <button className="text-left flex-1" onClick={() => setOpen((o) => !o)}>
          <p className="text-[13.5px] font-medium leading-snug">{meeting.title}</p>
          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500">
              {dateLabel}{timeLabel ? ` · ${timeLabel}` : ""}
            </span>
            {meeting.attendees.length > 0 && (
              <span className="text-[10px] text-slate-400">
                {meeting.attendees.length} attendee{meeting.attendees.length === 1 ? "" : "s"}
              </span>
            )}
          </div>
        </button>
        <IconBtn onClick={() => onRemove(meeting.id)} danger title="Delete meeting">
          <Trash2 size={13} />
        </IconBtn>
      </div>

      {open && (
        <div className="mt-2 pt-2 border-t border-slate-100">
          <div className="flex gap-2 mb-2">
            <input
              type="date"
              value={meeting.date}
              onChange={(e) => onUpdate(meeting.id, { date: e.target.value })}
              className="text-[12px] bg-slate-50 rounded-md px-1.5 py-1 outline-none flex-1"
            />
            <input
              type="time"
              value={meeting.time}
              onChange={(e) => onUpdate(meeting.id, { time: e.target.value })}
              className="text-[12px] bg-slate-50 rounded-md px-1.5 py-1 outline-none flex-1"
            />
          </div>

          <p className="text-[10.5px] font-semibold text-[#1E2F4D] mb-1">Who was there</p>
          <div className="flex flex-wrap gap-1.5 mb-1">
            {meeting.attendees.map((a) => (
              <span key={a.id} className="flex items-center gap-1 text-[12px] bg-[#F0EDE6] text-[#1E2F4D] pl-2 pr-1 py-1 rounded-full">
                {a.name}
                <button onClick={() => onRemoveAttendee(meeting.id, a.id)} className="text-slate-400 hover:text-[#B5482A]">
                  <X size={11} />
                </button>
              </span>
            ))}
            {meeting.attendees.length === 0 && <p className="text-[12px] text-slate-400 italic">No one added yet.</p>}
          </div>
          <AddRow placeholder="Add attendee name" onAdd={(name) => onAddAttendee(meeting.id, name)} />

          <p className="text-[10.5px] font-semibold text-[#1E2F4D] mb-1 mt-3">Meeting minutes</p>
          <textarea
            value={meeting.minutes}
            onChange={(e) => onUpdate(meeting.id, { minutes: e.target.value })}
            rows={4}
            placeholder="Notes from the meeting..."
            className="w-full text-[12px] border border-slate-200 rounded-lg px-2 py-1.5 bg-slate-50 outline-none mb-2"
          />

          <div className="flex flex-wrap gap-1.5 mt-2">
            {MEETING_STATUS.map((s) => (
              <button
                key={s}
                onClick={() => onUpdate(meeting.id, { status: s })}
                className="text-[11px] px-2 py-1 rounded-full font-medium"
                style={{
                  background: s === meeting.status ? MEETING_STATUS_COLOR[s].dot : "#F1F1EF",
                  color: s === meeting.status ? "#fff" : "#7A7A78",
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= PEOPLE TAB (Facilitators + participants) ================= */

function PeopleTab({ facilitators, setFacilitators }) {
  const addFacilitator = (name) =>
    setFacilitators((prev) => [...prev, { id: uid(), name, contact: "", participants: [] }]);
  const updateFac = (id, patch) =>
    setFacilitators((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  const removeFac = (id) => setFacilitators((prev) => prev.filter((f) => f.id !== id));

  const addParticipant = (facId, name) =>
    setFacilitators((prev) =>
      prev.map((f) => (f.id === facId ? { ...f, participants: [...f.participants, { id: uid(), name }] } : f))
    );
  const removeParticipant = (facId, pid) =>
    setFacilitators((prev) =>
      prev.map((f) => (f.id === facId ? { ...f, participants: f.participants.filter((p) => p.id !== pid) } : f))
    );

  return (
    <div>
      <h2 className="font-['Space_Grotesk'] font-semibold text-[16px] text-[#1E2F4D] mb-1">Facilitators & Groups</h2>
      <p className="text-[12px] text-slate-500 mb-3">Track each facilitator and who's in their study group.</p>

      {facilitators.map((f) => (
        <SectionCard
          key={f.id}
          title={f.name}
          subtitle={`${f.participants.length} participant${f.participants.length === 1 ? "" : "s"}`}
          right={
            <IconBtn danger onClick={() => removeFac(f.id)} title="Remove facilitator">
              <Trash2 size={14} />
            </IconBtn>
          }
        >
          <Field
            value={f.contact}
            onChange={(v) => updateFac(f.id, { contact: v })}
            placeholder="Contact (phone / email)"
            className="mb-2 text-slate-500"
          />
          <div className="flex flex-wrap gap-1.5 mb-1">
            {f.participants.map((p) => (
              <span
                key={p.id}
                className="flex items-center gap-1 text-[12px] bg-[#F0EDE6] text-[#1E2F4D] pl-2 pr-1 py-1 rounded-full"
              >
                {p.name}
                <button onClick={() => removeParticipant(f.id, p.id)} className="text-slate-400 hover:text-[#B5482A]">
                  <X size={11} />
                </button>
              </span>
            ))}
          </div>
          <AddRow placeholder="Add participant name" onAdd={(name) => addParticipant(f.id, name)} />
        </SectionCard>
      ))}

      <div className="bg-white/60 border border-dashed border-slate-300 rounded-2xl p-3">
        <AddRow placeholder="Add facilitator name" onAdd={addFacilitator} />
      </div>
    </div>
  );
}

/* ================= MEALS TAB ================= */

function MealsTab({ meals, setMeals }) {
  const patch = (p) => setMeals((prev) => ({ ...prev, ...p }));

  // members
  const addMember = (name) => patch({ members: [...meals.members, { id: uid(), name, role: "" }] });
  const updateMember = (id, v) =>
    patch({ members: meals.members.map((m) => (m.id === id ? { ...m, role: v } : m)) });
  const removeMember = (id) => patch({ members: meals.members.filter((m) => m.id !== id) });

  // dietary restrictions
  const addDietary = (name) => patch({ dietary: [...meals.dietary, { id: uid(), name, restriction: "" }] });
  const updateDietary = (id, v) =>
    patch({ dietary: meals.dietary.map((d) => (d.id === id ? { ...d, restriction: v } : d)) });
  const removeDietary = (id) => patch({ dietary: meals.dietary.filter((d) => d.id !== id) });

  // food to buy
  const addFood = (item) => patch({ foodList: [...meals.foodList, { id: uid(), item, qty: "", got: false }] });
  const toggleFood = (id) =>
    patch({ foodList: meals.foodList.map((f) => (f.id === id ? { ...f, got: !f.got } : f)) });
  const updateFoodQty = (id, v) =>
    patch({ foodList: meals.foodList.map((f) => (f.id === id ? { ...f, qty: v } : f)) });
  const removeFood = (id) => patch({ foodList: meals.foodList.filter((f) => f.id !== id) });

  // field snacks & drinks
  const fieldSnacks = meals.fieldSnacks || { items: [], note: "" };
  const addSnack = (text) => patch({ fieldSnacks: { ...fieldSnacks, items: [...fieldSnacks.items, { id: uid(), text }] } });
  const removeSnack = (id) => patch({ fieldSnacks: { ...fieldSnacks, items: fieldSnacks.items.filter((s) => s.id !== id) } });
  const updateSnackNote = (v) => patch({ fieldSnacks: { ...fieldSnacks, note: v } });

  // meal time schedule
  const addSlot = (label) =>
    patch({ schedule: [...meals.schedule, { id: uid(), label, time: "12:00", notes: "" }] });
  const updateSlot = (id, p) =>
    patch({ schedule: meals.schedule.map((s) => (s.id === id ? { ...s, ...p } : s)) });
  const removeSlot = (id) => patch({ schedule: meals.schedule.filter((s) => s.id !== id) });

  // menu reference (good options / things to avoid)
  const menu = meals.menu || { good: [], avoid: [] };
  const addMenuItem = (list, text) =>
    patch({ menu: { ...menu, [list]: [...menu[list], { id: uid(), text }] } });
  const removeMenuItem = (list, id) =>
    patch({ menu: { ...menu, [list]: menu[list].filter((m) => m.id !== id) } });

  // daily meal plan (finer-grained: per meal slot)
  const plan = meals.plan || [];
  const [subview, setSubview] = useState("reference");
  const [planDay, setPlanDay] = useState(0);

  const updateDaySlots = (dayIdx, updater) =>
    patch({ plan: plan.map((d, i) => (i === dayIdx ? { ...d, slots: updater(d.slots) } : d)) });
  const addPlanSlot = (dayIdx) =>
    updateDaySlots(dayIdx, (slots) => [
      ...slots,
      { id: uid(), type: "Breakfast", time: "08:00", item: "", headcount: "", crew: [] },
    ]);
  const updatePlanSlot = (dayIdx, id, p) =>
    updateDaySlots(dayIdx, (slots) => slots.map((s) => (s.id === id ? { ...s, ...p } : s)));
  const removePlanSlot = (dayIdx, id) =>
    updateDaySlots(dayIdx, (slots) => slots.filter((s) => s.id !== id));
  const addPlanCrew = (dayIdx, slotId, name) =>
    updateDaySlots(dayIdx, (slots) =>
      slots.map((s) => (s.id === slotId ? { ...s, crew: [...s.crew, { id: uid(), name }] } : s))
    );
  const removePlanCrew = (dayIdx, slotId, crewId) =>
    updateDaySlots(dayIdx, (slots) =>
      slots.map((s) => (s.id === slotId ? { ...s, crew: s.crew.filter((c) => c.id !== crewId) } : s))
    );

  const MEAL_TYPES = ["Breakfast", "Lunch", "Dinner", "Refreshments", "Snack"];

  return (
    <div>
      <h2 className="font-['Space_Grotesk'] font-semibold text-[16px] text-[#1E2F4D] mb-1">Meal Support</h2>
      <div className="flex gap-1.5 mb-3">
        <button
          onClick={() => setSubview("reference")}
          className={`text-[11.5px] font-semibold px-3 py-1.5 rounded-full border ${
            subview === "reference" ? "bg-[#1E2F4D] text-white border-[#1E2F4D]" : "bg-white text-slate-500 border-slate-200"
          }`}
        >
          Reference
        </button>
        <button
          onClick={() => setSubview("plan")}
          className={`text-[11.5px] font-semibold px-3 py-1.5 rounded-full border ${
            subview === "plan" ? "bg-[#1E2F4D] text-white border-[#1E2F4D]" : "bg-white text-slate-500 border-slate-200"
          }`}
        >
          Daily Plan
        </button>
      </div>

      {subview === "plan" && (
        <div>
          <p className="text-[12px] text-slate-500 mb-3">
            Per meal: type, time, menu item, headcount, and 1–2 cleanup volunteers.
          </p>
          <div className="flex gap-1.5 overflow-x-auto pb-2 mb-3 -mx-1 px-1">
            {plan.map((d, i) => {
              const dt = new Date(d.date);
              const active = i === planDay;
              return (
                <button
                  key={d.date}
                  onClick={() => setPlanDay(i)}
                  className={`shrink-0 flex flex-col items-center px-2.5 py-1.5 rounded-xl border ${
                    active ? "bg-[#1E2F4D] border-[#1E2F4D] text-white" : "bg-white border-slate-200 text-slate-500"
                  }`}
                >
                  <span className="text-[9px] uppercase tracking-wide opacity-80">
                    {dt.toLocaleDateString("en-US", { weekday: "short" })}
                  </span>
                  <span className="text-[13px] font-semibold">{dt.getDate()}</span>
                </button>
              );
            })}
          </div>

          {plan[planDay] && (
            <>
              <p className="text-[13px] font-semibold text-[#1E2F4D] mb-2">{fmtDate(new Date(plan[planDay].date))}</p>
              <div className="space-y-2">
                {plan[planDay].slots.length === 0 && (
                  <p className="text-[12px] text-slate-400 italic">No meals planned for this day yet.</p>
                )}
                {plan[planDay].slots.map((s) => (
                  <div key={s.id} className="bg-white rounded-xl border border-slate-200 px-3 py-2.5">
                    <div className="flex items-center gap-2 mb-1.5">
                      <select
                        value={s.type}
                        onChange={(e) => updatePlanSlot(planDay, s.id, { type: e.target.value })}
                        className="text-[12px] bg-slate-50 rounded-md px-1.5 py-1 outline-none font-medium"
                      >
                        {MEAL_TYPES.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                      <input
                        type="time"
                        value={s.time}
                        onChange={(e) => updatePlanSlot(planDay, s.id, { time: e.target.value })}
                        className="text-[12px] bg-slate-50 rounded-md px-1.5 py-1 outline-none"
                      />
                      <input
                        type="number"
                        min="0"
                        value={s.headcount}
                        onChange={(e) => updatePlanSlot(planDay, s.id, { headcount: e.target.value })}
                        placeholder="# people"
                        className="text-[12px] bg-slate-50 rounded-md px-1.5 py-1 outline-none w-16 ml-auto"
                      />
                      <IconBtn danger onClick={() => removePlanSlot(planDay, s.id)} title="Remove meal">
                        <Trash2 size={13} />
                      </IconBtn>
                    </div>
                    <input
                      value={s.item}
                      onChange={(e) => updatePlanSlot(planDay, s.id, { item: e.target.value })}
                      placeholder="Menu item (see Reference tab for ideas)"
                      className="w-full text-[13px] font-medium outline-none mb-2 bg-transparent"
                    />
                    <p className="text-[10.5px] font-semibold text-[#3F7D5C] mb-1">Cleanup crew</p>
                    <div className="flex flex-wrap gap-1.5 mb-1">
                      {s.crew.map((c) => (
                        <span
                          key={c.id}
                          className="flex items-center gap-1 text-[11.5px] bg-[#E4F0E9] text-[#2F5F45] pl-2 pr-1 py-0.5 rounded-full"
                        >
                          {c.name}
                          <button onClick={() => removePlanCrew(planDay, s.id, c.id)} className="text-[#3F7D5C]/60 hover:text-[#B5482A]">
                            <X size={10} />
                          </button>
                        </span>
                      ))}
                    </div>
                    <AddRow placeholder="Add cleanup volunteer (1–2 people)" onAdd={(name) => addPlanCrew(planDay, s.id, name)} />
                  </div>
                ))}
              </div>
              <button
                onClick={() => addPlanSlot(planDay)}
                className="w-full mt-3 flex items-center justify-center gap-1.5 text-[12px] font-semibold text-[#1E2F4D] bg-white border border-dashed border-slate-300 rounded-xl py-2.5"
              >
                <Plus size={14} /> Add meal
              </button>
            </>
          )}
        </div>
      )}

      {subview === "reference" && (
      <div>
      <p className="text-[12px] text-slate-500 mb-3">Team, dietary needs, shopping list and general meal reference.</p>

      <SectionCard title="Meal Time Schedule" subtitle="Standard times for the day">
        {meals.schedule.length === 0 && <p className="text-[12px] text-slate-400 italic mb-2">No meal times set yet.</p>}
        <div className="space-y-2">
          {meals.schedule
            .slice()
            .sort((a, b) => a.time.localeCompare(b.time))
            .map((s) => (
              <div key={s.id} className="flex items-center gap-2 bg-slate-50 rounded-lg px-2 py-1.5">
                <input
                  type="time"
                  value={s.time}
                  onChange={(e) => updateSlot(s.id, { time: e.target.value })}
                  className="text-[12px] bg-transparent outline-none w-[84px] shrink-0"
                />
                <Field value={s.label} onChange={(v) => updateSlot(s.id, { label: v })} placeholder="Meal (Breakfast, Lunch...)" className="font-medium" />
                <IconBtn danger onClick={() => removeSlot(s.id)} title="Remove"><X size={13} /></IconBtn>
              </div>
            ))}
        </div>
        <AddRow placeholder="Add meal (e.g. Breakfast)" onAdd={addSlot} />
      </SectionCard>

      <SectionCard title="Dietary Restrictions" subtitle={meals.dietaryNote || "All meals can be made GF, vegetarian, or vegan on request"}>
        {meals.dietary.length === 0 && <p className="text-[12px] text-slate-400 italic mb-2">None recorded yet.</p>}
        <div className="space-y-1.5">
          {meals.dietary.map((d) => (
            <div key={d.id} className="flex items-center gap-2 bg-slate-50 rounded-lg px-2 py-1.5">
              <span className="text-[12.5px] font-medium w-[38%] truncate">{d.name}</span>
              <Field value={d.restriction} onChange={(v) => updateDietary(d.id, v)} placeholder="Restriction / allergy" />
              <IconBtn danger onClick={() => removeDietary(d.id)} title="Remove"><X size={13} /></IconBtn>
            </div>
          ))}
        </div>
        <AddRow placeholder="Add person's name" onAdd={addDietary} />
      </SectionCard>

      <SectionCard title="Food to Buy" subtitle={`${meals.foodList.filter((f) => f.got).length}/${meals.foodList.length} picked up`}>
        {meals.foodList.length === 0 && <p className="text-[12px] text-slate-400 italic mb-2">List is empty.</p>}
        <div className="space-y-1.5">
          {meals.foodList.map((f) => (
            <div key={f.id} className="flex items-center gap-2 bg-slate-50 rounded-lg px-2 py-1.5">
              <button
                onClick={() => toggleFood(f.id)}
                className={`w-5 h-5 rounded-md grid place-items-center shrink-0 border ${
                  f.got ? "bg-[#3F7D5C] border-[#3F7D5C]" : "border-slate-300"
                }`}
              >
                {f.got && <Check size={12} color="white" />}
              </button>
              <span className={`text-[12.5px] flex-1 ${f.got ? "line-through text-slate-400" : ""}`}>{f.item}</span>
              <input
                value={f.qty}
                onChange={(e) => updateFoodQty(f.id, e.target.value)}
                placeholder="qty"
                className="text-[12px] w-14 bg-transparent outline-none text-right placeholder:text-slate-300"
              />
              <IconBtn danger onClick={() => removeFood(f.id)} title="Remove"><X size={13} /></IconBtn>
            </div>
          ))}
        </div>
        <AddRow placeholder="Add food item" onAdd={addFood} />
      </SectionCard>

      <SectionCard title="Snacks & Drinks" subtitle="For VBCL and out in the field">
        <div className="flex flex-wrap gap-1.5 mb-2">
          {fieldSnacks.items.map((s) => (
            <span key={s.id} className="flex items-center gap-1 text-[12px] bg-[#F0EDE6] text-[#1E2F4D] pl-2 pr-1 py-1 rounded-full">
              {s.text}
              <button onClick={() => removeSnack(s.id)} className="text-slate-400 hover:text-[#B5482A]">
                <X size={11} />
              </button>
            </span>
          ))}
          {fieldSnacks.items.length === 0 && <p className="text-[12px] text-slate-400 italic">Nothing added yet.</p>}
        </div>
        <AddRow placeholder="Add a snack or drink" onAdd={addSnack} />
        <textarea
          value={fieldSnacks.note}
          onChange={(e) => updateSnackNote(e.target.value)}
          rows={3}
          placeholder="Notes"
          className="w-full text-[12px] text-slate-500 outline-none bg-slate-50 rounded-lg p-2 mt-2"
        />
      </SectionCard>

      <SectionCard title="Meal Support Team" subtitle="VBCL (Mrs. Niazi & Pouria) coordinates all meals directly — one system, not two">
        {meals.members.length === 0 && <p className="text-[12px] text-slate-400 italic mb-2">No members added.</p>}
        <div className="space-y-1.5">
          {meals.members.map((m) => (
            <div key={m.id} className="flex items-center gap-2 bg-slate-50 rounded-lg px-2 py-1.5">
              <span className="text-[12.5px] font-medium w-[45%] truncate">{m.name}</span>
              <Field value={m.role} onChange={(v) => updateMember(m.id, v)} placeholder="Role (cooking, shopping...)" />
              <IconBtn danger onClick={() => removeMember(m.id)} title="Remove"><X size={13} /></IconBtn>
            </div>
          ))}
        </div>
        <AddRow placeholder="Add team member name" onAdd={addMember} />
      </SectionCard>

      <SectionCard title="Menu Reference" subtitle="Ideas that work, and what to steer clear of">
        <p className="text-[11px] font-semibold text-[#2F5F45] mb-1.5 mt-1">Good options</p>
        <div className="flex flex-wrap gap-1.5 mb-2">
          {menu.good.map((m) => (
            <span key={m.id} className="flex items-center gap-1 text-[12px] bg-[#E4F0E9] text-[#2F5F45] pl-2 pr-1 py-1 rounded-full">
              {m.text}
              <button onClick={() => removeMenuItem("good", m.id)} className="text-[#3F7D5C]/60 hover:text-[#B5482A]">
                <X size={11} />
              </button>
            </span>
          ))}
          {menu.good.length === 0 && <p className="text-[12px] text-slate-400 italic">Nothing added yet.</p>}
        </div>
        <AddRow placeholder="Add a good option" onAdd={(t) => addMenuItem("good", t)} />

        <p className="text-[11px] font-semibold text-[#B5482A] mb-1.5 mt-3">Avoid</p>
        <div className="flex flex-wrap gap-1.5 mb-2">
          {menu.avoid.map((m) => (
            <span key={m.id} className="flex items-center gap-1 text-[12px] bg-[#F7E7E1] text-[#B5482A] pl-2 pr-1 py-1 rounded-full">
              {m.text}
              <button onClick={() => removeMenuItem("avoid", m.id)} className="text-[#B5482A]/60 hover:text-[#B5482A]">
                <X size={11} />
              </button>
            </span>
          ))}
          {menu.avoid.length === 0 && <p className="text-[12px] text-slate-400 italic">Nothing added yet.</p>}
        </div>
        <AddRow placeholder="Add something to avoid" onAdd={(t) => addMenuItem("avoid", t)} />
      </SectionCard>
      </div>
      )}
    </div>
  );
}

/* ================= DORMS TAB ================= */

function DormsTab({ dorms, setDorms }) {
  const dormKeys = ["A", "B", "C", "D"];
  const addPerson = (key, name) => setDorms((prev) => ({ ...prev, [key]: [...prev[key], { id: uid(), name }] }));
  const removePerson = (key, id) =>
    setDorms((prev) => ({ ...prev, [key]: prev[key].filter((p) => p.id !== id) }));

  const [subview, setSubview] = useState("units");

  return (
    <div>
      <h2 className="font-['Space_Grotesk'] font-semibold text-[16px] text-[#1E2F4D] mb-1">VBCL Units</h2>
      <div className="flex gap-1.5 mb-3">
        <button
          onClick={() => setSubview("units")}
          className={`text-[11.5px] font-semibold px-3 py-1.5 rounded-full border ${
            subview === "units" ? "bg-[#1E2F4D] text-white border-[#1E2F4D]" : "bg-white text-slate-500 border-slate-200"
          }`}
        >
          Room Assignments
        </button>
        <button
          onClick={() => setSubview("facility")}
          className={`text-[11.5px] font-semibold px-3 py-1.5 rounded-full border ${
            subview === "facility" ? "bg-[#1E2F4D] text-white border-[#1E2F4D]" : "bg-white text-slate-500 border-slate-200"
          }`}
        >
          Facility Care & Use
        </button>
      </div>

      {subview === "units" && (
        <div>
          <div className="bg-[#F0EDE6] rounded-2xl p-3 mb-4">
            <p className="text-[12px] text-[#4A4A48] leading-relaxed">
              Recommended: one Unit for males, a separate Unit for females — and keep the number of occupied Units to a minimum.
              <span className="font-semibold"> Use Unit C only after A, B, and D reach capacity</span> (it's mostly office space).
            </p>
            <p className="text-[12px] text-[#4A4A48] leading-relaxed mt-2">
              VBCL provides bedsheets, blankets, and common toiletries (shampoo, body wash). Ask participants to bring their own
              towel, toothbrush, and personal hygiene items — and take them home on departure.
            </p>
          </div>

          {dormKeys.map((key) => {
            const info = UNIT_INFO[key];
            const count = dorms[key].length;
            return (
              <SectionCard
                key={key}
                title={`Unit ${key}`}
                subtitle={`${info.address} · ${count}/${info.capacity} assigned`}
              >
                <p className="text-[11px] text-slate-500 mb-2">{info.beds}{info.wc ? " · en-suite bathroom" : ""}</p>
                {info.note && (
                  <p className="text-[11px] font-semibold text-[#B5482A] mb-2">{info.note}</p>
                )}
                <div className="flex flex-wrap gap-1.5 mb-1">
                  {dorms[key].map((p) => (
                    <span key={p.id} className="flex items-center gap-1 text-[12px] bg-[#F0EDE6] text-[#1E2F4D] pl-2 pr-1 py-1 rounded-full">
                      {p.name}
                      <button onClick={() => removePerson(key, p.id)} className="text-slate-400 hover:text-[#B5482A]">
                        <X size={11} />
                      </button>
                    </span>
                  ))}
                  {dorms[key].length === 0 && <p className="text-[12px] text-slate-400 italic">No one assigned yet.</p>}
                </div>
                <AddRow placeholder={`Add name to Unit ${key}`} onAdd={(name) => addPerson(key, name)} />
              </SectionCard>
            );
          })}

          <SectionCard title="Access Codes" subtitle="Not listed here — request by email">
            <p className="text-[12px] text-[#4A4A48] leading-relaxed mb-3">
              To keep door and alarm codes off a link that anyone can open, they aren't published in the tracker.
              Email Grace directly to request access.
            </p>
            <a
              href={`mailto:grace.shave@gmail.com?subject=${encodeURIComponent("Requesting VBCL access codes")}`}
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold bg-[#1E2F4D] text-white px-3 py-1.5 rounded-full"
            >
              <Mail size={13} /> Email grace.shave@gmail.com
            </a>
          </SectionCard>
        </div>
      )}

      {subview === "facility" && <FacilityCareChecklist />}
    </div>
  );
}

function FacilityCareChecklist() {
  return (
    <div>
      <div className="bg-[#1E2F4D] rounded-2xl p-4 mb-4 text-white">
        <p className="text-[12.5px] italic text-[#DCE3F0] leading-relaxed">
          "My home is the home of peace. My home is the home of joy delight. My home is the home of laughter and exultation."
        </p>
        <p className="text-[11px] text-[#AEBBD6] mt-1">— Abdu'l-Bahá</p>
      </div>

      <SectionCard title="Opening the Main Hall">
        <ul className="space-y-1.5 text-[12.5px] text-[#2A2A28]">
          <li>☐ After entry, close the door and enter the code to disarm the alarm</li>
        </ul>
        <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
          The panel is behind the door separating the Main Hall and kitchen (closest one when entering via the kitchen door).
          A steady tone means the alarm is ON — enter the code to disarm. A chime only (no steady tone) means it's already OFF;
          entering the code in that case will turn it ON, so only enter it if the system is on. If you enter the wrong code,
          press "#" twice and re-enter. Questions: call the Facility Coordinator at 778-707-1637.
        </p>
      </SectionCard>

      <SectionCard title="Cleaning the Main Hall">
        <ul className="space-y-1.5 text-[12.5px] text-[#2A2A28]">
          <li>☐ Make sure all personal belongings are taken (unclaimed items are eventually donated)</li>
          <li>☐ Fold and stack away any chairs used — recreate the original setup if one was already there</li>
          <li>☐ Fold and stack away tables, wiping them down first (supplies in the kitchen)</li>
          <li>☐ If the kitchen was used, wash all dishes and wipe down counters</li>
          <li>☐ Dispose of garbage in the black-top bins up the stairs by the back gate; place clean bags (kitchen cabinet by the phone) in the emptied bins</li>
          <li>☐ Put all recycling in the blue bin</li>
          <li>☐ Sweep the floor with brooms from the room next to the stairwell</li>
          <li>☐ Take any food brought for the event — food can't be stored at the facility</li>
          <li>☐ Wipe down whiteboards; return markers and erasers to where they were found</li>
        </ul>
      </SectionCard>

      <SectionCard title="Closing the Main Hall">
        <p className="text-[11px] font-semibold text-[#1E2F4D] mb-1">Doors</p>
        <ul className="space-y-1 text-[12.5px] text-[#2A2A28] mb-2">
          <li>☐ North door by kitchen bolted closed</li>
          <li>☐ Front door locked</li>
          <li>☐ Fire doors secured — push up on the silver vertical bars, then slide the metal brace behind them</li>
        </ul>
        <p className="text-[11px] font-semibold text-[#1E2F4D] mb-1">Kitchen</p>
        <ul className="space-y-1 text-[12.5px] text-[#2A2A28] mb-2">
          <li>☐ Unplug any appliances used</li>
          <li>☐ Stove off, if used</li>
          <li>☐ Dishwasher off, if used</li>
          <li>☐ Refrigerator closed</li>
        </ul>
        <p className="text-[11px] font-semibold text-[#1E2F4D] mb-1">Bathroom</p>
        <ul className="space-y-1 text-[12.5px] text-[#2A2A28]">
          <li>☐ All lights off</li>
          <li>☐ Windows closed and locked</li>
        </ul>
      </SectionCard>

      <SectionCard title="Locking Up — from the kitchen door" subtitle="No physical key needed">
        <ol className="list-decimal list-inside space-y-1 text-[12.5px] text-[#2A2A28]">
          <li>Ensure all doors and windows are closed first</li>
          <li>At the panel behind the Main Hall/kitchen door, push "Away" for 3 seconds, or enter your code</li>
          <li>When beeping starts, you have 45 seconds to exit</li>
          <li>Exit through the kitchen door (back of the building)</li>
          <li>Close the door and lock the deadbolt — press the lock button on the panel, or re-enter your code</li>
        </ol>
      </SectionCard>

      <SectionCard title="Locking Up — from the front" subtitle="Physical key required">
        <ol className="list-decimal list-inside space-y-1 text-[12.5px] text-[#2A2A28]">
          <li>Ensure all doors and windows are closed first</li>
          <li>While still in the foyer, close the front door</li>
          <li>Push "Away" for 3 seconds, or enter your code</li>
          <li>When beeping starts, you have 45 seconds to exit</li>
          <li>Close the door behind you and lock both the deadbolt and the knob-lock</li>
        </ol>
      </SectionCard>

      <SectionCard title="Notes">
        <p className="text-[12px] text-slate-600 leading-relaxed">
          Report any equipment breakdown or repair needs to the Facility Coordinator. Please return any borrowed keys within 1–2 days after your event.
        </p>
        <p className="text-[12px] text-slate-600 leading-relaxed mt-2">
          There's a parallel checklist for the dorm Units themselves (Checklist_Units.pdf) — worth sharing with the 1–2
          people assigned to check each Unit after participants leave, to help everyone take ownership of the space.
        </p>
      </SectionCard>
    </div>
  );
}

/* ================= DAILY SCHEDULE TAB ================= */

function DailyTab({ weekly, setWeekly, selectedDay, setSelectedDay }) {
  const day = weekly[selectedDay];
  const updateBlocks = (updater) =>
    setWeekly((prev) => prev.map((d, i) => (i === selectedDay ? { ...d, blocks: updater(d.blocks || []) } : d)));
  const update = (id, patch) => updateBlocks((blocks) => blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  const remove = (id) => updateBlocks((blocks) => blocks.filter((b) => b.id !== id));
  const add = () =>
    updateBlocks((blocks) => [...blocks, { id: uid(), start: "09:00", end: "10:00", label: "New block", notes: "" }]);
  const resetGeneric = () => updateBlocks(() => GENERIC_DAY_BLOCKS());

  if (!day) return null;
  const sorted = (day.blocks || []).slice().sort((a, b) => a.start.localeCompare(b.start));
  const dateObj = new Date(day.date);

  return (
    <div>
      <h2 className="font-['Space_Grotesk'] font-semibold text-[16px] text-[#1E2F4D] mb-1">Daily Schedule</h2>
      <p className="text-[12px] text-slate-500 mb-3">Each day has its own schedule, fully editable down to the minute.</p>

      <div className="flex gap-1.5 overflow-x-auto pb-2 mb-3 -mx-1 px-1">
        {weekly.map((d, i) => {
          const dt = new Date(d.date);
          const active = i === selectedDay;
          return (
            <button
              key={d.date}
              onClick={() => setSelectedDay(i)}
              className={`shrink-0 flex flex-col items-center px-2.5 py-1.5 rounded-xl border ${
                active ? "bg-[#1E2F4D] border-[#1E2F4D] text-white" : "bg-white border-slate-200 text-slate-500"
              }`}
            >
              <span className="text-[9px] uppercase tracking-wide opacity-80">
                {dt.toLocaleDateString("en-US", { weekday: "short" })}
              </span>
              <span className="text-[13px] font-semibold">{dt.getDate()}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between mb-2">
        <p className="text-[13px] font-semibold text-[#1E2F4D]">{fmtDate(dateObj)}</p>
        <button onClick={resetGeneric} className="text-[11px] text-slate-400 underline">Reset to generic template</button>
      </div>

      <div className="space-y-2">
        {sorted.length === 0 && <p className="text-[12px] text-slate-400 italic">No blocks yet for this day.</p>}
        {sorted.map((b) => (
          <div key={b.id} className="bg-white rounded-xl border border-slate-200 px-3 py-2.5">
            <div className="flex items-center gap-2 mb-1.5">
              <input
                type="time"
                value={b.start}
                onChange={(e) => update(b.id, { start: e.target.value })}
                className="text-[12px] bg-slate-50 rounded-md px-1.5 py-1 outline-none"
              />
              <span className="text-slate-300 text-[12px]">–</span>
              <input
                type="time"
                value={b.end}
                onChange={(e) => update(b.id, { end: e.target.value })}
                className="text-[12px] bg-slate-50 rounded-md px-1.5 py-1 outline-none"
              />
              <span className="text-[10px] text-slate-400 ml-auto">{to12h(b.start)} – {to12h(b.end)}</span>
              <IconBtn danger onClick={() => remove(b.id)} title="Remove block"><Trash2 size={13} /></IconBtn>
            </div>
            <input
              value={b.label}
              onChange={(e) => update(b.id, { label: e.target.value })}
              placeholder="Activity"
              className="w-full text-[13.5px] font-medium outline-none mb-1 bg-transparent"
            />
            <input
              value={b.notes}
              onChange={(e) => update(b.id, { notes: e.target.value })}
              placeholder="Notes (location, who's leading...)"
              className="w-full text-[12px] text-slate-500 outline-none bg-transparent"
            />
          </div>
        ))}
      </div>

      <button
        onClick={add}
        className="w-full mt-3 flex items-center justify-center gap-1.5 text-[12px] font-semibold text-[#1E2F4D] bg-white border border-dashed border-slate-300 rounded-xl py-2.5"
      >
        <Plus size={14} /> Add time block
      </button>
    </div>
  );
}

/* ================= WEEKLY SCHEDULE TAB ================= */

function WeeklyTab({ weekly, setWeekly }) {
  const update = (idx, patch) =>
    setWeekly((prev) => prev.map((d, i) => (i === idx ? { ...d, ...patch } : d)));

  // group by week (starting Friday, matching seminar start day)
  const weeks = [];
  weekly.forEach((d, i) => {
    const weekIdx = Math.floor(i / 7);
    if (!weeks[weekIdx]) weeks[weekIdx] = [];
    weeks[weekIdx].push({ ...d, idx: i });
  });

  return (
    <div>
      <h2 className="font-['Space_Grotesk'] font-semibold text-[16px] text-[#1E2F4D] mb-1">Weekly Schedule</h2>
      <p className="text-[12px] text-slate-500 mb-3">Jul 10 – Aug 2, 2026 · set a theme or focus for each day.</p>

      {weeks.map((week, wi) => (
        <SectionCard key={wi} title={`Week ${wi + 1}`} subtitle={`${fmtDate(new Date(week[0].date))} – ${fmtDate(new Date(week[week.length - 1].date))}`}>
          <div className="space-y-2">
            {week.map((d) => {
              const dt = new Date(d.date);
              const isStart = dt.getTime() === START_DATE.getTime();
              const isEnd = dt.getTime() === END_DATE.getTime();
              return (
                <div key={d.idx} className="flex items-start gap-2 bg-slate-50 rounded-lg px-2.5 py-2">
                  <div className="w-[70px] shrink-0 pt-0.5">
                    <p className="text-[12px] font-semibold text-[#1E2F4D]">{fmtDate(dt)}</p>
                    {isStart && <span className="text-[9px] text-[#C68A2E] font-semibold">START</span>}
                    {isEnd && <span className="text-[9px] text-[#B5482A] font-semibold">LAST DAY</span>}
                  </div>
                  <div className="flex-1">
                    <input
                      value={d.theme}
                      onChange={(e) => update(d.idx, { theme: e.target.value })}
                      placeholder="Day theme / focus"
                      className="w-full text-[12.5px] font-medium outline-none bg-transparent mb-0.5"
                    />
                    <p className="text-[10px] text-slate-400 mb-0.5">
                      {(d.blocks || []).length} time block{(d.blocks || []).length === 1 ? "" : "s"} · edit on Daily tab
                    </p>
                    <input
                      value={d.note}
                      onChange={(e) => update(d.idx, { note: e.target.value })}
                      placeholder="Notes"
                      className="w-full text-[11.5px] text-slate-500 outline-none bg-transparent"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>
      ))}
    </div>
  );
}

/* ================= FINANCIAL TAB ================= */

function FinancialTab({ finance, setFinance }) {
  const requests = finance.requests || [];
  const patch = (p) => setFinance((prev) => ({ ...prev, ...p }));

  const addRequest = (name) =>
    patch({ requests: [...requests, { id: uid(), name, item: "", amount: "", reimbursed: false }] });
  const update = (id, p) =>
    patch({ requests: requests.map((r) => (r.id === id ? { ...r, ...p } : r)) });
  const toggle = (id) =>
    patch({ requests: requests.map((r) => (r.id === id ? { ...r, reimbursed: !r.reimbursed } : r)) });
  const remove = (id) => patch({ requests: requests.filter((r) => r.id !== id) });

  const mailtoHref = `mailto:grace.shave@gmail.com?subject=${encodeURIComponent(
    "Requesting reimbursement contact info"
  )}`;

  const pendingCount = requests.filter((r) => !r.reimbursed).length;

  return (
    <div>
      <h2 className="font-['Space_Grotesk'] font-semibold text-[16px] text-[#1E2F4D] mb-1">Financial</h2>
      <p className="text-[12px] text-slate-500 mb-3">Reimbursement contact and a running list of requests.</p>

      <div className="bg-[#1E2F4D] rounded-2xl p-4 mb-4 text-white">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-full bg-[#C89B3C] grid place-items-center shrink-0">
            <Mail size={14} color="#1E2F4D" />
          </div>
          <h3 className="font-['Space_Grotesk'] font-semibold text-[14px]">Reimbursement questions?</h3>
        </div>
        <p className="text-[12.5px] text-[#DCE3F0] leading-relaxed mb-3">
          If anyone has questions about reimbursement, contact Grace directly and she'll share the right email
          to send your receipt/request to.
        </p>
        <a
          href={mailtoHref}
          className="inline-flex items-center gap-1.5 text-[12px] font-semibold bg-[#C89B3C] text-[#1E2F4D] px-3 py-1.5 rounded-full"
        >
          <Mail size={13} /> Email Grace
        </a>
      </div>

      <SectionCard
        title="Reimbursement Requests"
        subtitle={`${pendingCount} pending · ${requests.length} total`}
      >
        {requests.length === 0 && <p className="text-[12px] text-slate-400 italic mb-1">No requests logged yet.</p>}
        <div className="space-y-1.5">
          {requests.map((r) => (
            <div key={r.id} className="flex items-center gap-2 bg-slate-50 rounded-lg px-2 py-1.5">
              <button
                onClick={() => toggle(r.id)}
                title={r.reimbursed ? "Mark as pending" : "Mark as reimbursed"}
                className={`w-5 h-5 rounded-md grid place-items-center shrink-0 border ${
                  r.reimbursed ? "bg-[#3F7D5C] border-[#3F7D5C]" : "border-slate-300"
                }`}
              >
                {r.reimbursed && <Check size={12} color="white" />}
              </button>
              <span className={`text-[12.5px] font-medium w-[26%] truncate ${r.reimbursed ? "line-through text-slate-400" : ""}`}>
                {r.name}
              </span>
              <Field value={r.item} onChange={(v) => update(r.id, { item: v })} placeholder="What for" />
              <input
                value={r.amount}
                onChange={(e) => update(r.id, { amount: e.target.value })}
                placeholder="$"
                className="text-[12px] w-16 bg-transparent outline-none text-right placeholder:text-slate-300"
              />
              <IconBtn danger onClick={() => remove(r.id)} title="Remove"><X size={13} /></IconBtn>
            </div>
          ))}
        </div>
        <AddRow placeholder="Add name (who's requesting)" onAdd={addRequest} />
      </SectionCard>
    </div>
  );
}


/* ================= TEAMS TAB ================= */

function TeamsTab({ teams, setTeams }) {
  const updateTeam = (id, patch) =>
    setTeams((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  const removeTeam = (id) => setTeams((prev) => prev.filter((t) => t.id !== id));
  const addTeam = () =>
    setTeams((prev) => [...prev, { id: uid(), name: "", poc: "", roster: [] }]);

  const addMember = (teamId, name) =>
    setTeams((prev) =>
      prev.map((t) => (t.id === teamId ? { ...t, roster: [...t.roster, { id: uid(), name }] } : t))
    );
  const removeMember = (teamId, memberId) =>
    setTeams((prev) =>
      prev.map((t) => (t.id === teamId ? { ...t, roster: t.roster.filter((m) => m.id !== memberId) } : t))
    );

  return (
    <div>
      <h2 className="font-['Space_Grotesk'] font-semibold text-[16px] text-[#1E2F4D] mb-1">Teams</h2>
      <p className="text-[12px] text-slate-500 mb-3">Point of contact and roster for each support team.</p>

      <div className="bg-[#1E2F4D] rounded-2xl p-3 mb-4 text-white flex items-center gap-2.5">
        <span className="text-[20px] shrink-0">👑</span>
        <p className="text-[12.5px] text-[#DCE3F0] leading-relaxed">
          <span className="font-semibold text-white">Hannan</span> — Grace's first point of contact for help, before anyone else.
        </p>
      </div>

      {teams.map((t) => (
        <SectionCard
          key={t.id}
          title={
            <input
              value={t.name}
              onChange={(e) => updateTeam(t.id, { name: e.target.value })}
              placeholder="Team name"
              className="font-['Space_Grotesk'] font-semibold text-[15px] text-[#1E2F4D] outline-none bg-transparent w-full"
            />
          }
          subtitle={`${t.roster.length} member${t.roster.length === 1 ? "" : "s"}`}
          right={
            <IconBtn danger onClick={() => removeTeam(t.id)} title="Remove team">
              <Trash2 size={14} />
            </IconBtn>
          }
        >
          <div className="flex items-center gap-1.5 mb-2">
            <span className="text-[11px] font-semibold text-[#C89B3C] shrink-0">Point of contact:</span>
            <Field value={t.poc} onChange={(v) => updateTeam(t.id, { poc: v })} placeholder="Name" />
          </div>
          <div className="flex flex-wrap gap-1.5 mb-1">
            {t.roster.map((m) => (
              <span
                key={m.id}
                className="flex items-center gap-1 text-[12px] bg-[#F0EDE6] text-[#1E2F4D] pl-2 pr-1 py-1 rounded-full"
              >
                {m.name}
                <button onClick={() => removeMember(t.id, m.id)} className="text-slate-400 hover:text-[#B5482A]">
                  <X size={11} />
                </button>
              </span>
            ))}
            {t.roster.length === 0 && <p className="text-[12px] text-slate-400 italic">No one added yet.</p>}
          </div>
          <AddRow placeholder="Add team member name" onAdd={(name) => addMember(t.id, name)} />
        </SectionCard>
      ))}

      <button
        onClick={addTeam}
        className="w-full flex items-center justify-center gap-1.5 text-[12px] font-semibold text-[#1E2F4D] bg-white border border-dashed border-slate-300 rounded-xl py-2.5"
      >
        <Plus size={14} /> Add another team
      </button>
    </div>
  );
}

/* ================= CLEANUP / DISHES TAB ================= */

function CleanupTab({ cleanup, setCleanup }) {
  const update = (idx, patch) =>
    setCleanup((prev) => prev.map((d, i) => (i === idx ? { ...d, ...patch } : d)));
  const addCrew = (idx, name) =>
    setCleanup((prev) =>
      prev.map((d, i) => (i === idx ? { ...d, crew: [...d.crew, { id: uid(), name }] } : d))
    );
  const removeCrew = (idx, id) =>
    setCleanup((prev) =>
      prev.map((d, i) => (i === idx ? { ...d, crew: d.crew.filter((c) => c.id !== id) } : d))
    );

  const weeks = [];
  cleanup.forEach((d, i) => {
    const weekIdx = Math.floor(i / 7);
    if (!weeks[weekIdx]) weeks[weekIdx] = [];
    weeks[weekIdx].push({ ...d, idx: i });
  });

  return (
    <div>
      <h2 className="font-['Space_Grotesk'] font-semibold text-[16px] text-[#1E2F4D] mb-1">Cleanup & Dishes</h2>
      <p className="text-[12px] text-slate-500 mb-3">Who's on kitchen cleanup each day, plus deep-clean and laundry days.</p>

      <SectionCard title="Recurring Duties" subtitle="Happens every day (or close to it) — not date-specific">
        <div className="space-y-1.5">
          {RECURRING_CLEANING_DUTIES.map((d, i) => (
            <div key={i} className="flex items-center gap-2 bg-slate-50 rounded-lg px-2 py-1.5">
              <span className="text-[12.5px] flex-1">{d.task}</span>
              {d.who && <span className="text-[10.5px] text-slate-500 shrink-0">{d.who}</span>}
              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-[#F0EDE6] text-[#1E2F4D] shrink-0">{d.freq}</span>
            </div>
          ))}
        </div>
      </SectionCard>

      {weeks.map((week, wi) => (
        <SectionCard
          key={wi}
          title={`Week ${wi + 1}`}
          subtitle={`${fmtDate(new Date(week[0].date))} – ${fmtDate(new Date(week[week.length - 1].date))}`}
        >
          <div className="space-y-2">
            {week.map((d) => {
              const dt = new Date(d.date);
              return (
                <div key={d.idx} className="flex items-start gap-2 bg-slate-50 rounded-lg px-2.5 py-2">
                  <div className="w-[62px] shrink-0 pt-0.5">
                    <p className="text-[12px] font-semibold text-[#1E2F4D]">{fmtDate(dt)}</p>
                  </div>
                  <div className="flex-1">
                    {d.notes && (
                      <p className="text-[11.5px] font-medium text-[#8A611E] bg-[#FBF0DE] rounded-md px-2 py-1 mb-1.5">
                        {d.notes}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-1.5 mb-1">
                      {d.crew.map((c) => (
                        <span
                          key={c.id}
                          className="flex items-center gap-1 text-[12px] bg-[#E4F0E9] text-[#2F5F45] pl-2 pr-1 py-1 rounded-full"
                        >
                          {c.name}
                          <button onClick={() => removeCrew(d.idx, c.id)} className="text-[#3F7D5C]/60 hover:text-[#B5482A]">
                            <X size={11} />
                          </button>
                        </span>
                      ))}
                      {d.crew.length === 0 && <p className="text-[12px] text-slate-400 italic">No one assigned yet.</p>}
                    </div>
                    <AddRow placeholder="Add name" onAdd={(name) => addCrew(d.idx, name)} />
                    <input
                      value={d.notes}
                      onChange={(e) => update(d.idx, { notes: e.target.value })}
                      placeholder="Note for this day (optional)"
                      className="w-full text-[11.5px] text-slate-500 outline-none bg-transparent mt-1.5"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>
      ))}
    </div>
  );
}

/* ================= TRANSPORTATION TAB ================= */

function TransportationTab({ transportation, setTransportation }) {
  const [day, setDay] = useState(0);

  const updateRides = (dayIdx, updater) =>
    setTransportation((prev) => prev.map((d, i) => (i === dayIdx ? { ...d, rides: updater(d.rides) } : d)));
  const addRide = (dayIdx) =>
    updateRides(dayIdx, (rides) => [
      ...rides, { id: uid(), driver: "", from: "", to: "", time: "20:00", passengers: [] },
    ]);
  const updateRide = (dayIdx, id, patch) =>
    updateRides(dayIdx, (rides) => rides.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const removeRide = (dayIdx, id) =>
    updateRides(dayIdx, (rides) => rides.filter((r) => r.id !== id));
  const addPassenger = (dayIdx, rideId, name) =>
    updateRides(dayIdx, (rides) =>
      rides.map((r) => (r.id === rideId ? { ...r, passengers: [...(r.passengers || []), { id: uid(), name }] } : r))
    );
  const removePassenger = (dayIdx, rideId, passengerId) =>
    updateRides(dayIdx, (rides) =>
      rides.map((r) =>
        r.id === rideId ? { ...r, passengers: (r.passengers || []).filter((p) => p.id !== passengerId) } : r
      )
    );

  const current = transportation[day];

  return (
    <div>
      <h2 className="font-['Space_Grotesk'] font-semibold text-[16px] text-[#1E2F4D] mb-1">Transportation</h2>
      <p className="text-[12px] text-slate-500 mb-3">Who's driving, from where to where, and when — per day.</p>

      <div className="flex gap-1.5 overflow-x-auto pb-2 mb-3 -mx-1 px-1">
        {transportation.map((d, i) => {
          const dt = new Date(d.date);
          const active = i === day;
          return (
            <button
              key={d.date}
              onClick={() => setDay(i)}
              className={`shrink-0 flex flex-col items-center px-2.5 py-1.5 rounded-xl border ${
                active ? "bg-[#1E2F4D] border-[#1E2F4D] text-white" : "bg-white border-slate-200 text-slate-500"
              }`}
            >
              <span className="text-[9px] uppercase tracking-wide opacity-80">
                {dt.toLocaleDateString("en-US", { weekday: "short" })}
              </span>
              <span className="text-[13px] font-semibold">{dt.getDate()}</span>
            </button>
          );
        })}
      </div>

      {current && (
        <>
          <p className="text-[13px] font-semibold text-[#1E2F4D] mb-2">{fmtDate(new Date(current.date))}</p>
          <div className="space-y-2">
            {current.rides.length === 0 && (
              <p className="text-[12px] text-slate-400 italic">No rides scheduled for this day yet.</p>
            )}
            {current.rides.map((r) => (
              <div key={r.id} className="bg-white rounded-xl border border-slate-200 px-3 py-2.5">
                <div className="flex items-center gap-2 mb-1.5">
                  <input
                    type="time"
                    value={r.time}
                    onChange={(e) => updateRide(day, r.id, { time: e.target.value })}
                    className="text-[12px] bg-slate-50 rounded-md px-1.5 py-1 outline-none"
                  />
                  <span className="text-[10px] text-slate-400">{to12h(r.time)}</span>
                  <IconBtn danger onClick={() => removeRide(day, r.id)} title="Remove ride">
                    <Trash2 size={13} />
                  </IconBtn>
                </div>
                <Field
                  value={r.driver}
                  onChange={(v) => updateRide(day, r.id, { driver: v })}
                  placeholder="Driver name"
                  className="font-medium mb-1.5"
                />
                <div className="flex items-center gap-2 mb-2">
                  <input
                    value={r.from}
                    onChange={(e) => updateRide(day, r.id, { from: e.target.value })}
                    placeholder="From"
                    className="flex-1 text-[12px] bg-slate-50 rounded-md px-2 py-1.5 outline-none"
                  />
                  <span className="text-slate-300 text-[12px]">→</span>
                  <input
                    value={r.to}
                    onChange={(e) => updateRide(day, r.id, { to: e.target.value })}
                    placeholder="To"
                    className="flex-1 text-[12px] bg-slate-50 rounded-md px-2 py-1.5 outline-none"
                  />
                </div>
                <p className="text-[10.5px] font-semibold text-[#2C4470] mb-1">Passengers</p>
                <div className="flex flex-wrap gap-1.5 mb-1">
                  {(r.passengers || []).map((p) => (
                    <span
                      key={p.id}
                      className="flex items-center gap-1 text-[11.5px] bg-[#E7ECF7] text-[#2C4470] pl-2 pr-1 py-0.5 rounded-full"
                    >
                      {p.name}
                      <button onClick={() => removePassenger(day, r.id, p.id)} className="text-[#2C4470]/60 hover:text-[#B5482A]">
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                  {(r.passengers || []).length === 0 && <p className="text-[11.5px] text-slate-400 italic">No one added yet.</p>}
                </div>
                <AddRow placeholder="Add passenger name" onAdd={(name) => addPassenger(day, r.id, name)} />
              </div>
            ))}
          </div>
          <button
            onClick={() => addRide(day)}
            className="w-full mt-3 flex items-center justify-center gap-1.5 text-[12px] font-semibold text-[#1E2F4D] bg-white border border-dashed border-slate-300 rounded-xl py-2.5"
          >
            <Plus size={14} /> Add ride
          </button>
        </>
      )}
    </div>
  );
}

/* ================= CONSENT FORM TAB ================= */

const CONSENT_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSfqVkgNmpWTG6-_o3gNhu2anOwlJfGONi15o-sorpYNFk1J4A/viewform?usp=send_form";

function ConsentFormTab({ consentForm, setConsentForm }) {
  const submissions = consentForm.submissions || [];
  const addSubmission = (name) =>
    setConsentForm((prev) => ({ ...prev, submissions: [...(prev.submissions || []), { id: uid(), name, done: false }] }));
  const toggleSubmission = (id) =>
    setConsentForm((prev) => ({
      ...prev,
      submissions: (prev.submissions || []).map((s) => (s.id === id ? { ...s, done: !s.done } : s)),
    }));
  const removeSubmission = (id) =>
    setConsentForm((prev) => ({ ...prev, submissions: (prev.submissions || []).filter((s) => s.id !== id) }));

  const doneCount = submissions.filter((s) => s.done).length;

  return (
    <div>
      <h2 className="font-['Space_Grotesk'] font-semibold text-[16px] text-[#1E2F4D] mb-1">Consent Form</h2>
      <p className="text-[12px] text-slate-500 mb-3">Every participant needs to complete this.</p>

      <div className="bg-[#1E2F4D] rounded-2xl p-4 mb-4 text-white">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-full bg-[#C89B3C] grid place-items-center shrink-0">
            <ClipboardCheck size={14} color="#1E2F4D" />
          </div>
          <h3 className="font-['Space_Grotesk'] font-semibold text-[13.5px] leading-tight">
            Additional Participant Information & Consent Form
          </h3>
        </div>
        <p className="text-[12px] text-[#DCE3F0] leading-relaxed mb-3">
          Covers emergency contact, medical info, photo/video release, and parent/guardian consent for anyone
          under 19. Required for every participant before the seminar starts.
        </p>
        <a
          href={CONSENT_FORM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[12px] font-semibold bg-[#C89B3C] text-[#1E2F4D] px-3 py-1.5 rounded-full"
        >
          Open the form <ExternalLink size={13} />
        </a>
      </div>

      <SectionCard title="Submission Tracker" subtitle={`${doneCount}/${submissions.length} completed`}>
        {submissions.length === 0 && <p className="text-[12px] text-slate-400 italic mb-2">No participants added yet.</p>}
        <div className="space-y-1.5">
          {submissions.map((s) => (
            <div key={s.id} className="flex items-center gap-2 bg-slate-50 rounded-lg px-2 py-1.5">
              <button
                onClick={() => toggleSubmission(s.id)}
                className={`w-5 h-5 rounded-md grid place-items-center shrink-0 border ${
                  s.done ? "bg-[#3F7D5C] border-[#3F7D5C]" : "border-slate-300"
                }`}
              >
                {s.done && <Check size={12} color="white" />}
              </button>
              <span className={`text-[12.5px] flex-1 ${s.done ? "line-through text-slate-400" : ""}`}>{s.name}</span>
              <IconBtn danger onClick={() => removeSubmission(s.id)} title="Remove"><X size={13} /></IconBtn>
            </div>
          ))}
        </div>
        <AddRow placeholder="Add participant name" onAdd={addSubmission} />
      </SectionCard>
    </div>
  );
}
