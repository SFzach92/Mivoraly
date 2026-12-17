"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, Copy, Download, Sparkles, Wand2, FileText, Search, Code2, ListChecks } from "lucide-react";

type Tool = { id: string; name: string; category: string; description: string };
const tools: Tool[] = [
  {id:"uppercase",name:"MAJUSCULES",category:"Texte",description:"Convertir tout le texte en majuscules."},
  {id:"lowercase",name:"minuscules",category:"Texte",description:"Convertir tout le texte en minuscules."},
  {id:"title",name:"Casse de titre",category:"Texte",description:"Mettre une majuscule au début de chaque mot."},
  {id:"trim",name:"Nettoyer le texte",category:"Texte",description:"Supprimer les espaces inutiles et nettoyer chaque ligne."},
  {id:"spaces",name:"Espaces multiples",category:"Texte",description:"Réduire les espaces et tabulations répétés."},
  {id:"blank",name:"Lignes vides",category:"Texte",description:"Supprimer les lignes vides."},
  {id:"dedupe",name:"Lignes en double",category:"Organisation",description:"Supprimer les lignes répétées en conservant leur ordre."},
  {id:"sort",name:"Trier les lignes",category:"Organisation",description:"Classer les lignes par ordre alphabétique."},
  {id:"reverse",name:"Inverser les lignes",category:"Organisation",description:"Inverser l'ordre des lignes."},
  {id:"number",name:"Numéroter les lignes",category:"Organisation",description:"Ajouter un numéro devant chaque ligne."},
  {id:"slug",name:"Générateur de slug",category:"Web",description:"Créer une adresse courte adaptée au web."},
  {id:"jsonpretty",name:"Formater JSON",category:"Développeur",description:"Vérifier et mettre en forme un JSON."},
  {id:"jsonmin",name:"Compresser JSON",category:"Développeur",description:"Réduire un JSON à son format compact."},
  {id:"urlencode",name:"Encoder URL",category:"Web",description:"Encoder un texte pour une adresse URL."},
  {id:"urldecode",name:"Décoder URL",category:"Web",description:"Décoder un texte encodé pour une URL."},
  {id:"base64encode",name:"Encoder Base64",category:"Développeur",description:"Encoder du texte en Base64 (UTF-8)."},
  {id:"base64decode",name:"Décoder Base64",category:"Développeur",description:"Décoder une chaîne Base64 en UTF-8."},
];

function toBase64(value: string) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  bytes.forEach((b) => binary += String.fromCharCode(b));
  return btoa(binary);
}
function fromBase64(value: string) {
  const binary = atob(value.trim());
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export default function ToolsPage() {
  const [input, setInput] = useState("");
  const [selected, setSelected] = useState("uppercase");
  const [message, setMessage] = useState("");
  const tool = tools.find((item) => item.id === selected)!;
  const output = useMemo(() => {
    try {
      switch (selected) {
        case "uppercase": return input.toLocaleUpperCase("fr-FR");
        case "lowercase": return input.toLocaleLowerCase("fr-FR");
        case "title": return input.toLocaleLowerCase("fr-FR").replace(/(^|[\\s'’-])([\\p{L}\\p{N}])/gu, (_, sep, letter) => sep + letter.toLocaleUpperCase("fr-FR"));
        case "trim": return input.split("\\n").map((line) => line.trim().replace(/[ \\t]+/g, " ")).join("\\n").trim();
        case "spaces": return input.replace(/[ \\t]{2,}/g, " ").replace(/\\n{3,}/g, "\\n\\n");
        case "blank": return input.split("\\n").filter((line) => line.trim().length > 0).join("\\n");
        case "dedupe": { const seen = new Set<string>(); return input.split("\\n").filter((line) => { const key=line.trim(); if (!key || seen.has(key)) return false; seen.add(key); return true; }).join("\\n"); }
        case "sort": return input.split("\\n").sort((a,b)=>a.localeCompare(b,"fr",{sensitivity:"base"})).join("\\n");
        case "reverse": return input.split("\\n").reverse().join("\\n");
        case "number": return input.split("\\n").map((line,i)=>String(i+1).padStart(2,"0")+". "+line).join("\\n");
        case "slug": return input.normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
        case "jsonpretty": return JSON.stringify(JSON.parse(input),null,2);
        case "jsonmin": return JSON.stringify(JSON.parse(input));
        case "urlencode": return encodeURIComponent(input);
        case "urldecode": return decodeURIComponent(input);
        case "base64encode": return toBase64(input);
        case "base64decode": return fromBase64(input);
        default: return input;
      }
    } catch (error) {
      return "Erreur : " + (error instanceof Error ? error.message : "entrée invalide");
    }
  }, [input, selected]);
  const wordCount = input.trim() ? input.trim().split(/\\s+/).length : 0;
  const isError = output.startsWith("Erreur :");
  async function copyOutput() {
    try { await navigator.clipboard.writeText(output); setMessage("Résultat copié."); }
    catch { setMessage("Copie indisponible dans ce navigateur."); }
  }
  function downloadOutput() {
    const blob = new Blob([output], {type:"text/plain;charset=utf-8"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href=url; a.download="mivoraly-resultat.txt"; a.click();
    URL.revokeObjectURL(url); setMessage("Fichier téléchargé.");
  }
  const categories = ["Tous", "Texte", "Organisation", "Web", "Développeur"];
  const [category, setCategory] = useState("Tous");
  const visibleTools = category === "Tous" ? tools : tools.filter((t)=>t.category===category);

  return <main className="min-h-screen bg-[#090a10] text-white">
    <header className="border-b border-white/10 bg-[#10121b]">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
        <Link href="/" className="text-xl font-black tracking-tight">mivoraly<span className="text-violet-400">.</span></Link>
        <Link href="/workspace/" className="rounded-full border border-white/15 px-4 py-2 text-xs font-bold hover:bg-white/10">Mon espace ↗</Link>
      </div>
    </header>
    <div className="mx-auto max-w-7xl px-5 py-12 md:py-16">
      <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-white/45 hover:text-white"><ArrowLeft size={14}/> Accueil</Link>
      <div className="mt-7 max-w-3xl">
        <p className="flex items-center gap-2 text-[10px] font-black tracking-[.22em] text-[#c5f47c]"><Sparkles size={14}/> LA BOÎTE À OUTILS MIVORALY</p>
        <h1 className="mt-4 text-4xl font-black tracking-[-.05em] md:text-6xl">Vos outils, au même endroit.</h1>
        <p className="mt-5 text-sm leading-7 text-white/55">Une collection d'outils pratiques pour transformer, organiser et vérifier vos textes. Les traitements sont effectués localement dans votre navigateur.</p>
      </div>
      <div className="mt-10 grid gap-6 lg:grid-cols-[330px_1fr]">
        <aside className="rounded-3xl border border-white/10 bg-[#12141d] p-5">
          <div className="flex items-center gap-2 text-sm font-black"><ListChecks size={17} className="text-[#c5f47c]"/> Bibliothèque d'outils</div>
          <div className="mt-4 flex flex-wrap gap-2">{categories.map((c)=><button key={c} onClick={()=>setCategory(c)} className={"rounded-full px-3 py-2 text-[10px] font-bold "+(category===c?"bg-[#c5f47c] text-[#10131a]":"bg-white/[.06] text-white/55 hover:bg-white/10")}>{c}</button>)}</div>
          <div className="mt-5 space-y-1">{visibleTools.map((t)=><button key={t.id} onClick={()=>{setSelected(t.id);setMessage("");}} className={"w-full rounded-xl px-3 py-3 text-left transition "+(selected===t.id?"bg-violet-500/15 text-violet-200 ring-1 ring-violet-400/30":"text-white/65 hover:bg-white/[.05]")}><span className="block text-xs font-extrabold">{t.name}</span><span className="mt-1 block text-[10px] text-white/35">{t.category}</span></button>)}</div>
        </aside>
        <section className="rounded-3xl border border-white/10 bg-[#12141d] p-5 md:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[9px] font-black tracking-[.18em] text-violet-300">{tool.category.toUpperCase()}</p><h2 className="mt-2 text-2xl font-black">{tool.name}</h2><p className="mt-2 text-xs text-white/45">{tool.description}</p></div><span className="rounded-full border border-[#c5f47c]/20 bg-[#c5f47c]/10 px-3 py-1.5 text-[9px] font-bold text-[#c5f47c]">● Disponible</span></div>
          <label className="mt-7 block text-[10px] font-black tracking-widest text-white/45">VOTRE TEXTE / DONNÉES</label>
          <textarea value={input} onChange={(e)=>{setInput(e.target.value);setMessage("");}} placeholder="Collez ou saisissez votre contenu ici…" className="mt-3 min-h-[220px] w-full resize-y rounded-2xl border border-white/10 bg-[#0b0d13] p-4 text-sm leading-7 text-white outline-none placeholder:text-white/25 focus:border-violet-400/60"/>
          <div className="mt-2 flex flex-wrap gap-4 text-[10px] text-white/35"><span>{wordCount} mot(s)</span><span>{input.length} caractère(s)</span><span>{input ? input.split("\\n").length : 0} ligne(s)</span></div>
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3"><label className="text-[10px] font-black tracking-widest text-white/45">RÉSULTAT</label><div className="flex gap-2"><button onClick={copyOutput} disabled={!output || isError} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-[10px] font-bold hover:bg-white/10 disabled:opacity-30"><Copy size={13}/> Copier</button><button onClick={downloadOutput} disabled={!output || isError} className="inline-flex items-center gap-2 rounded-full bg-[#c5f47c] px-4 py-2.5 text-[10px] font-black text-[#10131a] hover:bg-[#d8ff9b] disabled:opacity-30"><Download size={13}/> Télécharger</button></div></div>
          <pre aria-live="polite" className={"mt-3 min-h-[180px] overflow-auto whitespace-pre-wrap break-words rounded-2xl border p-4 text-xs leading-6 "+(isError?"border-red-400/30 bg-red-950/20 text-red-200":"border-white/10 bg-[#0b0d13] text-white/80")}>{output || "Le résultat apparaîtra ici dès que vous saisirez du contenu."}</pre>
          {message&&<p role="status" className="mt-3 text-xs text-[#c5f47c]">{message}</p>}
          <div className="mt-6 rounded-xl border border-white/10 bg-white/[.03] p-4 text-[10px] leading-5 text-white/40"><Wand2 size={14} className="mb-2 text-violet-300"/> Astuce : choisissez un outil dans la colonne de gauche. Les outils JSON affichent une erreur explicite si les données ne sont pas valides. Aucun contenu n'est envoyé à un serveur.</div>
        </section>
      </div>
      <p className="mt-10 text-center text-[10px] text-white/30">Mivoraly · Outils locaux · Vos données restent dans votre navigateur.</p>
    </div>
  </main>;
}
