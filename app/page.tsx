"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, Command, FileText, FolderOpen, Layers3, Menu, PenLine, Search, ShieldCheck, Sparkles, Wand2, X, Zap } from "lucide-react";
import { WorkspaceEditor } from "../components/workspace-editor";

const features = [
  { icon: PenLine, tag: "RÉDACTION", title: "Écrivez avec plus de fluidité", desc: "Partez d'une page blanche ou d'un modèle pour rédiger vos emails, notes et documents." },
  { icon: FolderOpen, tag: "BIBLIOTHÈQUE", title: "Tout retrouve sa place", desc: "Conservez vos brouillons, recherchez un passage et reprenez votre travail facilement." },
  { icon: Search, tag: "RECHERCHE", title: "Retrouvez le bon passage", desc: "Recherchez dans vos documents et remplacez rapidement les mots ou expressions." },
  { icon: Layers3, tag: "ORGANISATION", title: "Structurez vos idées", desc: "Triez, inversez et mettez en forme vos textes avec des outils simples et rapides." },
  { icon: FileText, tag: "EXPORT", title: "Emportez vos documents", desc: "Copiez vos textes ou exportez-les en TXT, Markdown et sauvegarde JSON." },
  { icon: Wand2, tag: "MODÈLES", title: "Démarrez sans friction", desc: "Utilisez des modèles d'email, de compte rendu, de plan de projet ou de carnet d'idées." },
];
const plans = [
  { name: "Gratuit", monthly: "0", annual: "0", desc: "Pour découvrir Mivoraly.", perks: ["Atelier de rédaction", "Modèles et exports", "20 demandes IA / mois", "Sauvegarde locale"] },
  { name: "Essentiel", monthly: "3,99", annual: "39,90", desc: "Pour écrire au quotidien.", perks: ["Tout le plan Gratuit", "100 demandes IA / mois", "Outils de rédaction avancés", "Support standard"] },
  { name: "Plus", monthly: "6,99", annual: "69,90", desc: "Le meilleur équilibre.", perks: ["Tout Essentiel", "250 demandes IA / mois", "Réponses plus longues", "Bibliothèque enrichie"], popular: true },
  { name: "Premium", monthly: "9,99", annual: "99,90", desc: "Pour les usages réguliers.", perks: ["Tout Plus", "500 demandes IA / mois", "Priorité de traitement", "Modèles premium"] },
  { name: "Ultime", monthly: "14,99", annual: "149,90", desc: "L’expérience Mivoraly sans quota mensuel.", perks: ["Tout Premium", "Demandes IA sans quota mensuel*", "Documents et bibliothèque sans limite*", "Accès à tous les outils et modèles", "Traitement prioritaire et nouveautés"] },
];
const faqs = [
  ["Que puis-je utiliser aujourd'hui ?", "L'atelier de rédaction est disponible : création de documents, modèles, sauvegarde locale, recherche, remplacement, mise en forme, import et export."],
  ["Mes documents sont-ils synchronisés ?", "Pas encore. Ils sont enregistrés dans le stockage local de votre navigateur, sur cet appareil. Pensez à exporter une sauvegarde pour les transférer."],
  ["Les abonnements sont-ils disponibles ?", "Les cinq formules sont affichées, du plan gratuit à Ultime. Le paiement et l'activation automatique des abonnements ne sont pas encore connectés."],
  ["L'assistant IA est-il actif ?", "L'interface et les quotas sont prévus, mais le moteur IA doit encore être connecté à un serveur sécurisé. Les clés API ne seront jamais exposées dans le navigateur."],
];

export default function Home() {
  const [annual, setAnnual] = useState(true);
  const [faq, setFaq] = useState<number | null>(0);
  const [mobile, setMobile] = useState(false);
  return (
    <main className="mivoraly-home min-h-screen overflow-hidden bg-[#090a10] text-white">
      <div className="relative overflow-hidden border-b border-white/[.07] bg-[#11121b] px-4 py-2.5 text-center text-[11px] font-semibold tracking-wide text-white/65">
        <Sparkles className="mr-2 inline text-[#c5f47c]" size={13}/> Un espace plus inspirant pour écrire, organiser et avancer.
      </div>
      <header className="sticky top-0 z-50 border-b border-white/[.08] bg-[#090a10]/85 backdrop-blur-2xl">
        <nav className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between px-5 lg:px-8">
          <Link href="/" className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-[14px] bg-gradient-to-br from-[#c5f47c] to-[#79e5ce] text-[#11131b] shadow-lg shadow-[#a9e99b]/10"><Command size={19}/></span><span className="text-[22px] font-black tracking-[-1.3px]">mivoraly<span className="text-[#a78bfa]">.</span></span></Link>
          <div className="hidden items-center gap-8 text-[12px] font-bold text-white/55 md:flex"><a className="hover:text-white" href="#features">Fonctionnalités</a><Link className="hover:text-white" href="/tools/">Boîte à outils</Link><a className="hover:text-white" href="#workflow">L'expérience</a><a className="hover:text-white" href="#pricing">Tarifs</a><a className="hover:text-white" href="#faq">FAQ</a></div>
          <div className="hidden items-center gap-5 md:flex"><a href="/Mivoraly/workspace/" className="text-[12px] font-extrabold text-white/75 hover:text-white">Mon espace</a><a href="/Mivoraly/workspace/" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-[12px] font-black text-[#11131b] transition hover:bg-[#e9e9ee]">Ouvrir Mivoraly <ArrowUpRight size={14}/></a></div>
          <button aria-label="Ouvrir le menu" onClick={()=>setMobile(!mobile)} className="rounded-xl border border-white/15 p-2.5 md:hidden">{mobile?<X size={18}/>:<Menu size={18}/>}</button>
        </nav>
        {mobile&&<div className="flex flex-col gap-4 border-t border-white/10 bg-[#11121b] px-6 py-5 text-sm font-bold md:hidden"><a onClick={()=>setMobile(false)} href="#features">Fonctionnalités</a><a onClick={()=>setMobile(false)} href="#workflow">L'expérience</a><a onClick={()=>setMobile(false)} href="#pricing">Tarifs</a><a onClick={()=>setMobile(false)} href="#faq">FAQ</a><a href="/Mivoraly/workspace/" className="rounded-full bg-[#c5f47c] px-5 py-3 text-center font-black text-[#10131a]">Mon espace — toutes les fonctionnalités</a><Link onClick={()=>setMobile(false)} href="/tools/" className="text-white/75">Boîte à outils</Link></div>}
      </header>

      <section className="relative isolate overflow-hidden pb-24 pt-20 md:pb-32 md:pt-28">
        <div className="pointer-events-none absolute inset-0 -z-10" style={{backgroundImage:"radial-gradient(rgba(255,255,255,.10) .7px, transparent .7px)",backgroundSize:"25px 25px",maskImage:"linear-gradient(to bottom,black,transparent 85%)"}}/>
        <div className="pointer-events-none absolute -right-40 -top-32 -z-10 h-[650px] w-[650px] rounded-full bg-[#7257e8]/20 blur-[120px]"/>
        <div className="pointer-events-none absolute -left-48 top-64 -z-10 h-[500px] w-[500px] rounded-full bg-[#68cdb5]/10 blur-[120px]"/>
        <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-5 lg:grid-cols-[1fr_.78fr] lg:px-8">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.055] px-4 py-2 text-[10px] font-extrabold tracking-[.16em] text-white/70"><span className="h-2 w-2 rounded-full bg-[#c5f47c] shadow-[0_0_14px_#c5f47c]"/> VOTRE ESPACE POUR CRÉER</div>
            <h1 className="max-w-[680px] text-[clamp(50px,7vw,86px)] font-black leading-[.96] tracking-[-.078em]">Et si vos idées prenaient vie ici ? <span className="bg-gradient-to-r from-[#c5f47c] via-[#8fe3c7] to-[#a78bfa] bg-clip-text text-transparent">Donnez-leur l'espace.</span></h1>
            <p className="mt-8 max-w-[490px] text-[15px] leading-8 text-white/55">Mivoraly réunit vos documents, vos idées et vos outils d'écriture dans une expérience élégante, fluide et pensée pour vous faire avancer.</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row"><a href="/Mivoraly/workspace/" className="inline-flex items-center justify-center gap-3 rounded-full bg-[#c5f47c] px-7 py-4 text-[15px] font-black text-[#10131a] transition hover:bg-[#d8ff9b]">Ouvrir Mivoraly <ArrowUpRight size={16}/></a><a href="#features" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-7 py-4 text-[12px] font-bold text-white/80 transition hover:bg-white/[.07]">Explorer Mivoraly <ArrowDown size={15}/></a></div>
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-[10px] font-semibold text-white/45"><span className="flex items-center gap-2"><ShieldCheck size={14} className="text-[#c5f47c]"/> Sans compte pour commencer</span><span className="flex items-center gap-2"><Zap size={14} className="text-[#c5f47c]"/> Sauvegarde automatique locale</span></div>
          </div>
          <div className="mt-4 hidden lg:block">
            <div className="relative mx-auto max-w-[470px] rounded-[30px] border border-white/10 bg-gradient-to-br from-[#1b1b2b] via-[#151723] to-[#111b1b] p-5 shadow-[0_35px_100px_rgba(0,0,0,.4)]">
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#a78bfa]/20 blur-3xl"/>
              <div className="absolute -bottom-12 -left-8 h-40 w-40 rounded-full bg-[#c5f47c]/10 blur-3xl"/>
              <div className="relative flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-[#c5f47c] text-[#11131b]"><Command size={15}/></span><span className="text-xs font-black tracking-tight">mivoraly<span className="text-[#a78bfa]">.</span></span></div>
                <span className="rounded-full border border-[#c5f47c]/20 bg-[#c5f47c]/10 px-3 py-1 text-[9px] font-bold text-[#c5f47c]">VOTRE ESPACE</span>
              </div>
              <div className="relative grid grid-cols-[76px_1fr] gap-3 py-5">
                <div className="space-y-2 rounded-2xl border border-white/[.07] bg-black/20 p-2"><div className="h-2 w-10 rounded-full bg-white/25"/><div className="h-7 rounded-lg bg-[#a78bfa]/20"/><div className="h-7 rounded-lg bg-white/[.05]"/><div className="h-7 rounded-lg bg-white/[.05]"/><div className="h-7 rounded-lg bg-white/[.05]"/></div>
                <div className="rounded-2xl border border-white/[.07] bg-[#0d0f18]/80 p-4">
                  <div className="flex items-center justify-between"><span className="text-[9px] font-bold tracking-[.15em] text-white/35">ESPACE DE CRÉATION</span><Sparkles size={14} className="text-[#c5f47c]"/></div>
                  <div className="mt-5 h-2.5 w-3/4 rounded-full bg-white/80"/><div className="mt-2 h-2 w-full rounded-full bg-white/10"/><div className="mt-2 h-2 w-5/6 rounded-full bg-white/10"/>
                  <div className="mt-6 grid grid-cols-3 gap-2"><div className="h-14 rounded-xl border border-[#a78bfa]/20 bg-[#a78bfa]/10"/><div className="h-14 rounded-xl border border-[#c5f47c]/20 bg-[#c5f47c]/10"/><div className="h-14 rounded-xl border border-white/10 bg-white/[.04]"/></div>
                </div>
              </div>
              <div className="relative flex items-center justify-between rounded-2xl border border-white/10 bg-white/[.04] px-4 py-3"><span className="text-[10px] font-semibold text-white/60">Vos idées, au même endroit</span><span className="flex items-center gap-1.5 text-[9px] font-bold text-[#c5f47c]"><span className="h-1.5 w-1.5 rounded-full bg-[#c5f47c]"/> Prêt à écrire</span></div>
            </div>
          </div>
        </div>
      </section>

      <section id="atelier" className="scroll-mt-24 border-y border-white/[.07] bg-[#0e1018] px-3 py-12 md:px-5 md:py-16">
        <div className="mx-auto max-w-[1500px]">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 px-2 md:px-4">
            <div>
              <p className="text-[10px] font-black tracking-[.22em] text-[#c5f47c]">VOTRE ATELIER EST ICI</p>
              <h2 className="mt-3 text-3xl font-black tracking-[-.05em] md:text-4xl">Écrivez directement sur Mivoraly<span className="text-[#a78bfa]">.</span></h2>
              <p className="mt-3 max-w-[620px] text-sm leading-7 text-white/50">Créez un document, choisissez un modèle, retrouvez vos brouillons et utilisez les outils de rédaction sans quitter l’accueil.</p>
            </div>
            <a href="/Mivoraly/workspace/" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-3 text-xs font-bold text-white/80 transition hover:bg-white/[.07]">Ouvrir l’espace complet <ArrowUpRight size={14}/></a>
          </div>
          <WorkspaceEditor embedded />
        </div>
      </section>

      <section className="border-y border-white/[.07] bg-[#0e1018] py-7"><div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-center gap-x-14 gap-y-4 px-5 text-[10px] font-extrabold tracking-[.14em] text-white/35"><span>ÉCRIRE</span><span className="text-[#a78bfa]">✳</span><span>ORGANISER</span><span className="text-[#a78bfa]">✳</span><span>RECHERCHER</span><span className="text-[#a78bfa]">✳</span><span>EXPORTER</span></div></section>

      <section id="features" className="scroll-mt-24 py-24 md:py-32"><div className="mx-auto max-w-[1240px] px-5 lg:px-8"><div className="max-w-[680px]"><p className="text-[10px] font-black tracking-[.22em] text-[#a78bfa]">UN ESPACE, PLUSIEURS POSSIBILITÉS</p><h2 className="mt-5 text-[clamp(38px,5vw,62px)] font-black leading-[1.02] tracking-[-.07em]">Tout ce qu'il faut pour <span className="bg-gradient-to-r from-[#c5f47c] to-[#a78bfa] bg-clip-text text-transparent">garder le fil.</span></h2><p className="mt-5 max-w-[520px] text-[13px] leading-7 text-white/45">Des outils concrets, une interface apaisante et vos documents toujours à portée de main.</p></div>
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{features.map(({icon:Icon,tag,title,desc},i)=><article key={tag} className="group rounded-[22px] border border-white/[.09] bg-gradient-to-br from-[#171923] to-[#101118] p-7 transition duration-300 hover:-translate-y-1.5 hover:border-[#a78bfa]/50 hover:shadow-[0_22px_60px_rgba(0,0,0,.25)]"><div className="flex items-center justify-between"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#a78bfa]/10 text-[#b8a5ff] transition group-hover:bg-[#c5f47c] group-hover:text-[#11131b]"><Icon size={20}/></span><span className="text-[9px] font-black tracking-[.16em] text-white/25">0{i+1} / {tag}</span></div><h3 className="mt-8 text-[18px] font-black tracking-tight">{title}</h3><p className="mt-3 text-[12px] leading-6 text-white/45">{desc}</p></article>)}</div>
      </div></section>

      <section id="workflow" className="scroll-mt-24 border-y border-white/[.06] bg-[#10121a] py-24 md:py-28"><div className="mx-auto grid max-w-[1120px] items-center gap-14 px-5 lg:grid-cols-2 lg:px-8"><div><p className="text-[10px] font-black tracking-[.22em] text-[#c5f47c]">VOTRE ESPACE, VOTRE RYTHME</p><h2 className="mt-5 text-[clamp(40px,5vw,58px)] font-black leading-[1.02] tracking-[-.07em]">Moins de dispersion.<br/><span className="text-[#a78bfa]">Plus d'élan.</span></h2><p className="mt-6 max-w-[420px] text-[13px] leading-7 text-white/45">Ouvrez votre atelier, choisissez un modèle et concentrez-vous sur l'essentiel. Vos brouillons sont sauvegardés automatiquement dans votre navigateur.</p><a href="/Mivoraly/workspace/" className="mt-8 inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/[.06] px-6 py-4 text-[11px] font-extrabold transition hover:bg-white/10">Découvrir l'atelier <ArrowRight size={15}/></a></div>
        <div className="space-y-3">{[{n:"01",title:"Créez votre document",desc:"Une page blanche ou un modèle pour démarrer rapidement."},{n:"02",title:"Travaillez à votre façon",desc:"Recherchez, remplacez, triez et mettez votre texte en forme."},{n:"03",title:"Gardez et exportez",desc:"Retrouvez vos brouillons sur cet appareil ou téléchargez une sauvegarde."}].map(x=><div key={x.n} className="flex items-start gap-5 rounded-2xl border border-white/[.08] bg-[#171923] p-5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#a78bfa]/10 text-[11px] font-black text-[#b8a5ff]">{x.n}</span><div><h3 className="text-[14px] font-black">{x.title}</h3><p className="mt-1.5 text-[11px] leading-5 text-white/40">{x.desc}</p></div><ArrowUpRight className="ml-auto shrink-0 text-white/25" size={17}/></div>)}</div>
      </div></section>

      <section id="pricing" className="scroll-mt-24 py-24 md:py-32"><div className="mx-auto max-w-[1240px] px-5 lg:px-8"><div className="text-center"><p className="text-[10px] font-black tracking-[.22em] text-[#c5f47c]">LES FORMULES MIVORALY</p><h2 className="mt-5 text-[clamp(38px,5vw,60px)] font-black leading-[1.02] tracking-[-.07em]">Choisissez votre <span className="text-[#a78bfa]">prochain niveau.</span></h2><p className="mt-5 text-[13px] text-white/45">Cinq formules accessibles, du gratuit à 14,99 € par mois. Deux mois offerts avec le paiement annuel.</p><div className="mt-8 inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[.04] p-1"><button onClick={()=>setAnnual(false)} className={"rounded-full px-5 py-2.5 text-[11px] font-bold transition "+(!annual?"bg-white text-[#10121a]":"text-white/55")}>Mensuel</button><button onClick={()=>setAnnual(true)} className={"rounded-full px-5 py-2.5 text-[11px] font-bold transition "+(annual?"bg-[#c5f47c] text-[#10121a]":"text-white/55")}>Annuel <span className="ml-1 text-[9px]">-17%</span></button></div></div>
        <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">{plans.map((p,i)=><article key={p.name} className={"relative flex flex-col rounded-[22px] border p-6 "+(p.popular?"border-[#c5f47c]/70 bg-gradient-to-b from-[#263126] to-[#171d1c] shadow-[0_20px_65px_rgba(145,190,93,.08)]":"border-white/10 bg-[#141620]")}>{p.popular&&<span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#c5f47c] px-3 py-1 text-[8px] font-black tracking-wider text-[#11131b]">LE PLUS CHOISI</span>}<p className="text-[13px] font-extrabold">{p.name}</p><p className="mt-2 min-h-8 text-[10px] leading-4 text-white/40">{p.desc}</p><div className="mt-6 flex items-end gap-1"><span className="text-[32px] font-black tracking-[-1.8px]">{annual?p.annual:p.monthly}€</span><span className="pb-1.5 text-[10px] text-white/35">{annual?"/ an":"/ mois"}</span></div>{annual&&<p className="mt-1 text-[9px] text-[#c5f47c]">Facturation annuelle</p>}<a href="mailto:bonjour@mivoraly.com?subject=Int%C3%A9r%C3%AAt%20pour%20la%20formule%20Mivoraly" className={"mt-6 rounded-full py-3 text-center text-[10px] font-extrabold transition "+(p.popular?"bg-[#c5f47c] text-[#11131b] hover:bg-[#d8ff9b]":"border border-white/20 text-white hover:bg-white/[.07]")}>Être informé du lancement</a><div className="my-6 h-px bg-white/10"/><p className="mb-4 text-[9px] font-bold text-white/35">APERÇU DE LA FORMULE</p><ul className="space-y-3">{p.perks.map(perk=><li key={perk} className="flex gap-2 text-[10px] leading-4 text-white/65"><Check size={13} className="shrink-0 text-[#c5f47c]"/>{perk}</li>)}</ul></article>)}</div>
        <p className="mx-auto mt-8 max-w-[760px] text-center text-[10px] leading-6 text-white/35">*Formule Ultime : pas de plafond mensuel fixe sur les demandes IA, les documents ou la bibliothèque. Une politique d’utilisation raisonnable et des protections contre l’automatisation abusive, le partage de compte ou les usages susceptibles de dégrader le service restent nécessaires. Les capacités exactes dépendront du fournisseur IA. Les paiements, comptes et quotas ne sont pas encore connectés ; aucun montant ne sera prélevé depuis cette page.</p>
      </div></section>

      <section id="faq" className="scroll-mt-24 border-t border-white/[.07] bg-[#10121a] py-24 md:py-28"><div className="mx-auto grid max-w-[1120px] gap-12 px-5 lg:grid-cols-[.75fr_1.25fr] lg:px-8"><div><p className="text-[10px] font-black tracking-[.22em] text-[#a78bfa]">BESOIN DE SAVOIR</p><h2 className="mt-5 text-[clamp(40px,5vw,54px)] font-black leading-[1.02] tracking-[-.07em]">Questions<br/>fréquentes<span className="text-[#c5f47c]">.</span></h2><p className="mt-5 max-w-[300px] text-[12px] leading-6 text-white/40">Ce qui est disponible aujourd'hui et ce qui arrive ensuite.</p></div><div className="border-t border-white/10">{faqs.map(([q,a],i)=><div key={q} className="border-b border-white/10"><button onClick={()=>setFaq(faq===i?null:i)} className="flex w-full items-center justify-between gap-5 py-5 text-left text-[13px] font-extrabold"><span>{q}</span><ChevronDown size={16} className={"shrink-0 text-[#a78bfa] transition "+(faq===i?"rotate-180":"")}/></button>{faq===i&&<p className="max-w-[650px] pb-5 pr-8 text-[12px] leading-6 text-white/45">{a}</p>}</div>)}</div></div></section>

      <section className="px-5 py-20"><div className="relative mx-auto max-w-[1120px] overflow-hidden rounded-[30px] border border-white/10 bg-gradient-to-br from-[#292443] via-[#1b2030] to-[#17251f] px-7 py-14 text-center md:px-16 md:py-20"><div className="pointer-events-none absolute -right-20 -top-40 h-80 w-80 rounded-full bg-[#a78bfa]/15 blur-3xl"/><div className="relative"><span className="text-[10px] font-black tracking-[.22em] text-[#c5f47c]">À VOUS DE JOUER</span><h2 className="mx-auto mt-5 max-w-[700px] text-[clamp(36px,5vw,58px)] font-black leading-[1.02] tracking-[-.07em]">Votre prochaine grande idée commence ici.</h2><p className="mx-auto mt-5 max-w-[440px] text-[12px] leading-6 text-white/45">Retrouvez un espace clair pour penser, écrire et faire avancer vos projets.</p><a href="/Mivoraly/workspace/" className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#c5f47c] px-7 py-4 text-[11px] font-black text-[#11131b] transition hover:-translate-y-1 hover:bg-[#d8ff9b]">Ouvrir mon espace <ArrowUpRight size={15}/></a></div></div></section>

      <footer className="border-t border-white/[.08] bg-[#08090d] py-9"><div className="mx-auto flex max-w-[1240px] flex-col justify-between gap-5 px-5 text-[10px] text-white/35 md:flex-row md:items-center lg:px-8"><Link href="/" className="text-[20px] font-black tracking-[-1px] text-white">mivoraly<span className="text-[#a78bfa]">.</span></Link><div className="flex flex-wrap gap-5"><a href="#features">Fonctionnalités</a><a href="#pricing">Tarifs</a><a href="#faq">FAQ</a><a href="mailto:bonjour@mivoraly.com">Contact</a></div><p>© {new Date().getFullYear()} Mivoraly. Tous droits réservés.</p></div></footer>
    </main>
  );
}
