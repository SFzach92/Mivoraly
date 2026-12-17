"use client";

import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, FileText, NotebookPen, CalendarDays, CheckSquare, Calculator,
  Timer, Sparkles, Plus, Search, Trash2, Download, ChevronLeft, ChevronRight,
  Check, X, Menu, Clock3, Target, Lightbulb, ListTodo, ArrowUpRight, Save,
  CalendarPlus, RotateCcw, Copy, WandSparkles
} from "lucide-react";

type Note = { id: string; title: string; body: string; color: string; updatedAt: string };
type Task = { id: string; title: string; done: boolean; due: string; priority: "Basse" | "Normale" | "Haute" };
type EventItem = { id: string; title: string; date: string; time: string; color: string };
type Doc = { id: string; title: string; body: string; updatedAt: string };
type AppData = { notes: Note[]; tasks: Task[]; events: EventItem[]; docs: Doc[] };
type Tab = "overview" | "notes" | "tasks" | "calendar" | "calculator" | "documents" | "focus" | "assistant";
const KEY = "mivoraly-suite-v1";
const OLD_KEY = "mivoraly-drafts-v2";
const uid = () => globalThis.crypto?.randomUUID?.() ?? `mivo-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const today = () => new Date().toISOString().slice(0, 10);
const initialData: AppData = { notes: [], tasks: [], events: [], docs: [] };
const nav: { id: Tab; label: string; icon: typeof LayoutDashboard; group: string }[] = [
  { id: "overview", label: "Vue d'ensemble", icon: LayoutDashboard, group: "ESPACE" },
  { id: "notes", label: "Notes & idées", icon: NotebookPen, group: "ESPACE" },
  { id: "tasks", label: "Tâches", icon: CheckSquare, group: "ESPACE" },
  { id: "calendar", label: "Calendrier", icon: CalendarDays, group: "ESPACE" },
  { id: "documents", label: "Documents", icon: FileText, group: "OUTILS" },
  { id: "calculator", label: "Calculatrice", icon: Calculator, group: "OUTILS" },
  { id: "focus", label: "Concentration", icon: Timer, group: "OUTILS" },
  { id: "assistant", label: "Assistant", icon: Sparkles, group: "OUTILS" },
];
const colors = ["#a78bfa", "#c5f47c", "#60a5fa", "#f9a8d4", "#fbbf24"];
const dateLabel = (value: string) => new Date(value + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

function safeCalculate(expression: string): number {
  const tokens = expression.replace(/×/g, "*").replace(/÷/g, "/").replace(/,/g, ".").match(/\d*\.?\d+|[()+\-*/%]/g) ?? [];
  if (tokens.join("") !== expression.replace(/\s/g, "").replace(/×/g, "*").replace(/÷/g, "/").replace(/,/g, ".")) throw new Error("Expression invalide");
  let i = 0;
  const factor = (): number => {
    const t = tokens[i++];
    if (t === "+") return factor();
    if (t === "-") return -factor();
    if (t === "(") { const n = sum(); if (tokens[i++] !== ")") throw new Error("Parenthèse manquante"); return n; }
    if (t === undefined || !/^\d*\.?\d+$/.test(t)) throw new Error("Nombre attendu");
    return Number(t);
  };
  const term = (): number => { let n = factor(); while (["*", "/", "%"].includes(tokens[i])) { const op = tokens[i++]; const b = factor(); n = op === "*" ? n * b : op === "/" ? n / b : n % b; } return n; };
  const sum = (): number => { let n = term(); while (tokens[i] === "+" || tokens[i] === "-") { const op = tokens[i++]; const b = term(); n = op === "+" ? n + b : n - b; } return n; };
  const result = sum();
  if (i !== tokens.length || !Number.isFinite(result)) throw new Error("Calcul impossible");
  return result;
}

export function WorkspaceEditor() {
  const [data, setData] = useState<AppData>(initialData);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedNote, setSelectedNote] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [taskInput, setTaskInput] = useState("");
  const [eventTitle, setEventTitle] = useState("");
  const [eventDate, setEventDate] = useState(today());
  const [eventTime, setEventTime] = useState("09:00");
  const [month, setMonth] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [calcInput, setCalcInput] = useState("0");
  const [calcResult, setCalcResult] = useState("0");
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [assistantPrompt, setAssistantPrompt] = useState("");
  const [assistantOutput, setAssistantOutput] = useState("");
  const [docTitle, setDocTitle] = useState("");
  const [docBody, setDocBody] = useState("");
  const [selectedDoc, setSelectedDoc] = useState("");
  const [notice, setNotice] = useState("Vos données restent enregistrées sur cet appareil.");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AppData>;
        setData({ notes: parsed.notes ?? [], tasks: parsed.tasks ?? [], events: parsed.events ?? [], docs: parsed.docs ?? [] });
      } else {
        const old = JSON.parse(localStorage.getItem(OLD_KEY) || "[]") as Doc[];
        setData({ ...initialData, docs: Array.isArray(old) ? old : [] });
      }
    } catch { setNotice("Impossible de lire les anciennes données locales."); }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(data)); }
    catch { setNotice("Stockage presque plein : exportez une sauvegarde."); }
  }, [data, ready]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setSecondsLeft(s => {
      if (s <= 1) { setTimerRunning(false); setNotice("Session terminée. Bravo pour votre concentration !"); return 0; }
      return s - 1;
    }), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const activeNote = data.notes.find(n => n.id === selectedNote);
  const filteredNotes = useMemo(() => data.notes.filter(n => (n.title + " " + n.body).toLocaleLowerCase("fr").includes(search.toLocaleLowerCase("fr"))), [data.notes, search]);
  const pending = data.tasks.filter(t => !t.done);
  const todayEvents = data.events.filter(e => e.date === today()).sort((a,b) => a.time.localeCompare(b.time));
  const completed = data.tasks.filter(t => t.done).length;

  function update(patch: Partial<AppData>) { setData(prev => ({ ...prev, ...patch })); }
  function newNote() {
    const note: Note = { id: uid(), title: "Nouvelle note", body: "", color: colors[data.notes.length % colors.length], updatedAt: new Date().toISOString() };
    update({ notes: [note, ...data.notes] }); setSelectedNote(note.id); setNoteTitle(note.title); setNoteBody("");
    setTab("notes");
  }
  function openNote(note: Note) { setSelectedNote(note.id); setNoteTitle(note.title); setNoteBody(note.body); }
  function saveNote() {
    if (!selectedNote) return;
    update({ notes: data.notes.map(n => n.id === selectedNote ? { ...n, title: noteTitle || "Note sans titre", body: noteBody, updatedAt: new Date().toISOString() } : n) });
    setNotice("Note enregistrée.");
  }
  function removeNote(id: string) {
    update({ notes: data.notes.filter(n => n.id !== id) });
    if (selectedNote === id) { setSelectedNote(""); setNoteTitle(""); setNoteBody(""); }
  }
  function addTask() {
    if (!taskInput.trim()) return;
    update({ tasks: [{ id: uid(), title: taskInput.trim(), done: false, due: today(), priority: "Normale" }, ...data.tasks] });
    setTaskInput("");
  }
  function addEvent() {
    if (!eventTitle.trim()) return;
    update({ events: [...data.events, { id: uid(), title: eventTitle.trim(), date: eventDate, time: eventTime, color: colors[data.events.length % colors.length] }] });
    setEventTitle("");
    setNotice("Événement ajouté au calendrier.");
  }
  function createDoc() {
    const doc: Doc = { id: uid(), title: "Document sans titre", body: "", updatedAt: new Date().toISOString() };
    update({ docs: [doc, ...data.docs] }); setSelectedDoc(doc.id); setDocTitle(doc.title); setDocBody(""); setTab("documents");
  }
  function saveDoc() {
    if (!selectedDoc) return;
    update({ docs: data.docs.map(d => d.id === selectedDoc ? { ...d, title: docTitle || "Document sans titre", body: docBody, updatedAt: new Date().toISOString() } : d) });
    setNotice("Document enregistré.");
  }
  function exportBackup() {
    const blob = new Blob([JSON.stringify({ app: "Mivoraly", exportedAt: new Date().toISOString(), data }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "mivoraly-sauvegarde.json"; a.click(); URL.revokeObjectURL(url);
    setNotice("Sauvegarde téléchargée.");
  }
  function doAssistant() {
    const prompt = assistantPrompt.trim();
    if (!prompt) { setAssistantOutput("Écrivez votre demande pour commencer."); return; }
    setAssistantOutput("L'interface de l'assistant est prête, mais aucun moteur d'intelligence artificielle n'est encore connecté au site. Je ne vais pas inventer une réponse IA. En attendant, vous pouvez utiliser les modèles de notes, les outils de texte et l'organisation intégrés. Une connexion IA sécurisée nécessitera un serveur dédié.");
  }
  function calculate() {
    try { const result = safeCalculate(calcInput); setCalcResult(String(Number(result.toFixed(10)))); }
    catch { setCalcResult("Erreur"); }
  }
  const monthDays = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const firstDay = (new Date(month.getFullYear(), month.getMonth(), 1).getDay() + 6) % 7;
  const monthKey = `${month.getFullYear()}-${String(month.getMonth()+1).padStart(2,"0")}`;
  const monthEvents = data.events.filter(e => e.date.startsWith(monthKey));
  const fmtTime = (n: number) => `${String(Math.floor(n/60)).padStart(2,"0")}:${String(n%60).padStart(2,"0")}`;
  const button = "inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-3 py-2.5 text-sm text-white/80 transition hover:border-violet-400/40 hover:bg-white/[.08]";
  const primary = "inline-flex items-center justify-center gap-2 rounded-xl bg-[#c5f47c] px-4 py-2.5 text-sm font-bold text-[#101117] transition hover:bg-[#d5ff91]";
  const panel = "rounded-2xl border border-white/[.09] bg-[#12131b] p-5 shadow-[0_16px_50px_rgba(0,0,0,.18)]";
  const input = "w-full rounded-xl border border-white/10 bg-[#0c0d13] px-4 py-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-violet-400/60";
  const heading = (title: string, sub: string) => <div className="mb-6"><p className="text-[10px] font-black tracking-[.2em] text-[#c5f47c]">MIVORALY / ESPACE DE TRAVAIL</p><h1 className="mt-2 text-3xl font-black tracking-tight text-white">{title}</h1><p className="mt-2 text-sm text-white/45">{sub}</p></div>;

  return <main className="min-h-screen bg-[#090a10] text-white">
    <div className="fixed inset-0 -z-0 pointer-events-none bg-[radial-gradient(ellipse_at_10%_0%,rgba(139,92,246,.13),transparent_35%),radial-gradient(ellipse_at_95%_15%,rgba(197,244,124,.07),transparent_28%)]" />
    <header className="sticky top-0 z-40 border-b border-white/[.08] bg-[#0b0c12]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-[1600px] items-center justify-between px-4 md:px-7">
        <div className="flex items-center gap-3"><button className={button+" lg:hidden"} onClick={()=>setMobileMenu(!mobileMenu)} aria-label="Ouvrir le menu">{mobileMenu?<X size={18}/>:<Menu size={18}/>}</button><a href="/Mivoraly/" className="text-xl font-black tracking-tight">mivoraly<span className="text-[#c5f47c]">.</span></a><span className="hidden rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-[9px] font-black tracking-widest text-violet-200 sm:inline">PRODUCTIVITY SUITE</span></div>
        <div className="flex items-center gap-2"><span className="hidden text-xs text-white/35 sm:block">{new Date().toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"})}</span><button className={button} onClick={exportBackup}><Download size={15}/><span className="hidden sm:inline">Sauvegarder</span></button></div>
      </div>
    </header>
    <div className="relative z-10 mx-auto flex max-w-[1600px]">
      <aside className={`${mobileMenu ? "fixed inset-y-[68px] left-0 z-40 flex w-[280px] shadow-2xl" : "hidden"} w-[250px] shrink-0 border-r border-white/[.07] bg-[#0c0d14] p-4 lg:sticky lg:top-[68px] lg:flex lg:h-[calc(100vh-68px)] lg:flex-col`}>
        <div className="mb-5 px-3 pt-3"><p className="text-[9px] font-black tracking-[.2em] text-white/30">MENU PRINCIPAL</p></div>
        {["ESPACE","OUTILS"].map(group=><div key={group} className="mb-5"><p className="mb-2 px-3 text-[9px] font-bold tracking-[.18em] text-white/25">{group}</p><div className="space-y-1">{nav.filter(n=>n.group===group).map(item=>{const Icon=item.icon;return <button key={item.id} onClick={()=>{setTab(item.id);setMobileMenu(false);}} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${tab===item.id?"bg-violet-400/15 font-semibold text-violet-200":"text-white/55 hover:bg-white/[.04] hover:text-white"}`}><Icon size={17}/>{item.label}{item.id==="tasks"&&pending.length>0&&<span className="ml-auto rounded-full bg-[#c5f47c]/15 px-2 py-0.5 text-[10px] text-[#c5f47c]">{pending.length}</span>}</button>})}</div></div>)}
        <div className="mt-auto rounded-2xl border border-[#c5f47c]/15 bg-[#c5f47c]/[.05] p-4"><div className="mb-2 flex items-center gap-2 text-[#c5f47c]"><Save size={15}/><span className="text-xs font-bold">Données personnelles</span></div><p className="text-[11px] leading-5 text-white/40">Enregistrées dans le navigateur de cet appareil. Pensez à télécharger une sauvegarde.</p></div>
      </aside>
      <section className="min-w-0 flex-1 p-4 pb-16 md:p-8 lg:p-10">
        {tab==="overview"&&<>{heading("Votre espace, sans limites.", "Tout ce dont vous avez besoin pour organiser vos idées, votre temps et votre travail.")}<div className="mb-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[{label:"Notes",value:data.notes.length,icon:NotebookPen,color:"text-violet-300"},{label:"Tâches à faire",value:pending.length,icon:ListTodo,color:"text-[#c5f47c]"},{label:"Événements",value:data.events.length,icon:CalendarDays,color:"text-blue-300"},{label:"Documents",value:data.docs.length,icon:FileText,color:"text-pink-300"}].map(x=>{const Icon=x.icon;return <div key={x.label} className={panel+" flex items-center gap-4"}><div className="grid h-11 w-11 place-items-center rounded-xl bg-white/[.05]"><Icon size={20} className={x.color}/></div><div><p className="text-2xl font-black">{x.value}</p><p className="text-xs text-white/40">{x.label}</p></div></div>})}</div><div className="mb-7 grid gap-5 xl:grid-cols-[1.25fr_.75fr]"><div className={panel}><div className="mb-5 flex items-center justify-between"><div><h2 className="font-bold">Accès rapide</h2><p className="mt-1 text-xs text-white/40">Lancez votre prochain espace de travail.</p></div><WandSparkles className="text-[#c5f47c]" size={20}/></div><div className="grid gap-3 sm:grid-cols-2">{[{label:"Prendre une note",desc:"Capturez une idée en quelques secondes",icon:NotebookPen,action:newNote},{label:"Ajouter une tâche",desc:"Organisez vos priorités",icon:CheckSquare,action:()=>setTab("tasks")},{label:"Ouvrir le calendrier",desc:"Visualisez votre mois",icon:CalendarDays,action:()=>setTab("calendar")},{label:"Faire un calcul",desc:"Calculatrice intégrée",icon:Calculator,action:()=>setTab("calculator")},{label:"Créer un document",desc:"Rédigez et exportez",icon:FileText,action:createDoc},{label:"Session de concentration",desc:"Lancez un minuteur",icon:Timer,action:()=>setTab("focus")}].map(x=>{const Icon=x.icon;return <button key={x.label} onClick={x.action} className="flex items-center gap-3 rounded-xl border border-white/[.07] bg-white/[.025] p-4 text-left transition hover:border-violet-400/40 hover:bg-white/[.05]"><Icon size={20} className="shrink-0 text-violet-300"/><span><b className="block text-sm">{x.label}</b><small className="mt-1 block text-[11px] text-white/35">{x.desc}</small></span><ArrowUpRight size={14} className="ml-auto text-white/25"/></button>})}</div></div><div className={panel}><div className="mb-4 flex items-center justify-between"><h2 className="font-bold">Aujourd'hui</h2><span className="text-[10px] text-white/35">{dateLabel(today())}</span></div><p className="mb-3 text-xs font-semibold text-white/50">À faire · {pending.length}</p>{pending.slice(0,4).map(t=><button key={t.id} onClick={()=>update({tasks:data.tasks.map(x=>x.id===t.id?{...x,done:true}:x)})} className="mb-2 flex w-full items-center gap-3 text-left text-sm text-white/75"><span className="h-4 w-4 rounded-md border border-white/20"/><span className="flex-1 truncate">{t.title}</span><Check size={14} className="text-white/20"/></button>)}{pending.length===0&&<p className="mb-4 text-xs text-white/35">Aucune tâche en attente. Profitez-en !</p>}<div className="my-4 border-t border-white/[.07]"/><p className="mb-3 text-xs font-semibold text-white/50">Agenda du jour</p>{todayEvents.map(e=><div key={e.id} className="mb-2 flex gap-3 text-sm"><span className="text-[#c5f47c]">{e.time}</span><span className="text-white/70">{e.title}</span></div>)}{todayEvents.length===0&&<p className="text-xs text-white/35">Rien de prévu aujourd'hui.</p>}</div></div><div className={panel}><div className="mb-4 flex items-center justify-between"><h2 className="font-bold">Vos dernières notes</h2><button className="text-xs text-violet-300" onClick={()=>setTab("notes")}>Voir toutes les notes →</button></div><div className="grid gap-3 md:grid-cols-3">{data.notes.slice(0,3).map(n=><button key={n.id} onClick={()=>{openNote(n);setTab("notes");}} className="rounded-xl border border-white/[.07] bg-white/[.025] p-4 text-left"><span className="mb-3 block h-1 w-10 rounded-full" style={{background:n.color}}/><b className="block truncate text-sm">{n.title}</b><p className="mt-2 line-clamp-2 text-xs leading-5 text-white/40">{n.body||"Note vide"}</p></button>)}{data.notes.length===0&&<p className="text-sm text-white/35">Vos notes apparaîtront ici. Créez votre première note.</p>}</div></div></>}
        {tab==="notes"&&<>{heading("Notes & idées", "Un carnet numérique pour capturer, retrouver et développer vos idées.")}<div className="grid gap-5 xl:grid-cols-[300px_1fr]"><div className={panel}><button className={primary+" mb-4 w-full"} onClick={newNote}><Plus size={16}/> Nouvelle note</button><div className="relative mb-3"><Search size={15} className="absolute left-3 top-3 text-white/30"/><input className={input+" pl-9"} placeholder="Rechercher…" value={search} onChange={e=>setSearch(e.target.value)}/></div><div className="space-y-2">{filteredNotes.map(n=><button key={n.id} onClick={()=>openNote(n)} className={`w-full rounded-xl border p-3 text-left ${selectedNote===n.id?"border-violet-400/40 bg-violet-400/10":"border-white/[.06] bg-white/[.02]"}`}><span className="mb-2 block h-1 w-8 rounded-full" style={{background:n.color}}/><b className="block truncate text-sm">{n.title}</b><small className="mt-1 block text-[10px] text-white/35">{new Date(n.updatedAt).toLocaleDateString("fr-FR")}</small></button>)}{filteredNotes.length===0&&<p className="py-5 text-center text-xs text-white/30">Aucune note pour le moment.</p>}</div></div><div className={panel}>{selectedNote?<><div className="mb-4 flex items-center justify-between"><span className="text-[10px] font-bold tracking-widest text-[#c5f47c]">ÉDITEUR DE NOTE</span><div className="flex gap-2"><button className={button} onClick={()=>{navigator.clipboard?.writeText(noteBody);setNotice("Note copiée.")}}><Copy size={14}/></button><button className={button+" text-red-300"} onClick={()=>removeNote(selectedNote)}><Trash2 size={14}/></button></div></div><input className="mb-3 w-full border-b border-white/10 bg-transparent pb-3 text-xl font-bold outline-none placeholder:text-white/25" value={noteTitle} onChange={e=>setNoteTitle(e.target.value)} placeholder="Titre de la note"/><textarea className="min-h-[420px] w-full resize-y bg-transparent text-sm leading-7 text-white/80 outline-none placeholder:text-white/25" value={noteBody} onChange={e=>setNoteBody(e.target.value)} onBlur={saveNote} placeholder="Écrivez librement…"/><div className="flex justify-end"><button className={primary} onClick={saveNote}><Save size={15}/> Enregistrer</button></div></>:<div className="grid min-h-[420px] place-items-center text-center"><div><NotebookPen size={34} className="mx-auto mb-4 text-violet-300"/><h3 className="font-bold">Votre espace d'idées</h3><p className="mt-2 text-sm text-white/35">Sélectionnez une note ou créez-en une nouvelle.</p><button className={primary+" mt-5"} onClick={newNote}><Plus size={15}/> Créer une note</button></div></div>}</div></div></>}
        {tab==="tasks"&&<>{heading("Vos tâches", "Transformez vos objectifs en petites actions concrètes.")}<div className={panel+" mb-5"}><form onSubmit={e=>{e.preventDefault();addTask();}} className="flex flex-col gap-3 sm:flex-row"><input className={input} value={taskInput} onChange={e=>setTaskInput(e.target.value)} placeholder="Ajouter une nouvelle tâche…"/><button className={primary} type="submit"><Plus size={16}/> Ajouter</button></form></div><div className={panel}><div className="mb-4 flex items-center justify-between"><h2 className="font-bold">À faire</h2><span className="text-xs text-white/40">{pending.length} restante(s)</span></div>{data.tasks.map(t=><div key={t.id} className="flex items-center gap-3 border-b border-white/[.06] py-4 last:border-0"><button onClick={()=>update({tasks:data.tasks.map(x=>x.id===t.id?{...x,done:!x.done}:x)})} className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border ${t.done?"border-[#c5f47c] bg-[#c5f47c] text-black":"border-white/25"}`}>{t.done&&<Check size={13}/>}</button><span className={`flex-1 text-sm ${t.done?"text-white/30 line-through":"text-white/80"}`}>{t.title}</span><span className="text-[10px] text-white/30">{t.due===today()?"Aujourd'hui":t.due}</span><button onClick={()=>update({tasks:data.tasks.filter(x=>x.id!==t.id)})} aria-label="Supprimer" className="p-2 text-white/25 hover:text-red-300"><Trash2 size={15}/></button></div>)}{data.tasks.length===0&&<p className="py-12 text-center text-sm text-white/35">Aucune tâche. Votre prochaine réussite commence ici.</p>}</div><div className="mt-4 flex items-center gap-3 text-xs text-white/40"><Target size={16} className="text-[#c5f47c]"/> {completed} tâche(s) terminée(s) au total.</div></>}
        {tab==="calendar"&&<>{heading("Calendrier", "Planifiez vos rendez-vous et gardez une vue claire sur votre mois.")}<div className={panel}><div className="mb-6 flex items-center justify-between"><div><h2 className="text-xl font-bold capitalize">{month.toLocaleDateString("fr-FR",{month:"long",year:"numeric"})}</h2><p className="mt-1 text-xs text-white/35">{monthEvents.length} événement(s) ce mois-ci</p></div><div className="flex gap-2"><button className={button} onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()-1,1))}><ChevronLeft size={17}/></button><button className={button} onClick={()=>setMonth(new Date(new Date().getFullYear(),new Date().getMonth(),1))}>Aujourd'hui</button><button className={button} onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()+1,1))}><ChevronRight size={17}/></button></div></div><div className="grid grid-cols-7 gap-1">{["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"].map(d=><div key={d} className="py-2 text-center text-[10px] font-bold text-white/35">{d}</div>)}{Array.from({length:firstDay},(_,i)=><div key={"empty"+i}/>) }{Array.from({length:monthDays},(_,i)=>{const day=i+1;const date=`${month.getFullYear()}-${String(month.getMonth()+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;const ev=data.events.filter(e=>e.date===date);return <div key={date} className={`min-h-[76px] rounded-xl border p-2 ${date===today()?"border-[#c5f47c]/50 bg-[#c5f47c]/[.06]":"border-white/[.06] bg-white/[.015]"}`}><span className={`text-xs ${date===today()?"font-black text-[#c5f47c]":"text-white/60"}`}>{day}</span>{ev.slice(0,2).map(e=><div key={e.id} className="mt-1 truncate rounded px-1 py-0.5 text-[9px]" style={{background:e.color+"22",color:e.color}}>{e.time} {e.title}</div>)}{ev.length>2&&<small className="text-[9px] text-white/35">+{ev.length-2}</small>}</div>})}</div></div><div className="mt-5 grid gap-5 lg:grid-cols-[.8fr_1.2fr]"><div className={panel}><h3 className="mb-4 font-bold">Ajouter un événement</h3><form onSubmit={e=>{e.preventDefault();addEvent();}} className="space-y-3"><input className={input} value={eventTitle} onChange={e=>setEventTitle(e.target.value)} placeholder="Nom de l'événement"/><input className={input} type="date" value={eventDate} onChange={e=>setEventDate(e.target.value)}/><input className={input} type="time" value={eventTime} onChange={e=>setEventTime(e.target.value)}/><button className={primary+" w-full"}><CalendarPlus size={15}/> Ajouter au calendrier</button></form></div><div className={panel}><h3 className="mb-4 font-bold">Prochains événements</h3>{[...data.events].filter(e=>e.date>=today()).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,8).map(e=><div key={e.id} className="flex items-center gap-3 border-b border-white/[.06] py-3 last:border-0"><span className="h-2 w-2 rounded-full" style={{background:e.color}}/><div className="min-w-0 flex-1"><p className="truncate text-sm">{e.title}</p><p className="text-[10px] text-white/35">{dateLabel(e.date)} · {e.time}</p></div><button onClick={()=>update({events:data.events.filter(x=>x.id!==e.id)})} className="p-2 text-white/25 hover:text-red-300"><Trash2 size={14}/></button></div>)}{data.events.length===0&&<p className="text-sm text-white/35">Votre agenda est vide pour le moment.</p>}</div></div></>}
        {tab==="calculator"&&<>{heading("Calculatrice", "Un outil rapide pour vos calculs du quotidien.")}<div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-[#12131b] p-5 shadow-2xl sm:p-8"><div className="mb-5 rounded-2xl bg-[#090a10] p-5 text-right"><p className="min-h-6 break-all text-sm text-white/35">{calcInput}</p><p className="mt-2 min-h-10 break-all text-3xl font-bold text-[#c5f47c]">{calcResult}</p></div><div className="grid grid-cols-4 gap-2">{["C","(",")","÷","7","8","9","×","4","5","6","-","1","2","3","+","%","0",".","⌫"].map(k=><button key={k} onClick={()=>{if(k==="C"){setCalcInput("0");setCalcResult("0");}else if(k==="⌫")setCalcInput(v=>v.length>1?v.slice(0,-1):"0");else setCalcInput(v=>v==="0"&&![".","+","-","×","÷","%"].includes(k)?k:v+k);}} className={`min-h-14 rounded-xl border border-white/[.07] text-lg font-semibold transition hover:bg-white/10 ${["÷","×","-","+","%"].includes(k)?"bg-violet-400/10 text-violet-200":"bg-white/[.03] text-white/80"}`}>{k}</button>)}<button onClick={calculate} className="col-span-4 min-h-14 rounded-xl bg-[#c5f47c] text-xl font-black text-[#101117]">=</button></div><p className="mt-4 text-center text-[10px] text-white/30">Les calculs sont effectués directement dans votre navigateur.</p></div></>}
        {tab==="focus"&&<>{heading("Mode concentration", "Accordez-vous un temps dédié à une seule chose. Chaque session compte.")}<div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-[#12131b] p-8 text-center"><div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-violet-400/10 text-violet-300"><Timer size={30}/></div><p className="text-xs font-bold tracking-[.2em] text-white/40">SESSION DE CONCENTRATION</p><div className="my-7 text-7xl font-black tracking-tight tabular-nums">{fmtTime(secondsLeft)}</div><div className="mb-7 flex justify-center gap-2">{[15,25,45,60].map(m=><button key={m} disabled={timerRunning} onClick={()=>{setFocusMinutes(m);setSecondsLeft(m*60);}} className={`rounded-xl border px-4 py-2 text-xs ${focusMinutes===m?"border-[#c5f47c]/50 bg-[#c5f47c]/10 text-[#c5f47c]":"border-white/10 text-white/50"}`}>{m} min</button>)}</div><div className="flex justify-center gap-3"><button className={primary+" min-w-32"} onClick={()=>setTimerRunning(v=>!v)}>{timerRunning?"Pause":"Démarrer"}</button><button className={button} onClick={()=>{setTimerRunning(false);setSecondsLeft(focusMinutes*60);}}><RotateCcw size={16}/> Réinitialiser</button></div><p className="mt-6 text-xs text-white/35">Conseil : éloignez les distractions et choisissez une seule priorité.</p></div></>}
        {tab==="documents"&&<>{heading("Documents", "Rédigez, retrouvez et exportez vos contenus importants.")}<div className="grid gap-5 xl:grid-cols-[300px_1fr]"><div className={panel}><button className={primary+" mb-4 w-full"} onClick={createDoc}><Plus size={16}/> Nouveau document</button>{data.docs.map(d=><button key={d.id} onClick={()=>{setSelectedDoc(d.id);setDocTitle(d.title);setDocBody(d.body);}} className={`mb-2 w-full rounded-xl border p-3 text-left ${selectedDoc===d.id?"border-violet-400/40 bg-violet-400/10":"border-white/[.06]"}`}><b className="block truncate text-sm">{d.title}</b><small className="text-[10px] text-white/35">{new Date(d.updatedAt).toLocaleDateString("fr-FR")}</small></button>)}</div><div className={panel}>{selectedDoc?<><input className="mb-4 w-full border-b border-white/10 bg-transparent pb-3 text-xl font-bold outline-none" value={docTitle} onChange={e=>setDocTitle(e.target.value)}/><textarea className="min-h-[400px] w-full resize-y bg-transparent text-sm leading-7 text-white/80 outline-none" value={docBody} onChange={e=>setDocBody(e.target.value)} placeholder="Commencez à écrire…"/><div className="mt-4 flex flex-wrap justify-between gap-2"><button className={button+" text-red-300"} onClick={()=>{update({docs:data.docs.filter(d=>d.id!==selectedDoc)});setSelectedDoc("");}}><Trash2 size={14}/> Supprimer</button><div className="flex gap-2"><button className={button} onClick={()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([docBody],{type:"text/plain"}));a.download=(docTitle||"document")+".txt";a.click();URL.revokeObjectURL(a.href);}}><Download size={14}/> Exporter</button><button className={primary} onClick={saveDoc}><Save size={14}/> Enregistrer</button></div></div></>:<div className="grid min-h-[400px] place-items-center text-sm text-white/35">Sélectionnez un document ou créez-en un.</div>}</div></div></>}
        {tab==="assistant"&&<>{heading("Assistant Mivoraly", "Un espace prévu pour vous aider à réfléchir, rédiger et avancer.")}<div className={panel+" mx-auto max-w-3xl"}><div className="mb-5 flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-violet-400/10 text-violet-300"><Sparkles size={24}/></div><div><h2 className="font-bold">Votre assistant intelligent</h2><p className="text-xs text-white/40">Préparation de votre assistant personnel</p></div><span className="ml-auto rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-[9px] font-bold text-amber-200">IA À CONNECTER</span></div><textarea className={input+" min-h-40 resize-y"} value={assistantPrompt} onChange={e=>setAssistantPrompt(e.target.value)} placeholder="Exemple : aide-moi à organiser ma semaine, rédiger un email ou trouver des idées…"/><button className={primary+" mt-3"} onClick={doAssistant}><Sparkles size={15}/> Envoyer</button>{assistantOutput&&<div className="mt-5 rounded-xl border border-white/[.08] bg-white/[.03] p-4 text-sm leading-7 text-white/65">{assistantOutput}</div>}<div className="mt-6 rounded-xl border border-amber-300/15 bg-amber-300/[.04] p-4 text-xs leading-6 text-white/45"><Lightbulb size={16} className="mb-2 text-amber-200"/>Transparence : l'assistant n'est pas encore relié à un modèle IA. Il faudra connecter un service sécurisé côté serveur pour obtenir de vraies réponses générées. Cette page ne prétend pas simuler une IA fonctionnelle.</div></div></>}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/[.07] pt-5 text-[10px] text-white/25"><span>{notice}</span><span>MIVORALY · Votre espace numérique</span></div>
      </section>
    </div>
  </main>;
}
