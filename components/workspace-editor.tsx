"use client";

import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ChevronDown, Copy, CopyPlus, Download, FilePlus2, FileUp, List, Search, Sparkles, Trash2, Type, Wand2 } from "lucide-react";

type Draft = { id: string; title: string; body: string; updatedAt: string };
const STORAGE_KEY = "mivoraly-drafts-v2";
const templates = [
  { name: "Page blanche", title: "Nouveau document", body: "" },
  { name: "Email professionnel", title: "Objet de votre email", body: "Bonjour,\n\nJe vous contacte au sujet de…\n\n[Votre message]\n\nJe vous remercie par avance pour votre retour.\n\nBien cordialement," },
  { name: "Compte rendu", title: "Compte rendu de réunion", body: "COMPTE RENDU\nDate :\nParticipants :\n\nORDRE DU JOUR\n1. \n2. \n\nDÉCISIONS PRISES\n- \n\nACTIONS À SUIVRE\n- Action : | Responsable : | Échéance :" },
  { name: "Plan de projet", title: "Plan de projet", body: "1. OBJECTIF\nQuel résultat voulons-nous atteindre ?\n\n2. CONTEXTE\n\n3. ÉTAPES\n- Étape 1 :\n- Étape 2 :\n- Étape 3 :\n\n4. RESSOURCES NÉCESSAIRES\n\n5. CALENDRIER\n\n6. PROCHAINES ACTIONS\n- " },
  { name: "Idées", title: "Carnet d'idées", body: "IDÉE\n\nPourquoi cette idée ?\n\nÀ qui s'adresse-t-elle ?\n\nPremières pistes\n- \n- \n- \n\nProchaine petite étape : " }
];

function readDrafts(): Draft[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is Draft =>
      !!item && typeof item.id === "string" && typeof item.title === "string" &&
      typeof item.body === "string" && typeof item.updatedAt === "string"
    );
  } catch { return []; }
}
function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `doc-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char] ?? char));
}

export function WorkspaceEditor({ embedded = false }: { embedded?: boolean }) {
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [activeId, setActiveId] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("Enregistrement automatique activé sur cet appareil.");
  const [ready, setReady] = useState(false);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [findText, setFindText] = useState("");
  const [replaceText, setReplaceText] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiReply, setAiReply] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const aiEndpointConfigured = Boolean(process.env.NEXT_PUBLIC_MIVORALY_AI_ENDPOINT);

  useEffect(() => {
    const saved = readDrafts();
    setDrafts(saved);
    if (saved[0]) { setActiveId(saved[0].id); setTitle(saved[0].title); setBody(saved[0].body); }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => {
      try {
        if (!activeId && !title.trim() && !body.trim()) return;
        const id = activeId || makeId();
        const nextDraft: Draft = { id, title: title.trim() || "Document sans titre", body, updatedAt: new Date().toISOString() };
        const next = [nextDraft, ...drafts.filter((draft) => draft.id !== id)];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        setDrafts(next);
        if (!activeId) setActiveId(id);
        setNotice("Toutes les modifications sont enregistrées localement.");
      } catch {
        setNotice("Enregistrement impossible : le stockage du navigateur est peut-être plein ou désactivé.");
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, [ready, activeId, title, body]);

  const words = useMemo(() => body.trim() ? body.trim().split(/\s+/u).length : 0, [body]);
  const charactersWithoutSpaces = useMemo(() => body.replace(/\s/gu, "").length, [body]);
  const paragraphs = useMemo(() => body.trim() ? body.trim().split(/\n\s*\n/u).length : 0, [body]);
  const readingMinutes = Math.max(1, Math.ceil(words / 200));
  const filtered = useMemo(() => drafts.filter((draft) =>
    (draft.title + " " + draft.body).toLocaleLowerCase("fr").includes(query.toLocaleLowerCase("fr"))
  ), [drafts, query]);

  function createDraft(template = templates[0]) {
    setActiveId("");
    setTitle(template.title);
    setBody(template.body);
    setNotice("Nouveau document : vos modifications seront enregistrées automatiquement.");
    setTemplateOpen(false);
  }
  function duplicateDraft(draft: Draft) {
    const copy = { ...draft, id: makeId(), title: `${draft.title} (copie)`, updatedAt: new Date().toISOString() };
    const next = [copy, ...drafts];
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { setNotice("Copie impossible : stockage indisponible."); return; }
    setDrafts(next); setActiveId(copy.id); setTitle(copy.title); setBody(copy.body);
    setNotice("Document dupliqué.");
  }
  function exportLibrary() {
    const blob = new Blob([JSON.stringify({ app: "Mivoraly", version: 1, exportedAt: new Date().toISOString(), drafts }, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob); const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "mivoraly-sauvegarde.json"; document.body.appendChild(anchor); anchor.click(); anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000); setNotice("Sauvegarde de la bibliothèque téléchargée.");
  }
  function importLibrary(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const incoming = Array.isArray(parsed) ? parsed : parsed.drafts;
        if (!Array.isArray(incoming)) throw new Error("format");
        const valid = incoming.filter((item): item is Draft => !!item && typeof item.title === "string" && typeof item.body === "string").map((item) => ({ id: typeof item.id === "string" ? item.id : makeId(), title: item.title, body: item.body, updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : new Date().toISOString() }));
        const merged = [...valid, ...drafts.filter((old) => !valid.some((item) => item.id === old.id))];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged)); setDrafts(merged);
        if (valid[0]) { setActiveId(valid[0].id); setTitle(valid[0].title); setBody(valid[0].body); }
        setNotice(`${valid.length} document(s) importé(s).`);
      } catch { setNotice("Fichier invalide : choisissez une sauvegarde Mivoraly JSON."); }
      event.target.value = "";
    };
    reader.readAsText(file);
  }
  function openDraft(draft: Draft) {
    setActiveId(draft.id); setTitle(draft.title); setBody(draft.body);
    setNotice("Document ouvert.");
  }
  function deleteDraft(id: string) {
    const next = drafts.filter((draft) => draft.id !== id);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
    setDrafts(next);
    if (activeId === id) {
      const first = next[0];
      setActiveId(first?.id || ""); setTitle(first?.title || ""); setBody(first?.body || "");
    }
    setNotice("Document supprimé de cet appareil.");
  }
  async function copyText() {
    try { await navigator.clipboard.writeText(body); setNotice("Texte copié dans le presse-papiers."); }
    catch { setNotice("Copie indisponible : sélectionnez le texte et utilisez Ctrl+C ou ⌘C."); }
  }
  function downloadText(format: "txt" | "md" | "html") {
    const safeTitle = (title.trim() || "document").replace(/[^a-z0-9-_]/gi, "-");
    const safeDocumentTitle = escapeHtml(title.trim() || "Document sans titre");
    const htmlBody = escapeHtml(body).replace(/\n/g, "<br>\n");
    const content = format === "md" ? `# ${title.trim() || "Document sans titre"}\n\n${body}`
      : format === "html" ? `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safeDocumentTitle}</title><style>body{max-width:800px;margin:48px auto;padding:0 24px;font:16px/1.8 system-ui;color:#222}h1{line-height:1.2}</style></head><body><h1>${safeDocumentTitle}</h1><p>${htmlBody}</p></body></html>`
      : body;
    const blob = new Blob([content], { type: format === "html" ? "text/html;charset=utf-8" : "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = `${safeTitle}.${format}`;
    document.body.appendChild(anchor); anchor.click(); anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice(`Fichier .${format} téléchargé.`);
  }
  function replaceAllText() {
    if (!findText) { setNotice("Saisissez le texte à rechercher."); return; }
    const count = body.split(findText).length - 1;
    if (!count) { setNotice("Aucune occurrence trouvée."); return; }
    setBody(body.split(findText).join(replaceText));
    setNotice(`${count} remplacement(s) effectué(s).`);
  }
  function sortLines() { setBody(body.split("\n").sort((a,b) => a.localeCompare(b,"fr")).join("\n")); setNotice("Lignes triées par ordre alphabétique."); }
  function reverseLines() { setBody(body.split("\n").reverse().join("\n")); setNotice("Ordre des lignes inversé."); }
  function transform(action: "trim" | "spaces" | "upper" | "lower" | "bullets" | "title" | "sentence" | "blank" | "number" | "reverseText" | "dedupe" | "quote" | "checklist" | "date" | "paragraphs" | "clear") {
    if (action === "trim") setBody(body.split("\n").map((line) => line.trim()).join("\n"));
    if (action === "spaces") setBody(body.replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n"));
    if (action === "upper") setBody(body.toLocaleUpperCase("fr"));
    if (action === "lower") setBody(body.toLocaleLowerCase("fr"));
    if (action === "bullets") setBody(body.split("\n").map((line) => line.trim() ? (line.trim().startsWith("- ") ? line : `- ${line.trim()}`) : line).join("\n"));
    if (action === "title") setBody(body.toLocaleLowerCase("fr-FR").replace(/(^|[\s'’-])([\p{L}\p{N}])/gu, (_, sep, letter) => sep + letter.toLocaleUpperCase("fr-FR")));
    if (action === "sentence") setBody(body.toLocaleLowerCase("fr-FR").replace(/(^|[.!?]\s+)([\p{L}])/gu, (_, sep, letter) => sep + letter.toLocaleUpperCase("fr-FR")));
    if (action === "blank") setBody(body.split("\n").filter((line) => line.trim()).join("\n"));
    if (action === "number") setBody(body.split("\n").map((line, i) => `${i + 1}. ${line}`).join("\n"));
    if (action === "reverseText") setBody([...body].reverse().join(""));
    if (action === "dedupe") { const seen = new Set<string>(); setBody(body.split("\n").filter((line) => { const key = line.trim(); if (!key || seen.has(key)) return !key; seen.add(key); return true; }).join("\n")); }
    if (action === "quote") setBody(body.split("\n").map((line) => line.trim() ? "> " + line : line).join("\n"));
    if (action === "checklist") setBody(body.split("\n").map((line) => line.trim() ? (line.trim().startsWith("- [ ]") ? line : "- [ ] " + line.trim()) : line).join("\n"));
    if (action === "date") setBody(body + (body && !body.endsWith("\n") ? "\n" : "") + new Date().toLocaleDateString("fr-FR"));
    if (action === "paragraphs") setBody(body.split(/\n+/).map((p) => p.trim()).filter(Boolean).join("\n\n"));
    if (action === "clear") { setBody(""); setTitle(""); }
    setNotice("Modification appliquée. Enregistrement automatique en cours…");
  }
  async function askAssistant() {
    const endpoint = process.env.NEXT_PUBLIC_MIVORALY_AI_ENDPOINT;
    if (!endpoint) {
      setAiReply("L'assistant est prêt côté interface, mais son serveur IA sécurisé n'est pas encore connecté. Mivoraly est actuellement hébergé sur GitHub Pages, qui ne peut pas protéger une clé API secrète.");
      return;
    }
    if (!aiPrompt.trim()) { setAiReply("Écrivez une consigne pour commencer."); return; }
    setAiBusy(true); setAiReply("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: aiPrompt.trim(), document: { title, content: body } }),
      });
      if (!response.ok) throw new Error("service");
      const data: { text?: string; reply?: string } = await response.json();
      setAiReply(data.text || data.reply || "Le service IA n'a pas renvoyé de réponse lisible.");
    } catch {
      setAiReply("Impossible de joindre le service IA. Vérifiez la configuration du serveur et réessayez.");
    } finally { setAiBusy(false); }
  }
  const active = drafts.find((draft) => draft.id === activeId);

  return <main className="workspace-shell min-h-screen bg-[#0a0b11] text-white">
    {!embedded && <header className="sticky top-0 z-30 border-b border-white/10 bg-[#10121b]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-[1500px] items-center justify-between gap-3 px-4 md:px-8">
        <div className="flex items-center gap-3"><Link href="/" aria-label="Retour à l'accueil" className="grid h-9 w-9 place-items-center rounded-xl border border-black/10 bg-white hover:bg-[#edf4df]"><ArrowLeft size={17}/></Link><Link href="/" className="text-xl font-black tracking-tight">mivoraly<span className="text-[#8cb63d]">.</span></Link><span className="hidden rounded-full bg-[#eaf2dd] px-3 py-1 text-[9px] font-black tracking-wider text-[#55752a] sm:inline">ESPACE DE TRAVAIL</span></div>
        <div className="flex items-center gap-3"><span className="hidden items-center gap-1.5 text-[10px] text-[#788174] md:flex"><span className="h-1.5 w-1.5 rounded-full bg-[#83ae42]"/>{notice}</span><button onClick={() => downloadText("txt")} className="inline-flex items-center gap-2 rounded-full bg-[#172019] px-4 py-2.5 text-[11px] font-bold text-white hover:bg-[#344336]"><Download size={13}/> Exporter</button></div>
      </div>
    </header>}

    <div className={`mx-auto grid max-w-[1500px] gap-4 px-3 py-4 md:grid-cols-[290px_minmax(0,1fr)] md:px-7 md:py-7 ${embedded ? "md:py-8" : ""}`}>
      <aside className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between"><div><p className="text-[9px] font-black tracking-[.18em] text-[#929b8d]">VOTRE BIBLIOTHÈQUE</p><h2 className="mt-1 text-lg font-black">Mes documents</h2></div><button onClick={() => createDraft()} aria-label="Créer un document" className="grid h-9 w-9 place-items-center rounded-xl bg-[#eaf2dd] text-[#55752a] hover:bg-[#dcebbf]"><FilePlus2 size={17}/></button></div>
        <div className="relative mt-5"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#98a092]"/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un document…" className="w-full rounded-xl border border-black/10 bg-[#fafbf8] py-2.5 pl-9 pr-3 text-xs outline-none focus:border-[#9dbb72]"/></div>
        <div className="relative mt-3"><button onClick={() => setTemplateOpen(!templateOpen)} className="flex w-full items-center justify-between rounded-xl bg-[#172019] px-3 py-3 text-xs font-bold text-white hover:bg-[#344336]"><span className="flex items-center gap-2"><FilePlus2 size={14}/> Nouveau document</span><ChevronDown size={14}/></button>
          {templateOpen && <div className="absolute left-0 right-0 top-full z-20 mt-2 overflow-hidden rounded-xl border border-black/10 bg-white p-1 shadow-xl">{templates.map((template) => <button key={template.name} onClick={() => createDraft(template)} className="block w-full rounded-lg px-3 py-2.5 text-left text-xs font-semibold hover:bg-[#f1f5e9]">{template.name}</button>)}</div>}
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2"><button onClick={exportLibrary} className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-black/10 px-2 py-2 text-[10px] font-bold"><Download size={12}/> Sauvegarder</button><label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-black/10 px-2 py-2 text-[10px] font-bold"><FileUp size={12}/> Importer<input type="file" accept="application/json,.json" onChange={importLibrary} className="hidden"/></label></div>
        <div className="mt-6 flex items-center justify-between"><p className="text-[9px] font-black tracking-[.15em] text-[#9ba395]">RÉCENTS</p><span className="text-[10px] text-[#9ba395]">{filtered.length} document(s)</span></div>
        <div className="mt-2 space-y-1">
          {filtered.map((draft) => <div key={draft.id} className={`group flex items-center gap-1 rounded-xl p-2 ${activeId === draft.id ? "bg-[#eff4e7]" : "hover:bg-[#f7f8f4]"}`}>
            <button onClick={() => openDraft(draft)} className="min-w-0 flex-1 text-left"><span className="block truncate text-xs font-bold">{draft.title}</span><span className="mt-1 block text-[9px] text-[#92998e]">{new Date(draft.updatedAt).toLocaleDateString("fr-FR")}</span></button>
            <button onClick={() => duplicateDraft(draft)} aria-label={`Dupliquer ${draft.title}`} title="Dupliquer" className="rounded-lg p-2 text-[#a0a79b] hover:bg-white"><CopyPlus size={13}/></button><button onClick={() => deleteDraft(draft.id)} aria-label={`Supprimer ${draft.title}`} className="rounded-lg p-2 text-[#a0a79b] hover:bg-white hover:text-red-600"><Trash2 size={13}/></button>
          </div>)}
          {ready && filtered.length === 0 && <p className="rounded-xl bg-[#f7f8f4] p-3 text-[10px] leading-5 text-[#899184]">{query ? "Aucun résultat pour cette recherche." : "Votre bibliothèque est vide. Créez un document pour commencer."}</p>}
        </div>
        <div className="mt-7 rounded-xl border border-[#e5ebdc] bg-[#f7f9f2] p-3"><div className="flex items-center gap-2 text-[11px] font-black"><Sparkles size={14} className="text-[#789a43]"/> À propos de l'espace</div><p className="mt-2 text-[10px] leading-5 text-[#737d69]">Vos textes sont enregistrés automatiquement dans le stockage de ce navigateur. Ils ne sont pas synchronisés avec un compte en ligne.</p></div>
      </aside>

      <section className="min-h-[76vh] rounded-2xl border border-black/10 bg-white p-4 shadow-sm md:p-8">
        <div className="mx-auto max-w-[900px]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/5 pb-5"><div><p className="text-[9px] font-black tracking-[.18em] text-[#929b8d]">ATELIER DE RÉDACTION</p><p className="mt-1 text-[11px] text-[#8b9387]">{active ? "Document enregistré" : "Nouveau document"} · sauvegarde automatique</p></div><div className="flex flex-wrap gap-2"><button onClick={copyText} className="inline-flex items-center gap-1.5 rounded-full border border-black/10 px-3 py-2 text-[10px] font-bold hover:bg-[#f5f7f1]"><Copy size={12}/> Copier</button><button onClick={() => downloadText("md")} className="inline-flex items-center gap-1.5 rounded-full border border-black/10 px-3 py-2 text-[10px] font-bold hover:bg-[#f5f7f1]"><Download size={12}/> Markdown</button><button onClick={() => downloadText("html")} className="inline-flex items-center gap-1.5 rounded-full border border-black/10 px-3 py-2 text-[10px] font-bold hover:bg-[#f5f7f1]"><Download size={12}/> HTML</button></div></div>
          <input aria-label="Titre du document" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titre de votre document" className="mb-5 mt-7 w-full border-0 bg-transparent text-3xl font-black tracking-[-.055em] outline-none placeholder:text-[#c2c8bc] md:text-4xl"/>
          <textarea lang="fr" spellCheck={true} aria-label="Contenu du document" value={body} onChange={(e) => setBody(e.target.value)} placeholder={"Écrivez librement…\n\nVous pouvez partir d'une page blanche ou utiliser un modèle : email, compte rendu, plan de projet ou carnet d'idées."} className="min-h-[48vh] w-full resize-y border-0 bg-transparent text-[14px] leading-8 text-[#303a31] outline-none placeholder:text-[#b0b8aa]"/>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/5 pt-4 text-[10px] text-[#92998e]"><span className="flex flex-wrap gap-x-3 gap-y-1">{words} mot{words > 1 ? "s" : ""} · {body.length} caractères · {charactersWithoutSpaces} sans espaces · {body.split("\n").length} lignes · {paragraphs} paragraphe{paragraphs > 1 ? "s" : ""} · {readingMinutes} min de lecture</span><span className="flex items-center gap-1.5"><Check size={12} className="text-[#7da342]"/>{notice}</span></div>

<details className="mt-5 rounded-2xl border border-white/10 bg-[#171923] p-4 md:p-5"><summary className="cursor-pointer list-none text-xs font-black text-white">✦ Assistant IA Mivoraly <span className="ml-2 text-[9px] font-medium text-white/40">— Connexion à finaliser</span></summary><div className="mt-4">
            <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2 text-sm font-black"><Sparkles size={17} className="text-[#c5f47c]"/> Assistant IA Mivoraly</div><span className="rounded-full border border-white/10 bg-white/[.06] px-3 py-1 text-[9px] font-bold text-white/55">{aiEndpointConfigured ? "Connexion configurée" : "Connexion à finaliser"}</span></div>
            <p className="mt-2 text-[10px] leading-5 text-white/55">Demandez de reformuler, résumer, corriger ou développer votre document. Le contexte du document sera transmis au service IA lorsque le serveur sécurisé sera connecté.</p>
            <textarea value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} disabled={!aiEndpointConfigured || aiBusy} placeholder="Ex. : améliore le ton de ce texte et rends-le plus professionnel…" className="mt-4 min-h-[86px] w-full rounded-xl border border-white/10 bg-[#0e0f17] p-3 text-xs leading-6 text-white placeholder:text-white/30 disabled:opacity-60"/>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><span className="text-[9px] text-white/35">{aiEndpointConfigured ? "Votre texte reste dans cette session jusqu'à l'envoi." : "Le moteur IA n'est pas encore actif : aucune requête ni aucun paiement ne sera déclenché."}</span><button onClick={askAssistant} disabled={!aiEndpointConfigured || aiBusy} className="inline-flex items-center gap-2 rounded-full bg-[#c5f47c] px-4 py-2.5 text-[10px] font-black text-[#11131b] disabled:cursor-not-allowed disabled:opacity-40"><Sparkles size={13}/>{aiBusy ? "Réflexion…" : "Demander à l'IA"}</button></div>
            {aiReply && <div role="status" className="mt-4 whitespace-pre-wrap rounded-xl border border-white/10 bg-black/20 p-3 text-xs leading-6 text-white/75">{aiReply}</div>}
          </div></details>
<details className="mt-5 rounded-2xl border border-white/10 bg-[#171923] p-4 md:p-5"><summary className="cursor-pointer list-none text-xs font-black text-white">✧ Outils de mise en forme <span className="ml-2 text-[9px] font-medium text-white/40">— Nettoyer, structurer et transformer</span></summary><div className="mt-4"><div className="flex items-center gap-2 text-xs font-black"><Wand2 size={15} className="text-[#789a43]"/> Outils de mise en forme</div><p className="mt-1 text-[10px] text-[#879080]">Actions locales sur votre texte — sans génération IA simulée.</p><div className="mt-4 flex flex-wrap gap-2">
            <button onClick={() => transform("trim")} className="rounded-lg border border-black/10 bg-white px-3 py-2 text-[10px] font-bold hover:border-[#9dbb72]">Nettoyer les espaces</button>
            <button onClick={() => transform("spaces")} className="rounded-lg border border-black/10 bg-white px-3 py-2 text-[10px] font-bold hover:border-[#9dbb72]">Réduire les blancs</button>
            <button onClick={() => transform("bullets")} className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 bg-white px-3 py-2 text-[10px] font-bold hover:border-[#9dbb72]"><List size={12}/> Ajouter des puces</button>
            <button onClick={() => transform("upper")} className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 bg-white px-3 py-2 text-[10px] font-bold hover:border-[#9dbb72]"><Type size={12}/> MAJUSCULES</button>
            <button onClick={() => transform("lower")} className="rounded-lg border border-black/10 bg-white px-3 py-2 text-[10px] font-bold hover:border-[#9dbb72]">minuscules</button>
            <button onClick={() => transform("title")} className="rounded-lg border border-black/10 bg-white px-3 py-2 text-[10px] font-bold hover:border-[#9dbb72]">Casse de titre</button>
            <button onClick={() => transform("sentence")} className="rounded-lg border border-black/10 bg-white px-3 py-2 text-[10px] font-bold hover:border-[#9dbb72]">Casse de phrase</button>
            <button onClick={() => transform("blank")} className="rounded-lg border border-black/10 bg-white px-3 py-2 text-[10px] font-bold hover:border-[#9dbb72]">Retirer lignes vides</button>
            <button onClick={() => transform("number")} className="rounded-lg border border-black/10 bg-white px-3 py-2 text-[10px] font-bold hover:border-[#9dbb72]">Numéroter les lignes</button>
            <button onClick={() => transform("reverseText")} className="rounded-lg border border-black/10 bg-white px-3 py-2 text-[10px] font-bold hover:border-[#9dbb72]">Inverser le texte</button>
            <button onClick={() => transform("dedupe")} className="rounded-lg border border-white/10 bg-[#20212b] px-3 py-2 text-[10px] font-bold text-white">Supprimer les doublons</button>
            <button onClick={() => transform("quote")} className="rounded-lg border border-white/10 bg-[#20212b] px-3 py-2 text-[10px] font-bold text-white">Mettre en citation</button>
            <button onClick={() => transform("checklist")} className="rounded-lg border border-white/10 bg-[#20212b] px-3 py-2 text-[10px] font-bold text-white">Créer une checklist</button>
            <button onClick={() => transform("date")} className="rounded-lg border border-white/10 bg-[#20212b] px-3 py-2 text-[10px] font-bold text-white">Insérer la date</button>
            <button onClick={() => transform("paragraphs")} className="rounded-lg border border-white/10 bg-[#20212b] px-3 py-2 text-[10px] font-bold text-white">Aérer les paragraphes</button>
            <button onClick={() => { if (window.confirm("Effacer le titre et tout le contenu de ce document ?")) transform("clear"); }} className="rounded-lg border border-red-400/20 bg-red-950/30 px-3 py-2 text-[10px] font-bold text-red-200">Vider le document</button>
          </div></div></details>
<details className="mt-5 rounded-2xl border border-white/10 bg-[#171923] p-4 md:p-5"><summary className="cursor-pointer list-none text-xs font-black text-white">⌕ Rechercher et remplacer <span className="ml-2 text-[9px] font-medium text-white/40">— Modifier plusieurs occurrences</span></summary><div className="mt-4"><div className="flex items-center gap-2 text-xs font-black"><Search size={15} className="text-[#a78bfa]"/> Rechercher et remplacer</div><div className="mt-3 grid gap-2 sm:grid-cols-2"><input value={findText} onChange={(e)=>setFindText(e.target.value)} placeholder="Texte à rechercher" className="rounded-lg border border-white/10 bg-[#101117] px-3 py-2 text-xs"/><input value={replaceText} onChange={(e)=>setReplaceText(e.target.value)} placeholder="Remplacer par…" className="rounded-lg border border-white/10 bg-[#101117] px-3 py-2 text-xs"/></div><button onClick={replaceAllText} className="mt-3 rounded-lg bg-[#c5f47c] px-4 py-2 text-[10px] font-black text-[#111]">Tout remplacer</button></div></details>
<details className="mt-5 rounded-2xl border border-white/10 bg-[#171923] p-4 md:p-5"><summary className="cursor-pointer list-none text-xs font-black text-white">Organisation rapide <span className="ml-2 text-[9px] font-medium text-white/40">— Trier, inverser et dupliquer</span></summary><div className="mt-4"><div className="text-xs font-black">Organisation rapide</div><div className="mt-3 flex flex-wrap gap-2"><button onClick={sortLines} className="rounded-lg border border-white/10 px-3 py-2 text-[10px] font-bold">Trier les lignes A → Z</button><button onClick={reverseLines} className="rounded-lg border border-white/10 px-3 py-2 text-[10px] font-bold">Inverser les lignes</button><button onClick={()=>{setTitle(title.trim());setBody(body.trim());setNotice("Espaces en début et fin supprimés.");}} className="rounded-lg border border-white/10 px-3 py-2 text-[10px] font-bold">Nettoyer début / fin</button><button onClick={()=>{setTitle("Copie de "+(title||"Document"));setActiveId("");setNotice("Copie créée : elle sera enregistrée séparément.");}} className="rounded-lg border border-white/10 px-3 py-2 text-[10px] font-bold">Créer une copie</button></div></div></details>
          <p className="mt-5 text-center text-[9px] leading-5 text-[#a0a79b]">Mivoraly · Fonctions locales. Les documents restent enregistrés dans ce navigateur ; l’IA, les comptes et les paiements ne sont pas encore connectés.</p>
        </div>
      </section>
    </div>
  </main>;
}


