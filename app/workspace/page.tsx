"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Copy, Download, FilePlus2, Menu, Save, Sparkles, Trash2 } from "lucide-react";

type Draft = { id: string; title: string; body: string; updatedAt: string };
const STORAGE_KEY = "mivoraly-drafts-v1";

export default function WorkspacePage() {
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [activeId, setActiveId] = useState("");
  const [title, setTitle] = useState("Mon premier document");
  const [body, setBody] = useState("");
  const [notice, setNotice] = useState("Vos documents restent dans ce navigateur.");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const parsed: Draft[] = stored ? JSON.parse(stored) : [];
      setDrafts(parsed);
      if (parsed.length) {
        setActiveId(parsed[0].id);
        setTitle(parsed[0].title);
        setBody(parsed[0].body);
      }
    } catch {
      setNotice("Impossible de lire les documents enregistrés sur cet appareil.");
    }
    setReady(true);
  }, []);

  const words = useMemo(() => body.trim() ? body.trim().split(/\\s+/).length : 0, [body]);

  function persist(next: Draft[]) {
    setDrafts(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setNotice("Enregistré sur cet appareil · " + new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }));
  }

  function saveDraft() {
    const id = activeId || (globalThis.crypto?.randomUUID?.() ?? String(Date.now()));
    const draft: Draft = { id, title: title.trim() || "Document sans titre", body, updatedAt: new Date().toISOString() };
    persist([draft, ...drafts.filter((item) => item.id !== id)]);
    setActiveId(id);
    setTitle(draft.title);
  }

  function newDraft() {
    setActiveId("");
    setTitle("Nouveau document");
    setBody("");
    setNotice("Nouveau document — pensez à l'enregistrer.");
  }

  function openDraft(draft: Draft) {
    setActiveId(draft.id);
    setTitle(draft.title);
    setBody(draft.body);
  }

  function deleteDraft(id: string) {
    const next = drafts.filter((item) => item.id !== id);
    persist(next);
    if (activeId === id) {
      const first = next[0];
      setActiveId(first?.id || "");
      setTitle(first?.title || "Mon document");
      setBody(first?.body || "");
    }
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(body);
      setNotice("Texte copié dans le presse-papiers.");
    } catch {
      setNotice("La copie automatique n'est pas disponible dans ce navigateur.");
    }
  }

  function downloadText() {
    const blob = new Blob([body], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = (title.trim() || "document").replace(/[^a-z0-9-_]/gi, "-") + ".txt";
    anchor.click();
    URL.revokeObjectURL(url);
    setNotice("Téléchargement préparé.");
  }

  return (
    <main className="min-h-screen bg-[#f4f6ef] text-[#111713]">
      <header className="sticky top-0 z-20 border-b border-black/10 bg-[#f8f9f5]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-5 md:px-8">
          <div className="flex items-center gap-4">
            <Link href="/" aria-label="Retour à l'accueil" className="grid h-10 w-10 place-items-center rounded-xl border border-black/10 bg-white hover:bg-[#edf4df]"><ArrowLeft size={17}/></Link>
            <Link href="/" className="text-xl font-black tracking-tight">mivoraly<span className="text-[#8cb63d]">.</span></Link>
            <span className="hidden rounded-full bg-[#eaf2dd] px-3 py-1 text-[10px] font-bold text-[#55752a] sm:inline">ESPACE DE TRAVAIL</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-[11px] text-[#788174] sm:inline">{notice}</span>
            <button onClick={saveDraft} className="inline-flex items-center gap-2 rounded-full bg-[#111713] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#2b382c]"><Save size={14}/> Enregistrer</button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1440px] gap-5 px-4 py-6 md:grid-cols-[270px_1fr] md:px-8 md:py-9">
        <aside className="rounded-2xl border border-black/10 bg-white p-4">
          <div className="mb-5 flex items-center justify-between">
            <div><p className="text-[10px] font-black tracking-[.16em] text-[#8b9387]">VOTRE ESPACE</p><h2 className="mt-1 text-lg font-black">Documents</h2></div>
            <button onClick={newDraft} aria-label="Nouveau document" className="grid h-9 w-9 place-items-center rounded-xl bg-[#eaf2dd] text-[#55752a] hover:bg-[#dcebbf]"><FilePlus2 size={17}/></button>
          </div>
          <button onClick={newDraft} className="mb-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#b8c5a5] py-3 text-xs font-bold text-[#607c3c] hover:bg-[#f5f8ef]"><FilePlus2 size={15}/> Créer un document</button>
          <p className="mb-2 text-[9px] font-black tracking-[.15em] text-[#a0a79b]">RÉCENTS · {drafts.length}</p>
          <div className="space-y-1">
            {drafts.map((draft) => <div key={draft.id} className={"group flex items-center gap-1 rounded-xl p-2 " + (activeId === draft.id ? "bg-[#f0f4e9]" : "hover:bg-[#f7f8f4]")}>
              <button onClick={() => openDraft(draft)} className="min-w-0 flex-1 text-left"><span className="block truncate text-xs font-bold">{draft.title}</span><span className="mt-1 block text-[10px] text-[#92998e]">{new Date(draft.updatedAt).toLocaleDateString("fr-FR")}</span></button>
              <button onClick={() => deleteDraft(draft.id)} aria-label={"Supprimer " + draft.title} className="rounded-lg p-2 text-[#a0a79b] opacity-70 hover:bg-white hover:text-red-600"><Trash2 size={13}/></button>
            </div>)}
            {ready && drafts.length === 0 && <p className="rounded-xl bg-[#f7f8f4] p-3 text-[11px] leading-5 text-[#899184]">Aucun document pour le moment. Créez votre premier document.</p>}
          </div>
          <div className="mt-8 rounded-xl bg-[#f2f6e9] p-3"><div className="flex items-center gap-2 text-xs font-black"><Sparkles size={14} className="text-[#789a43]"/> Mivoraly</div><p className="mt-2 text-[10px] leading-5 text-[#737d69]">Votre espace de rédaction est prêt. L'assistant IA sera activé après configuration sécurisée du service IA.</p></div>
        </aside>

        <section className="min-h-[70vh] rounded-2xl border border-black/10 bg-white p-5 shadow-sm md:p-9">
          <div className="mx-auto max-w-[820px]">
            <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-black/5 pb-5">
              <div><p className="text-[10px] font-black tracking-[.16em] text-[#8b9387]">ATELIER DE RÉDACTION</p><p className="mt-1 text-xs text-[#8b9387]">Un espace simple pour structurer vos idées.</p></div>
              <div className="flex gap-2"><button onClick={copyText} className="inline-flex items-center gap-2 rounded-full border border-black/10 px-3 py-2 text-[11px] font-bold hover:bg-[#f5f7f1]"><Copy size={13}/> Copier</button><button onClick={downloadText} className="inline-flex items-center gap-2 rounded-full border border-black/10 px-3 py-2 text-[11px] font-bold hover:bg-[#f5f7f1]"><Download size={13}/> Télécharger</button></div>
            </div>
            <input aria-label="Titre du document" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Titre de votre document" className="mb-5 w-full border-0 bg-transparent text-3xl font-black tracking-[-.05em] outline-none placeholder:text-[#c2c8bc] md:text-4xl"/>
            <textarea aria-label="Contenu du document" value={body} onChange={(event) => setBody(event.target.value)} placeholder="Commencez à écrire ici…\n\nDéposez vos idées, préparez un plan, rédigez un brouillon. Vous pourrez enregistrer votre travail et le retrouver dans la liste à gauche." className="min-h-[48vh] w-full resize-y border-0 bg-transparent text-[15px] leading-8 text-[#303a31] outline-none placeholder:text-[#b0b8aa]"/>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-black/5 pt-4 text-[10px] text-[#92998e]"><span>{words} mot{words > 1 ? "s" : ""} · {body.length} caractères</span><span>{notice}</span></div>
            <div className="mt-6 rounded-xl border border-[#e6ebdf] bg-[#fafbf8] p-4"><div className="flex items-center gap-2 text-xs font-black"><Sparkles size={14} className="text-[#789a43]"/> Assistant IA</div><p className="mt-2 text-xs leading-5 text-[#7b8477]">La génération IA n'est pas encore connectée : aucune réponse artificielle ne sera simulée ici. Les outils de rédaction, d'enregistrement local, de copie et de téléchargement fonctionnent dès maintenant.</p></div>
          </div>
        </section>
      </div>
      <footer className="mx-auto max-w-[1440px] px-6 pb-8 text-center text-[10px] text-[#9aa194]">Mivoraly · Les documents de cet espace sont stockés localement dans ce navigateur, pas sur un compte en ligne.</footer>
    </main>
  );
}
