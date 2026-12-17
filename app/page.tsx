"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check, ChevronDown, Command, FileText, FolderOpen, ListChecks, Menu, PenLine, Search, ShieldCheck, Sparkles, X, Zap } from "lucide-react";

const tools = [
  { icon: PenLine, number: "01", title: "Rédigez sans repartir de zéro", description: "Démarrez avec une page blanche ou un modèle d’email, de compte rendu ou de projet." },
  { icon: FolderOpen, number: "02", title: "Retrouvez vos documents", description: "Gardez vos brouillons dans une bibliothèque et retrouvez-les grâce à la recherche." },
  { icon: ListChecks, number: "03", title: "Structurez vos idées", description: "Nettoyez les espaces, ajoutez des puces et mettez votre texte en forme en quelques clics." },
  { icon: FileText, number: "04", title: "Emportez votre travail", description: "Copiez vos textes ou exportez-les en fichiers TXT et Markdown." },
];
const questions = [
  ["Comment mes documents sont-ils enregistrés ?", "Ils sont sauvegardés automatiquement dans le stockage local de votre navigateur, sur cet appareil."],
  ["Puis-je retrouver mes documents sur un autre appareil ?", "Pas encore. La synchronisation cloud et les comptes utilisateurs ne sont pas encore disponibles."],
  ["Mivoraly génère-t-il déjà des textes avec l’IA ?", "Non. L’assistant IA n’est pas encore connecté. Les fonctions disponibles sont celles de l’atelier de rédaction."],
  ["Les abonnements sont-ils ouverts ?", "Non. Les paiements et les abonnements ne sont pas activés. L’espace de rédaction est accessible gratuitement pour le moment."],
];

export default function Home() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <main className="dark-site min-h-screen overflow-hidden bg-[#08090d] text-[#f4f4f5]">
      <div className="border-b border-white/10 bg-[#15162b] px-4 py-2.5 text-center text-[11px] font-medium tracking-wide text-white/70">
        <Sparkles className="mr-2 inline text-[#b8f36b]" size={13} /> Un espace simple pour faire avancer vos idées.
      </div>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b0c11]/90 backdrop-blur-xl">
        <nav className="mx-auto flex h-[76px] max-w-[1200px] items-center justify-between px-5 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-[#20213d] text-[#c5f47c] shadow-lg shadow-indigo-950/10"><Command size={19}/></span>
            <span className="text-[22px] font-black tracking-[-1.3px]">mivoraly<span className="text-[#8b6cf6]">.</span></span>
          </Link>
          <div className="hidden items-center gap-8 text-[12px] font-bold text-white/55 md:flex">
            <a className="transition hover:text-[#7658e8]" href="#outils">L’espace</a>
            <a className="transition hover:text-[#7658e8]" href="#fonctionnement">Comment ça marche</a>
            <a className="transition hover:text-[#7658e8]" href="#questions">Questions</a>
          </div>
          <div className="hidden items-center gap-4 md:flex">
            <Link href="/workspace/" className="text-[12px] font-extrabold text-white/80 transition hover:text-[#7658e8]">Mon espace</Link>
            <Link href="/workspace/" className="inline-flex items-center gap-2 rounded-full bg-[#20213d] px-5 py-3 text-[12px] font-extrabold text-white shadow-lg shadow-indigo-950/15 transition hover:-translate-y-0.5 hover:bg-[#34365b]">Ouvrir Mivoraly <ArrowUpRight size={14}/></Link>
          </div>
          <button aria-label="Ouvrir le menu" onClick={() => setMobileOpen(!mobileOpen)} className="rounded-xl border border-white/15 p-2.5 md:hidden">{mobileOpen ? <X size={18}/> : <Menu size={18}/>}</button>
        </nav>
        {mobileOpen && <div className="flex flex-col gap-4 border-t border-white/10 bg-[#111218] px-6 py-5 text-sm font-bold md:hidden"><a href="#outils" onClick={() => setMobileOpen(false)}>L’espace</a><a href="#fonctionnement" onClick={() => setMobileOpen(false)}>Comment ça marche</a><a href="#questions" onClick={() => setMobileOpen(false)}>Questions</a><Link href="/workspace/" onClick={() => setMobileOpen(false)}>Ouvrir mon espace ↗</Link></div>}
      </header>

      <section className="relative isolate bg-[#17182f] pb-24 pt-16 text-white md:pb-32 md:pt-24">
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-25" style={{backgroundImage:"radial-gradient(#9b91df 0.8px, transparent 0.8px)",backgroundSize:"24px 24px"}}/>
        <div className="pointer-events-none absolute -right-32 top-0 -z-10 h-[520px] w-[520px] rounded-full bg-[#7758ee]/30 blur-[110px]"/>
        <div className="mx-auto grid max-w-[1200px] items-center gap-16 px-5 lg:grid-cols-[.95fr_1.05fr] lg:px-8">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.07] px-4 py-2 text-[10px] font-extrabold tracking-[.15em] text-[#d7d2ff]"><span className="h-2 w-2 rounded-full bg-[#b8f36b] shadow-[0_0_12px_#b8f36b]"/> VOTRE ATELIER DE RÉDACTION</div>
            <h1 className="max-w-[620px] text-[clamp(48px,6.6vw,78px)] font-black leading-[.99] tracking-[-.075em]">Vos idées méritent un <span className="bg-gradient-to-r from-[#c5f47c] to-[#9de7cf] bg-clip-text text-transparent">bel espace.</span></h1>
            <p className="mt-7 max-w-[480px] text-[15px] leading-7 text-white/60">Rédigez, organisez et retrouvez vos documents dans un espace clair, agréable et facile à utiliser.</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/workspace/" className="inline-flex items-center justify-center gap-3 rounded-full bg-[#c5f47c] px-7 py-4 text-[12px] font-black text-[#1b2030] shadow-xl shadow-[#c5f47c]/10 transition hover:-translate-y-1 hover:bg-[#d4ff91]">Découvrir mon espace <ArrowUpRight size={16}/></Link>
              <a href="#outils" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-7 py-4 text-[12px] font-bold text-white/80 transition hover:bg-white/10">Explorer les outils <ArrowDownRight size={15}/></a>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-[10px] font-semibold text-white/45"><span className="flex items-center gap-2"><ShieldCheck size={14} className="text-[#c5f47c]"/> Sans compte</span><span className="flex items-center gap-2"><Zap size={14} className="text-[#c5f47c]"/> Enregistrement automatique</span><span className="flex items-center gap-2"><FileText size={14} className="text-[#c5f47c]"/> Export de documents</span></div>
          </div>
          <div className="relative mx-auto w-full max-w-[570px]">
            <div className="absolute -inset-6 rounded-[36px] bg-gradient-to-br from-[#8d73ff]/30 to-[#c5f47c]/10 blur-2xl"/>
            <div className="relative rotate-[1deg] overflow-hidden rounded-[24px] border border-white/15 bg-white text-white shadow-[0_35px_100px_rgba(0,0,0,.4)]">
              <div className="flex h-14 items-center justify-between border-b border-white/10 px-5"><div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#ff817d]"/><span className="h-2 w-2 rounded-full bg-[#f5c65e]"/><span className="h-2 w-2 rounded-full bg-[#8bcf83]"/></div><span className="text-[10px] font-bold tracking-wide text-[#999bb0]">MIVORALY · ESPACE</span><span className="w-8"/></div>
              <div className="grid min-h-[330px] grid-cols-[116px_1fr] sm:grid-cols-[145px_1fr]">
                <aside className="border-r border-[#eff0f5] bg-[#171821] p-3"><div className="mb-5 flex items-center gap-2 px-1 text-[10px] font-black"><span className="grid h-6 w-6 place-items-center rounded-lg bg-[#242542] text-[#c5f47c]"><Command size={12}/></span>mivoraly</div><p className="mb-2 px-2 text-[8px] font-black tracking-widest text-[#a2a3b4]">BIBLIOTHÈQUE</p><div className="mb-1 rounded-lg bg-[#211b31] px-2 py-2.5 text-[9px] font-bold text-[#7658e8]">▤ Mes documents</div><div className="px-2 py-2 text-[9px] text-[#88899d]">⌕ Recherche</div><div className="mt-7 rounded-lg bg-[#08090d] px-2 py-3 text-center text-[9px] font-bold text-white">+ Nouveau</div></aside>
                <div className="p-5 sm:p-7"><div className="flex items-center justify-between"><div><p className="text-[9px] font-bold tracking-widest text-white/35">ATELIER DE RÉDACTION</p><p className="mt-1 text-[19px] font-black tracking-tight">Donnez forme à vos idées.</p></div><span className="rounded-full bg-[#1c2a1b] px-2.5 py-1 text-[8px] font-extrabold text-[#b8f36b]">● Sauvegardé</span></div>
                  <div className="mt-6 rounded-xl border border-white/10 bg-[#171821] p-4 shadow-[0_8px_24px_rgba(30,30,70,.05)]"><div className="mb-4 flex gap-2"><span className="h-2 w-12 rounded bg-[#292a35]"/><span className="h-2 w-6 rounded bg-[#292a35]"/></div><div className="h-3 w-3/4 rounded bg-[#292a48]"/><div className="mt-4 h-2 w-full rounded bg-[#292a35]"/><div className="mt-2 h-2 w-[92%] rounded bg-[#eeeef4]"/><div className="mt-2 h-2 w-4/5 rounded bg-[#eeeef4]"/><div className="mt-6 flex gap-2"><span className="rounded-md bg-[#211b31] px-3 py-2 text-[8px] font-bold text-[#7658e8]">Copier</span><span className="rounded-md bg-[#f2f8e9] px-3 py-2 text-[8px] font-bold text-[#64863c]">Exporter</span></div></div>
                  <div className="mt-4 flex items-center justify-between text-[8px] text-[#a0a1b2]"><span>124 mots · 6 lignes</span><span>Enregistré sur cet appareil</span></div>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-6 -left-5 hidden items-center gap-3 rounded-2xl border border-white/10 bg-[#292a49] px-4 py-3 shadow-2xl sm:flex"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#c5f47c] text-[#20213d]"><Check size={17}/></span><span><b className="block text-[10px]">Simple et pratique</b><small className="text-[9px] text-white/45">Vos textes à portée de main</small></span></div>
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 bg-[#0d0e13] py-7"><div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-center gap-x-14 gap-y-4 px-5 text-[10px] font-extrabold tracking-[.12em] text-white/40"><span>ÉCRIRE PLUS SEREINEMENT</span><span>ORGANISER SES IDÉES</span><span>RETROUVER SES TEXTES</span><span>EXPORTER FACILEMENT</span></div></section>

      <section id="outils" className="scroll-mt-24 py-24 md:py-32"><div className="mx-auto max-w-[1200px] px-5 lg:px-8"><div className="mx-auto max-w-[700px] text-center"><p className="text-[10px] font-black tracking-[.2em] text-[#b69cff]">TOUT À SA PLACE</p><h2 className="mt-5 text-[clamp(36px,5vw,56px)] font-black leading-[1.04] tracking-[-.065em]">Tout ce qu’il faut pour <span className="text-[#8066ed]">bien avancer.</span></h2><p className="mx-auto mt-5 max-w-[520px] text-[13px] leading-7 text-white/50">Un espace épuré, avec des fonctions concrètes pour écrire et garder vos documents organisés.</p></div>
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{tools.map(({icon:Icon,number,title,description})=><article key={number} className="group rounded-[22px] border border-white/10 bg-[#111218] p-6 shadow-[0_5px_24px_rgba(36,36,72,.025)] transition duration-300 hover:-translate-y-1.5 hover:border-[#d8d0ff] hover:shadow-[0_18px_40px_rgba(75,58,150,.09)]"><div className="flex items-center justify-between"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#211b31] text-[#8066ed] transition group-hover:bg-[#8066ed] group-hover:text-white"><Icon size={20}/></span><span className="text-[10px] font-black tracking-widest text-[#c4c4d1]">{number}</span></div><h3 className="mt-8 text-[17px] font-black tracking-tight">{title}</h3><p className="mt-3 text-[12px] leading-6 text-[#85869a]">{description}</p></article>)}</div>
      </div></section>

      <section id="fonctionnement" className="scroll-mt-24 bg-[#0d0e14] py-24 md:py-28"><div className="mx-auto grid max-w-[1100px] items-center gap-14 px-5 lg:grid-cols-2 lg:px-8"><div><p className="text-[10px] font-black tracking-[.2em] text-[#8066ed]">TROIS ÉTAPES, TOUT SIMPLEMENT</p><h2 className="mt-5 text-[clamp(38px,5vw,55px)] font-black leading-[1.02] tracking-[-.065em]">Votre espace.<br/>Votre <span className="text-[#8066ed]">rythme.</span></h2><p className="mt-6 max-w-[400px] text-[13px] leading-7 text-[#777990]">Pas de configuration compliquée. Ouvrez votre espace et commencez à travailler.</p><Link href="/workspace/" className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#22233f] px-6 py-4 text-[11px] font-extrabold text-white shadow-xl shadow-indigo-950/10 transition hover:-translate-y-1">Commencer maintenant <ArrowRight size={15}/></Link></div>
        <div className="space-y-3">{[{n:"01",title:"Créez",desc:"Choisissez une page blanche ou un modèle prêt à remplir."},{n:"02",title:"Rédigez",desc:"Écrivez, modifiez et utilisez les outils de mise en forme."},{n:"03",title:"Retrouvez et exportez",desc:"Vos documents restent dans votre navigateur. Exportez-les quand vous le souhaitez."}].map(item=><div key={item.n} className="flex items-start gap-5 rounded-2xl border border-white/10 bg-[#15161e] p-5 shadow-sm"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#efedff] text-[11px] font-black text-[#8066ed]">{item.n}</span><div><h3 className="text-[14px] font-black">{item.title}</h3><p className="mt-1.5 text-[11px] leading-5 text-[#85869a]">{item.desc}</p></div></div>)}</div>
      </div></section>

      <section id="questions" className="scroll-mt-24 py-24 md:py-28"><div className="mx-auto grid max-w-[1100px] gap-12 px-5 lg:grid-cols-[.75fr_1.25fr] lg:px-8"><div><p className="text-[10px] font-black tracking-[.2em] text-[#8066ed]">BESOIN DE SAVOIR</p><h2 className="mt-5 text-[clamp(38px,5vw,52px)] font-black leading-[1.03] tracking-[-.065em]">Questions<br/>fréquentes<span className="text-[#8066ed]">.</span></h2><p className="mt-5 max-w-[300px] text-[12px] leading-6 text-[#85869a]">Les réponses sur ce qui est disponible aujourd’hui dans Mivoraly.</p></div><div className="border-t border-white/10">{questions.map(([question,answer],i)=><div key={question} className="border-b border-white/10"><button onClick={()=>setOpenFaq(openFaq===i?null:i)} className="flex w-full items-center justify-between gap-4 py-5 text-left text-[13px] font-extrabold"><span>{question}</span><ChevronDown size={16} className={`shrink-0 text-[#8066ed] transition ${openFaq===i?"rotate-180":""}`}/></button>{openFaq===i&&<p className="max-w-[620px] pb-5 pr-8 text-[12px] leading-6 text-[#85869a]">{answer}</p>}</div>)}</div></div></section>

      <section className="px-5 pb-20"><div className="mx-auto max-w-[1100px] overflow-hidden rounded-[28px] bg-[#22233f] px-7 py-14 text-center text-white md:px-16 md:py-20"><span className="text-[10px] font-black tracking-[.2em] text-[#c5f47c]">ON S’Y MET ?</span><h2 className="mx-auto mt-5 max-w-[650px] text-[clamp(36px,5vw,55px)] font-black leading-[1.03] tracking-[-.06em]">La prochaine page commence avec vous.</h2><p className="mx-auto mt-5 max-w-[440px] text-[12px] leading-6 text-white/55">Ouvrez votre espace et donnez forme à vos idées.</p><Link href="/workspace/" className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#c5f47c] px-7 py-4 text-[11px] font-black text-[#20213d] transition hover:-translate-y-1 hover:bg-[#d7ff9a]">Ouvrir mon espace <ArrowUpRight size={15}/></Link></div></section>

      <footer className="border-t border-white/10 bg-[#0d0e13] py-9"><div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-5 px-5 text-[10px] text-[#9293a5] md:flex-row md:items-center lg:px-8"><Link href="/" className="text-[19px] font-black tracking-[-1px] text-[#20213d]">mivoraly<span className="text-[#8066ed]">.</span></Link><p>© {new Date().getFullYear()} Mivoraly. Vos textes, votre espace.</p><p>Version actuelle : rédaction locale, sans compte ni synchronisation cloud.</p></div></footer>
    </main>
  );
}
