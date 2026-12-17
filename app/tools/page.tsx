"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, Copy, Download, Search, Sparkles, Wand2, ListChecks, RotateCcw } from "lucide-react";

type Tool = { id: string; name: string; category: string; description: string };
const tools: Tool[] = [
  {id:"uppercase",name:"MAJUSCULES",category:"Texte",description:"Convertir le texte en majuscules."},
  {id:"lowercase",name:"minuscules",category:"Texte",description:"Convertir le texte en minuscules."},
  {id:"title",name:"Casse de titre",category:"Texte",description:"Mettre une majuscule au début de chaque mot."},
  {id:"sentence",name:"Casse de phrase",category:"Texte",description:"Mettre en forme des phrases lisibles."},
  {id:"trim",name:"Nettoyer le texte",category:"Texte",description:"Supprimer les espaces inutiles."},
  {id:"spaces",name:"Espaces multiples",category:"Texte",description:"Réduire les espaces et tabulations répétés."},
  {id:"blank",name:"Lignes vides",category:"Texte",description:"Supprimer les lignes vides."},
  {id:"dedupe",name:"Lignes en double",category:"Organisation",description:"Supprimer les lignes répétées en conservant l'ordre."},
  {id:"sort",name:"Trier les lignes",category:"Organisation",description:"Classer les lignes par ordre alphabétique."},
  {id:"reverse",name:"Inverser les lignes",category:"Organisation",description:"Inverser l'ordre des lignes."},
  {id:"number",name:"Numéroter les lignes",category:"Organisation",description:"Ajouter un numéro devant chaque ligne."},
  {id:"count",name:"Statistiques du texte",category:"Analyse",description:"Compter mots, caractères, phrases et lignes."},
  {id:"reading",name:"Temps de lecture",category:"Analyse",description:"Estimer le temps de lecture à voix silencieuse."},
  {id:"emails",name:"Extraire les emails",category:"Analyse",description:"Repérer les adresses email dans un texte."},
  {id:"urls",name:"Extraire les liens",category:"Analyse",description:"Repérer les URL présentes dans un texte."},
  {id:"unique",name:"Mots uniques",category:"Analyse",description:"Lister les mots distincts du texte."},
  {id:"frequency",name:"Fréquence des mots",category:"Analyse",description:"Classer les mots les plus utilisés."},
  {id:"removeaccents",name:"Supprimer les accents",category:"Texte",description:"Convertir les lettres accentuées."},
  {id:"reverseText",name:"Texte à l'envers",category:"Texte",description:"Inverser tous les caractères."},
  {id:"punctuation",name:"Nettoyer la ponctuation",category:"Texte",description:"Supprimer les signes de ponctuation."},
  {id:"slug",name:"Générateur de slug",category:"Web",description:"Créer une adresse courte adaptée au web."},
  {id:"urlencode",name:"Encoder URL",category:"Web",description:"Encoder un texte pour une adresse URL."},
  {id:"urldecode",name:"Décoder URL",category:"Web",description:"Décoder un texte encodé pour une URL."},
  {id:"htmlencode",name:"Encoder HTML",category:"Web",description:"Échapper les caractères spéciaux HTML."},
  {id:"htmldecode",name:"Décoder HTML",category:"Web",description:"Lire les entités HTML courantes."},
  {id:"jsonpretty",name:"Formater JSON",category:"Développeur",description:"Valider et indenter un JSON."},
  {id:"jsonmin",name:"Compresser JSON",category:"Développeur",description:"Réduire un JSON à son format compact."},
  {id:"jsonkeys",name:"Lister les clés JSON",category:"Développeur",description:"Afficher les clés d'un objet JSON."},
  {id:"base64encode",name:"Encoder Base64",category:"Développeur",description:"Encoder du texte en Base64 UTF-8."},
  {id:"base64decode",name:"Décoder Base64",category:"Développeur",description:"Décoder une chaîne Base64 UTF-8."},
  {id:"csvtsv",name:"CSV vers TSV",category:"Développeur",description:"Convertir les séparateurs virgule en tabulations."},
  {id:"tsvcsv",name:"TSV vers CSV",category:"Développeur",description:"Convertir les tabulations en virgules."},
  {id:"camel",name:"camelCase",category:"Développeur",description:"Convertir un texte en camelCase."},
  {id:"snake",name:"snake_case",category:"Développeur",description:"Convertir un texte en snake_case."},
  {id:"kebab",name:"kebab-case",category:"Développeur",description:"Convertir un texte en kebab-case."},
  {id:"uuid",name:"Générateur UUID",category:"Développeur",description:"Créer un identifiant UUID v4 aléatoire."},
];

function toBase64(value: string) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  bytes.forEach((b) => binary += String.fromCharCode(b));
  return btoa(binary);
}
function fromBase64(value: string) {
  const binary = atob(value.trim());
  return new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
}
function slugify(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function words(value: string) {
  return value.toLocaleLowerCase("fr-FR").match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? [];
}
function transform(id: string, value: string): string {
  const lines = value.split("\n");
  const parts = value.trim().split(/\s+/).filter(Boolean);
  switch (id) {
    case "uppercase": return value.toLocaleUpperCase("fr-FR");
    case "lowercase": return value.toLocaleLowerCase("fr-FR");
    case "title": return value.toLocaleLowerCase("fr-FR").replace(/(^|[\s'’-])([\p{L}\p{N}])/gu, (_, sep, letter) => sep + letter.toLocaleUpperCase("fr-FR"));
    case "sentence": return value.toLocaleLowerCase("fr-FR").replace(/(^|[.!?]\s+)([\p{L}])/gu, (_, sep, letter) => sep + letter.toLocaleUpperCase("fr-FR"));
    case "trim": return lines.map(line => line.trim().replace(/[ \t]+/g, " ")).join("\n").trim();
    case "spaces": return value.replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n");
    case "blank": return lines.filter(line => line.trim()).join("\n");
    case "dedupe": { const seen = new Set<string>(); return lines.filter(line => { const key = line.trim(); if (!key || seen.has(key)) return false; seen.add(key); return true; }).join("\n"); }
    case "sort": return lines.sort((a,b) => a.localeCompare(b,"fr",{sensitivity:"base"})).join("\n");
    case "reverse": return [...lines].reverse().join("\n");
    case "number": return lines.map((line,i) => String(i+1).padStart(2,"0") + ". " + line).join("\n");
    case "count": return `Mots : ${words(value).length}\nCaractères : ${value.length}\nCaractères (sans espaces) : ${value.replace(/\s/g,"").length}\nLignes : ${value ? lines.length : 0}\nPhrases estimées : ${(value.match(/[.!?]+(?=\s|$)/g) ?? []).length}\nParagraphes : ${value.trim() ? value.trim().split(/\n\s*\n/).length : 0}`;
    case "reading": return `Mots : ${words(value).length}\nTemps de lecture estimé : ${Math.max(1,Math.ceil(words(value).length/220))} minute(s) (base 220 mots/minute).`;
    case "emails": return [...new Set(value.match(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g) ?? [])].join("\n");
    case "urls": return [...new Set(value.match(/https?:\/\/[^\s<>"']+/g) ?? [])].join("\n");
    case "unique": return [...new Set(words(value))].sort((a,b)=>a.localeCompare(b,"fr")).join("\n");
    case "frequency": { const counts = new Map<string,number>(); words(value).forEach(w=>counts.set(w,(counts.get(w)??0)+1)); return [...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"fr")).map(([w,n])=>`${w} : ${n}`).join("\n"); }
    case "removeaccents": return value.normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    case "reverseText": return [...value].reverse().join("");
    case "punctuation": return value.replace(/[\p{P}\p{S}]/gu," ");
    case "slug": return slugify(value);
    case "urlencode": return encodeURIComponent(value);
    case "urldecode": return decodeURIComponent(value);
    case "htmlencode": return escapeHtml(value);
    case "htmldecode": { const el=document.createElement("textarea"); el.innerHTML=value; return el.value; }
    case "jsonpretty": return JSON.stringify(JSON.parse(value),null,2);
    case "jsonmin": return JSON.stringify(JSON.parse(value));
    case "jsonkeys": { const parsed=JSON.parse(value); if (!parsed || typeof parsed!=="object" || Array.isArray(parsed)) throw new Error("Le JSON doit être un objet."); return Object.keys(parsed).join("\n"); }
    case "base64encode": return toBase64(value);
    case "base64decode": return fromBase64(value);
    case "csvtsv": return value.split("\n").map(line=>line.replace(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/g,"\t")).join("\n");
    case "tsvcsv": return lines.map(line=>line.split("\t").map(cell=>/[",\n]/.test(cell)?'"'+cell.replace(/"/g,'""')+'"':cell).join(",")).join("\n");
    case "camel": return slugify(value).replace(/-([a-z0-9])/g,(_,c:string)=>c.toUpperCase());
    case "snake": return slugify(value).replace(/-/g,"_");
    case "kebab": return slugify(value);
    case "uuid": return typeof crypto!=="undefined" && "randomUUID" in crypto ? crypto.randomUUID() : "UUID indisponible dans ce navigateur";
    default: return value;
  }
}

export default function ToolsPage() {
  const [input,setInput]=useState("");
  const [selected,setSelected]=useState("uppercase");
  const [category,setCategory]=useState("Tous");
  const [query,setQuery]=useState("");
  const [message,setMessage]=useState("");
  const tool=tools.find(item=>item.id===selected)!;
  const output=useMemo(()=>{try{return transform(selected,input);}catch(error){return "Erreur : "+(error instanceof Error?error.message:"entrée invalide");}},[input,selected]);
  const isError=output.startsWith("Erreur :");
  const visibleTools=tools.filter(t=>(category==="Tous"||t.category===category)&&(`${t.name} ${t.description}`.toLocaleLowerCase("fr").includes(query.toLocaleLowerCase("fr"))));
  const categories=["Tous",...Array.from(new Set(tools.map(t=>t.category)))];
  async function copyOutput(){try{await navigator.clipboard.writeText(output);setMessage("Résultat copié.");}catch{setMessage("Copie indisponible dans ce navigateur.");}}
  function downloadOutput(){const blob=new Blob([output],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="mivoraly-resultat.txt";a.click();URL.revokeObjectURL(url);setMessage("Fichier téléchargé.");}

  return <main className="min-h-screen bg-[#090a10] text-white">
    <header className="border-b border-white/10 bg-[#10121b]"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5"><Link href="/" className="text-xl font-black tracking-tight">mivoraly<span className="text-violet-400">.</span></Link><Link href="/workspace/" className="rounded-full border border-white/15 px-4 py-2 text-xs font-bold hover:bg-white/10">Mon espace ↗</Link></div></header>
    <div className="mx-auto max-w-7xl px-5 py-12 md:py-16">
      <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-white/45 hover:text-white"><ArrowLeft size={14}/> Accueil</Link>
      <div className="mt-7 max-w-3xl"><p className="flex items-center gap-2 text-[10px] font-black tracking-[.22em] text-[#c5f47c]"><Sparkles size={14}/> LA BOÎTE À OUTILS MIVORALY</p><h1 className="mt-4 text-4xl font-black tracking-[-.05em] md:text-6xl">35 outils. Un seul espace.</h1><p className="mt-5 text-sm leading-7 text-white/55">Transformez, analysez, nettoyez et convertissez vos contenus. Les traitements sont effectués localement dans votre navigateur : vos textes ne sont pas envoyés à un serveur.</p></div>
      <div className="mt-10 grid gap-6 lg:grid-cols-[350px_1fr]">
        <aside className="rounded-3xl border border-white/10 bg-[#12141d] p-5">
          <div className="flex items-center gap-2 text-sm font-black"><ListChecks size={17} className="text-[#c5f47c]"/> Bibliothèque · {tools.length} outils</div>
          <div className="relative mt-4"><Search size={14} className="absolute left-3 top-3 text-white/35"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher un outil…" className="w-full rounded-xl border border-white/10 bg-[#0b0d13] py-2.5 pl-9 pr-3 text-xs text-white outline-none focus:border-violet-400/60"/></div>
          <div className="mt-4 flex flex-wrap gap-2">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={"rounded-full px-3 py-2 text-[10px] font-bold "+(category===c?"bg-[#c5f47c] text-[#10131a]":"bg-white/[.06] text-white/55 hover:bg-white/10")}>{c}</button>)}</div>
          <div className="mt-5 max-h-[620px] space-y-1 overflow-y-auto pr-1">{visibleTools.map(t=><button key={t.id} onClick={()=>{setSelected(t.id);setMessage("");}} className={"w-full rounded-xl px-3 py-3 text-left transition "+(selected===t.id?"bg-violet-500/15 text-violet-200 ring-1 ring-violet-400/30":"text-white/65 hover:bg-white/[.05]")}><span className="block text-xs font-extrabold">{t.name}</span><span className="mt-1 block text-[10px] text-white/35">{t.category}</span></button>)}{visibleTools.length===0&&<p className="px-3 py-5 text-xs text-white/40">Aucun outil trouvé.</p>}</div>
        </aside>
        <section className="rounded-3xl border border-white/10 bg-[#12141d] p-5 md:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[9px] font-black tracking-[.18em] text-violet-300">{tool.category.toUpperCase()}</p><h2 className="mt-2 text-2xl font-black">{tool.name}</h2><p className="mt-2 text-xs text-white/45">{tool.description}</p></div><span className="rounded-full border border-[#c5f47c]/20 bg-[#c5f47c]/10 px-3 py-1.5 text-[9px] font-bold text-[#c5f47c]">● Traitement local</span></div>
          <label className="mt-7 block text-[10px] font-black tracking-widest text-white/45">VOTRE TEXTE / DONNÉES</label>
          <textarea value={input} onChange={e=>{setInput(e.target.value);setMessage("");}} placeholder="Collez ou saisissez votre contenu ici…" className="mt-3 min-h-[220px] w-full resize-y rounded-2xl border border-white/10 bg-[#0b0d13] p-4 text-sm leading-7 text-white outline-none placeholder:text-white/25 focus:border-violet-400/60"/>
          <div className="mt-2 flex flex-wrap gap-4 text-[10px] text-white/35"><span>{input.trim()?words(input).length:0} mot(s)</span><span>{input.length} caractère(s)</span><span>{input?input.split("\n").length:0} ligne(s)</span></div>
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3"><label className="text-[10px] font-black tracking-widest text-white/45">RÉSULTAT</label><div className="flex gap-2"><button onClick={()=>{setInput("");setMessage("");}} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-[10px] font-bold hover:bg-white/10"><RotateCcw size={13}/> Effacer</button><button onClick={copyOutput} disabled={!output||isError} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-[10px] font-bold hover:bg-white/10 disabled:opacity-30"><Copy size={13}/> Copier</button><button onClick={downloadOutput} disabled={!output||isError} className="inline-flex items-center gap-2 rounded-full bg-[#c5f47c] px-4 py-2.5 text-[10px] font-black text-[#10131a] hover:bg-[#d8ff9b] disabled:opacity-30"><Download size={13}/> Télécharger</button></div></div>
          <pre aria-live="polite" className={"mt-3 min-h-[180px] overflow-auto whitespace-pre-wrap break-words rounded-2xl border p-4 text-xs leading-6 "+(isError?"border-red-400/30 bg-red-950/20 text-red-200":"border-white/10 bg-[#0b0d13] text-white/80")}>{output||"Le résultat apparaîtra ici dès que vous saisirez du contenu."}</pre>
          {message&&<p role="status" className="mt-3 text-xs text-[#c5f47c]">{message}</p>}
          <div className="mt-6 rounded-xl border border-white/10 bg-white/[.03] p-4 text-[10px] leading-5 text-white/40"><Wand2 size={14} className="mb-2 text-violet-300"/> Ces outils fonctionnent sans compte ni clé API. Les outils IA, la synchronisation cloud et les paiements nécessitent encore un backend sécurisé : ils ne sont pas simulés ici.</div>
        </section>
      </div>
      <p className="mt-10 text-center text-[10px] text-white/30">Mivoraly · Outils locaux · Vos données restent dans votre navigateur.</p>
    </div>
  </main>;
}
