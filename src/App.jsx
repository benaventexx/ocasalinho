import { useState, useEffect, useRef, useCallback } from "react";

// ── PALETTE ──────────────────────────────────────────────────────────
const A  = "#4682B4";  // Steel Blue
const AD = "#1e4d7b";  // Azul escuro
const AX = "#1a4070";  // Azul fundo (hero)
const G  = "#d8cfbe";  // Greige
const GL = "#ece8e0";  // Greige claro
const W  = "#f4f1ec";  // Branco quente
const TL = "#5a6e7e";  // Texto

// ── RESEND CONFIG ─────────────────────────────────────────────────────
// Substitui pela tua API key do resend.com (gratuito até 3000 emails/mês)
const RESEND_API_KEY = "re_XXXXXXXXXXXXXXXXXXXXXXXXXX";
const RESTAURANT_EMAIL = "casalinho.nazare@gmail.com";

async function sendReservationEmail({ name, phone, email, pax, day, mo, yr, time, notes }) {
  const MNS = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
  const body = `
    <div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;color:#1e3347;">
      <div style="background:#0d1c2b;padding:2rem;text-align:center;">
        <h1 style="color:#ece8e0;font-size:1.6rem;margin:0;">⚓ Nova Reserva</h1>
        <p style="color:#d8cfbe;margin:0.5rem 0 0;font-style:italic;">O Casalinho · Nazaré</p>
      </div>
      <div style="padding:2rem;background:#f4f1ec;border-left:3px solid #315675;">
        <table style="width:100%;border-collapse:collapse;">
          <tr><td style="padding:0.6rem 0;color:#5a6e7e;font-size:0.85rem;width:140px;">📅 Data</td><td style="font-weight:bold;">${day} de ${MNS[mo]} de ${yr}</td></tr>
          <tr><td style="padding:0.6rem 0;color:#5a6e7e;font-size:0.85rem;">🕐 Hora</td><td style="font-weight:bold;">${time}</td></tr>
          <tr><td style="padding:0.6rem 0;color:#5a6e7e;font-size:0.85rem;">👤 Nome</td><td style="font-weight:bold;">${name}</td></tr>
          <tr><td style="padding:0.6rem 0;color:#5a6e7e;font-size:0.85rem;">📞 Telefone</td><td style="font-weight:bold;"><a href="tel:${phone}" style="color:#315675;">${phone}</a></td></tr>
          <tr><td style="padding:0.6rem 0;color:#5a6e7e;font-size:0.85rem;">👥 Pessoas</td><td style="font-weight:bold;">${pax} pessoa${pax!=="1"?"s":""}</td></tr>
          ${email?`<tr><td style="padding:0.6rem 0;color:#5a6e7e;font-size:0.85rem;">📧 Email</td><td><a href="mailto:${email}" style="color:#315675;">${email}</a></td></tr>`:""}
          ${notes?`<tr><td style="padding:0.6rem 0;color:#5a6e7e;font-size:0.85rem;vertical-align:top;">📝 Notas</td><td style="font-style:italic;">${notes}</td></tr>`:""}
        </table>
      </div>
      <div style="padding:1.2rem 2rem;background:#d8cfbe;text-align:center;font-size:0.8rem;color:#5a6e7e;">
        Praça Sousa Oliveira, 7 · Nazaré · 262 551 328
      </div>
    </div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "reservas@ocasalinho.pt",
        to: [RESTAURANT_EMAIL],
        subject: `🍽️ Reserva: ${name} · ${day}/${mo+1}/${yr} às ${time}`,
        html: body,
        reply_to: email || undefined,
      }),
    });
    return res.ok;
  } catch { return false; }
}

// ── LOGO SVG ─────────────────────────────────────────────────────────
function Logo({ size = 48, color = GL }) {
  return (
    <svg width={size} height={size * 0.82} viewBox="0 0 220 180" fill="none">
      <path d="M45 118 Q110 148 175 118 L158 135 Q110 162 52 135 Z" fill={color} opacity="0.92"/>
      <path d="M110 18 L65 112 L110 106 Z" fill={color} opacity="0.88"/>
      <path d="M110 18 L155 112 L110 106 Z" fill={color} opacity="0.7"/>
      <line x1="110" y1="12" x2="110" y2="115" stroke={color} strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="46" y1="100" x2="10" y2="78" stroke={color} strokeWidth="3" strokeLinecap="round"/>
      <path d="M4 74 Q7 70 12 74 Q9 78 4 74Z" fill={color}/>
      <line x1="174" y1="100" x2="210" y2="78" stroke={color} strokeWidth="3" strokeLinecap="round"/>
      <path d="M216 74 Q213 70 208 74 Q211 78 216 74Z" fill={color}/>
      <path id="la2" d="M74 80 Q93 68 110 65"/>
      <path id="ra2" d="M110 65 Q127 68 146 80"/>
      <text fontSize="6.5" fill={color} opacity="0.7" fontFamily="Georgia,serif" letterSpacing="1.2">
        <textPath href="#la2">RESTAURANTE</textPath>
      </text>
      <text fontSize="6.5" fill={color} opacity="0.7" fontFamily="Georgia,serif" letterSpacing="1.2">
        <textPath href="#ra2">MARISQUEIRA</textPath>
      </text>
    </svg>
  );
}

// ── HOOKS ─────────────────────────────────────────────────────────────
function useInView(t = 0.15) {
  const ref = useRef(null); const [vis, setVis] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true); }, { threshold: t });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return [ref, vis];
}

function useScrollY() {
  const [y, setY] = useState(0);
  useEffect(() => { const fn = () => setY(window.scrollY); window.addEventListener("scroll", fn, { passive: true }); return () => window.removeEventListener("scroll", fn); }, []);
  return y;
}

// ── SHARED ────────────────────────────────────────────────────────────
const fu = (v, d = 0) => ({ opacity: v?1:0, transform: v?"translateY(0)":"translateY(28px)", transition: `opacity 0.85s ${d}s cubic-bezier(0.16,1,0.3,1), transform 0.85s ${d}s cubic-bezier(0.16,1,0.3,1)` });
const BTN_P = { padding:"0.9rem 2.8rem", background:A, color:GL, textDecoration:"none", fontFamily:"Raleway,sans-serif", fontSize:"0.7rem", fontWeight:700, letterSpacing:"0.18em", textTransform:"uppercase", border:`2px solid ${A}`, display:"inline-block", transition:"all 0.3s", cursor:"pointer" };
const BTN_O = { padding:"0.9rem 2.8rem", background:"transparent", color:GL, textDecoration:"none", fontFamily:"Raleway,sans-serif", fontSize:"0.7rem", fontWeight:700, letterSpacing:"0.18em", textTransform:"uppercase", border:`1px solid rgba(216,207,190,0.35)`, display:"inline-block", transition:"all 0.3s", cursor:"pointer" };

function Ey({ c, light }) { return <span style={{ fontSize:"0.62rem", fontWeight:700, letterSpacing:"0.35em", textTransform:"uppercase", color:light?G:A, display:"block", marginBottom:"0.8rem" }}>{c}</span>; }
function Ti({ c, light }) { return <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:"clamp(1.8rem,4vw,3rem)", color:light?GL:AD, margin:0, lineHeight:1.1 }}>{c}</h2>; }
function Or({ col }) { return <div style={{ display:"flex", alignItems:"center", gap:"0.8rem", margin:"1.2rem 0" }}><div style={{ width:40, height:1, background:col, opacity:0.3 }}/><div style={{ width:6, height:6, borderRadius:"50%", background:col, opacity:0.6 }}/><div style={{ width:40, height:1, background:col, opacity:0.3 }}/></div>; }
const BT = { fontFamily:"'Cormorant Garamond',serif", fontSize:"1.12rem", lineHeight:1.85, color:TL };

// ── SEO / HEAD INJECTION ──────────────────────────────────────────────
function SEO() {
  useEffect(() => {
    document.title = "O Casalinho · Restaurante Marisqueira Nazaré";
    const setMeta = (name, content, prop) => {
      const sel = prop ? `meta[property="${name}"]` : `meta[name="${name}"]`;
      let el = document.querySelector(sel);
      if (!el) { el = document.createElement("meta"); prop ? el.setAttribute("property", name) : el.setAttribute("name", name); document.head.appendChild(el); }
      el.setAttribute("content", content);
    };
    setMeta("description", "Restaurante Marisqueira O Casalinho na Nazaré. Especialistas em mariscos, cataplanas e peixe grelhado. Praça Sousa Oliveira, 7. Reservas: 262 551 328.");
    setMeta("keywords", "restaurante nazaré, marisqueira nazaré, casalinho nazaré, mariscos nazaré, cataplana nazaré, peixe grelhado nazaré");
    setMeta("robots", "index, follow");
    setMeta("og:title", "O Casalinho · Restaurante Marisqueira Nazaré", false, true);
    setMeta("og:description", "Especialistas em mariscos, cataplanas e peixe grelhado fresco. Nazaré, Portugal.", false, true);
    setMeta("og:type", "restaurant", false, true);
    setMeta("og:url", "https://www.casalinho.pt", false, true);
    setMeta("og:locale", "pt_PT", false, true);
    setMeta("twitter:card", "summary_large_image");
    setMeta("twitter:title", "O Casalinho · Restaurante Marisqueira Nazaré");
    // Canonical
    let canonical = document.querySelector("link[rel='canonical']");
    if (!canonical) { canonical = document.createElement("link"); canonical.setAttribute("rel","canonical"); document.head.appendChild(canonical); }
    canonical.setAttribute("href","https://www.casalinho.pt");
    // PWA manifest
    let manifest = document.querySelector("link[rel='manifest']");
    if (!manifest) {
      const mData = { name:"O Casalinho", short_name:"Casalinho", description:"Restaurante Marisqueira Nazaré", start_url:"/", display:"standalone", background_color:AX, theme_color:A, icons:[{ src:"https://placehold.co/192x192/315675/ece8e0?text=⚓", sizes:"192x192", type:"image/png" },{ src:"https://placehold.co/512x512/315675/ece8e0?text=⚓", sizes:"512x512", type:"image/png" }] };
      const blob = new Blob([JSON.stringify(mData)], { type:"application/json" });
      manifest = document.createElement("link"); manifest.setAttribute("rel","manifest");
      manifest.setAttribute("href", URL.createObjectURL(blob));
      document.head.appendChild(manifest);
    }
    // Theme color
    let tc = document.querySelector("meta[name='theme-color']");
    if (!tc) { tc = document.createElement("meta"); tc.setAttribute("name","theme-color"); document.head.appendChild(tc); }
    tc.setAttribute("content", A);
    // Structured data (JSON-LD)
    let ld = document.querySelector("#ld-restaurant");
    if (!ld) { ld = document.createElement("script"); ld.id="ld-restaurant"; ld.type="application/ld+json"; document.head.appendChild(ld); }
    ld.textContent = JSON.stringify({ "@context":"https://schema.org", "@type":"Restaurant", name:"O Casalinho", description:"Restaurante Marisqueira na Nazaré. Especialistas em mariscos, cataplanas e peixe grelhado.", url:"https://www.casalinho.pt", telephone:"+351262551328", email:"casalinho.nazare@gmail.com", servesCuisine:"Portuguese, Seafood", priceRange:"€€", address:{ "@type":"PostalAddress", streetAddress:"Praça Sousa Oliveira, 7", addressLocality:"Nazaré", postalCode:"2450-109", addressCountry:"PT" }, geo:{ "@type":"GeoCoordinates", latitude:39.6014, longitude:-9.0715 }, openingHoursSpecification:[{ "@type":"OpeningHoursSpecification", dayOfWeek:["Monday","Tuesday","Wednesday"], opens:"12:00", closes:"15:00" },{ "@type":"OpeningHoursSpecification", dayOfWeek:["Monday","Tuesday","Wednesday"], opens:"19:00", closes:"22:00" },{ "@type":"OpeningHoursSpecification", dayOfWeek:["Friday","Saturday"], opens:"12:00", closes:"15:30" },{ "@type":"OpeningHoursSpecification", dayOfWeek:["Friday","Saturday"], opens:"19:00", closes:"23:00" },{ "@type":"OpeningHoursSpecification", dayOfWeek:["Sunday"], opens:"12:00", closes:"23:00" }] });
  }, []);
  return null;
}

// ── CUSTOM CURSOR (remo náutico) ──────────────────────────────────────
function Cursor() {
  const wrap = useRef(null);
  const [clicking, setClicking] = useState(false);
  const [onLink, setOnLink]     = useState(false);
  useEffect(() => {
    const move = e => {
      if (wrap.current) { wrap.current.style.left = e.clientX+"px"; wrap.current.style.top = e.clientY+"px"; }
      const t = document.elementFromPoint(e.clientX, e.clientY);
      setOnLink(!!(t?.closest("a,button,[role='button']")));
    };
    const down = () => setClicking(true);
    const up   = () => setClicking(false);
    window.addEventListener("mousemove", move);
    window.addEventListener("mousedown", down);
    window.addEventListener("mouseup",   up);
    return () => { window.removeEventListener("mousemove",move); window.removeEventListener("mousedown",down); window.removeEventListener("mouseup",up); };
  }, []);

  const rot = clicking ? 20 : onLink ? 10 : 0;

  return (
    <div ref={wrap} style={{ position:"fixed", pointerEvents:"none", zIndex:9999, top:0, left:0,
      // ponta da pá = posição exata do cursor
      transform:`translate(-4px,-4px) rotate(${rot}deg)`,
      transformOrigin:"4px 4px",
      transition:"transform 0.15s cubic-bezier(0.16,1,0.3,1)" }}>
      {/* viewBox com margem negativa para a pá não cortar */}
      <svg width="52" height="70" viewBox="-5 -5 52 70" fill="none">

        {/* ── sombra geral ── */}
        <path d="M4 4 C18 -2, 30 10, 24 22 C20 28, 14 30, 10 26 C0 20, -2 8, 4 4Z"
          fill="rgba(0,0,0,0.2)" transform="translate(2,2)"/>
        <line x1="24" y1="26" x2="48" y2="65" stroke="rgba(0,0,0,0.18)" strokeWidth="7" strokeLinecap="round" transform="translate(1.5,1.5)"/>

        {/* ── CABO ── */}
        <line x1="22" y1="24" x2="46" y2="63" stroke="#b87030" strokeWidth="6" strokeLinecap="round"/>
        {/* veio central */}
        <line x1="22" y1="24" x2="46" y2="63" stroke="#d4945a" strokeWidth="2.5" strokeLinecap="round" opacity="0.6"/>
        {/* brilho lateral */}
        <line x1="21" y1="23" x2="45" y2="62" stroke="rgba(255,210,120,0.35)" strokeWidth="1.2" strokeLinecap="round"/>
        {/* veios da madeira no cabo */}
        {[[25,30,44,58],[29,27,47,55],[33,25,47,52]].map(([x1,y1,x2,y2],i)=>(
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#7a3f10" strokeWidth="0.55" strokeLinecap="round" opacity="0.28"/>
        ))}

        {/* ── PUNHO ── */}
        <ellipse cx="46" cy="62" rx="6" ry="4" fill="#c07a38" stroke="#7a3f10" strokeWidth="0.8" transform="rotate(42 46 62)"/>
        <ellipse cx="46" cy="62" rx="3.5" ry="2.2" fill="rgba(255,200,110,0.3)" transform="rotate(42 46 62)"/>

        {/* ── PÁ (blade) — ponta no canto superior esquerdo ── */}
        {/* base da pá */}
        <path d="M4 4 C18 -2, 30 10, 24 22 C20 28, 14 30, 10 26 C0 20, -2 8, 4 4Z"
          fill="#c8804a"/>
        {/* camada de cor mais clara no centro */}
        <path d="M6 7 C16 2, 26 12, 21 22 C19 26, 14 27, 11 24 C4 19, 3 10, 6 7Z"
          fill="#d4945a" opacity="0.7"/>
        {/* veios da madeira na pá */}
        <path d="M5 6 C11 7, 18 15, 18 23"   stroke="#7a3f10" strokeWidth="0.9" strokeLinecap="round" opacity="0.32"/>
        <path d="M8 4 C15 6, 23 14, 21 22"   stroke="#7a3f10" strokeWidth="0.8" strokeLinecap="round" opacity="0.28"/>
        <path d="M4 9 C8 12, 12 18, 12 25"   stroke="#7a3f10" strokeWidth="0.8" strokeLinecap="round" opacity="0.25"/>
        <path d="M12 3 C19 7, 25 13, 23 21"  stroke="#7a3f10" strokeWidth="0.7" strokeLinecap="round" opacity="0.2"/>
        <path d="M16 2 C22 7, 27 13, 25 20"  stroke="#7a3f10" strokeWidth="0.6" strokeLinecap="round" opacity="0.15"/>
        {/* brilho diagonal */}
        <path d="M6 6 C15 3, 23 11, 20 19" stroke="rgba(255,220,140,0.45)" strokeWidth="1.8" strokeLinecap="round"/>
        {/* contorno da pá */}
        <path d="M4 4 C18 -2, 30 10, 24 22 C20 28, 14 30, 10 26 C0 20, -2 8, 4 4Z"
          stroke="#7a3f10" strokeWidth="0.8" fill="none"/>
      </svg>
    </div>
  );
}

// ── NAV ───────────────────────────────────────────────────────────────
function Nav() {
  const scrollY = useScrollY();
  const [open, setOpen] = useState(false);
  const sc = scrollY > 50;
  const lks = [["Sobre","#sobre"],["Galeria","#galeria"],["Menu","#menu"],["Reservas","#reservas"],["Contactos","#contactos"]];
  return <>
    <nav style={{ position:"fixed", top:0, inset:"0 0 auto", zIndex:300, display:"flex", alignItems:"center", justifyContent:"space-between", padding:sc?"0.7rem 3rem":"1.4rem 3rem", background:sc?`rgba(13,28,43,0.96)`:"transparent", backdropFilter:sc?"blur(14px)":"none", borderBottom:sc?`1px solid rgba(49,86,117,0.25)`:"none", transition:"all 0.4s ease" }}>
      <a href="#inicio" style={{ display:"flex", alignItems:"center", gap:"0.7rem", textDecoration:"none" }}>
        <img src="/fotos/image.png" alt="O Casalinho" style={{ height:34, width:"auto", objectFit:"contain" }}/>
      </a>
      <ul style={{ display:"flex", gap:"2.2rem", listStyle:"none" }} className="nd">
        {lks.map(([l,h]) => <li key={l}><a href={h} style={{ color:"rgba(236,232,224,0.75)", textDecoration:"none", fontFamily:"Raleway,sans-serif", fontSize:"0.68rem", fontWeight:600, letterSpacing:"0.18em", textTransform:"uppercase" }}>{l}</a></li>)}
      </ul>
      <div style={{ display:"flex", alignItems:"center", gap:"1.2rem" }} className="nd">
        <a href="tel:+351262551328" style={{ fontFamily:"Raleway,sans-serif", fontSize:"0.65rem", fontWeight:600, letterSpacing:"0.08em", color:"rgba(216,207,190,0.55)", textDecoration:"none" }}>262 551 328</a>
        <a href="#reservas" style={{ ...BTN_P, padding:"0.5rem 1.4rem", fontSize:"0.6rem" }}>Reservar</a>
      </div>
      <button onClick={()=>setOpen(o=>!o)} className="nb" style={{ display:"none", flexDirection:"column", gap:"5px", background:"none", border:"none", cursor:"pointer", padding:4 }}>
        {[0,1,2].map(i=><span key={i} style={{ width:22, height:1.5, background:GL, display:"block" }}/>)}
      </button>
    </nav>
    {open && <div style={{ position:"fixed", inset:0, zIndex:299, background:`rgba(13,28,43,0.98)`, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:"2.5rem" }}>
      <button onClick={()=>setOpen(false)} style={{ position:"absolute", top:"1.5rem", right:"2rem", background:"none", border:"none", color:GL, fontSize:"1.5rem", cursor:"pointer" }}>✕</button>
      {lks.map(([l,h]) => <a key={l} href={h} onClick={()=>setOpen(false)} style={{ color:GL, textDecoration:"none", fontFamily:"Raleway,sans-serif", fontSize:"1.2rem", fontWeight:600, letterSpacing:"0.2em", textTransform:"uppercase" }}>{l}</a>)}
    </div>}
  </>;
}

// ── BUBBLES ───────────────────────────────────────────────────────────
const BUBBLES = [
  {size:8,  left:4,  dur:9,  delay:0,   op:0.12},
  {size:14, left:11, dur:12, delay:2,   op:0.08},
  {size:6,  left:19, dur:7,  delay:4,   op:0.14},
  {size:10, left:27, dur:10, delay:1,   op:0.10},
  {size:18, left:34, dur:14, delay:3,   op:0.06},
  {size:7,  left:41, dur:8,  delay:5,   op:0.13},
  {size:12, left:49, dur:11, delay:0.5, op:0.09},
  {size:9,  left:57, dur:8,  delay:3.5, op:0.11},
  {size:15, left:64, dur:13, delay:2.5, op:0.07},
  {size:6,  left:71, dur:8,  delay:4.5, op:0.14},
  {size:11, left:77, dur:10, delay:1.5, op:0.10},
  {size:8,  left:84, dur:7,  delay:6,   op:0.12},
  {size:16, left:89, dur:12, delay:2,   op:0.07},
  {size:5,  left:94, dur:9,  delay:4,   op:0.15},
  {size:13, left:3,  dur:11, delay:7,   op:0.08},
  {size:9,  left:47, dur:9,  delay:8,   op:0.11},
  {size:7,  left:69, dur:8,  delay:1,   op:0.13},
  {size:20, left:22, dur:15, delay:5,   op:0.05},
  {size:6,  left:55, dur:7,  delay:9,   op:0.12},
  {size:11, left:80, dur:10, delay:6.5, op:0.09},
];

// ── HERO (PARALLAX + PHOTO CAROUSEL) ─────────────────────────────────
const HERO_IMGS = [
  "/fotos/barca+de+mariscos+especial-1200h.png",
  "/fotos/cataplana-09bae0c5-1200h.png",
  "/fotos/Polvo+%C3%A0+Lagareiro-1200h.png",
  "/fotos/Lagosta+Suada-1200h.png",
];

function Hero() {
  const [v, setV] = useState(false);
  const [hIdx, setHIdx] = useState(0);
  const scrollY = useScrollY();
  useEffect(() => { const t = setTimeout(()=>setV(true),80); return ()=>clearTimeout(t); }, []);
  useEffect(() => { const t = setInterval(()=>setHIdx(i=>(i+1)%HERO_IMGS.length), 5500); return ()=>clearInterval(t); }, []);
  return (
    <section id="inicio" style={{ minHeight:"100vh", width:"100%", display:"flex", alignItems:"center", justifyContent:"center", background:AX, position:"relative", overflow:"hidden" }}>
      {/* Photo carousel background */}
      {HERO_IMGS.map((src,i)=>(
        <div key={i} style={{ position:"absolute", inset:0, backgroundImage:`url(${src})`, backgroundSize:"cover", backgroundPosition:"center", opacity:i===hIdx?0.22:0, transition:"opacity 2.2s ease", zIndex:0, transform:`translateY(${scrollY*0.12}px)` }}/>
      ))}
      {/* Dark gradient overlay */}
      <div style={{ position:"absolute", inset:0, background:`linear-gradient(165deg,${AX} 0%,rgba(13,28,43,0.84) 55%,rgba(31,58,80,0.9) 100%)`, zIndex:1, pointerEvents:"none" }}/>
      {/* Rising bubbles */}
      {BUBBLES.map((b,i) => (
        <div key={i} style={{ position:"absolute", zIndex:2, bottom:"-60px", left:`${b.left}%`, width:b.size, height:b.size, borderRadius:"50%", border:`1px solid rgba(216,207,190,${b.op*1.5})`, background:`rgba(49,86,117,${b.op})`, pointerEvents:"none", animation:`bubbleRise ${b.dur}s ${b.delay}s infinite ease-in` }}/>
      ))}
      <div style={{ position:"absolute", zIndex:2, inset:0, backgroundImage:"radial-gradient(circle,rgba(49,86,117,0.15) 1px,transparent 1px)", backgroundSize:"40px 40px", pointerEvents:"none", transform:`translateY(${scrollY*0.2}px)` }}/>
      <div style={{ position:"absolute", zIndex:2, width:"70vw", height:"70vw", borderRadius:"50%", background:`radial-gradient(circle,rgba(49,86,117,0.15) 0%,transparent 70%)`, top:"50%", left:"50%", transform:`translate(-50%,calc(-50% + ${scrollY*0.1}px))`, pointerEvents:"none" }}/>
      {/* Floating anchor bg */}
      {[{s:1.8,x:8,y:25,sp:0.12},{s:1.2,x:88,y:60,sp:0.08},{s:2.2,x:50,y:80,sp:0.15}].map((b,i)=>(
        <div key={i} style={{ position:"absolute", zIndex:2, left:`${b.x}%`, top:`${b.y}%`, fontSize:`${b.s}rem`, opacity:0.04, transform:`translateY(${scrollY*b.sp}px)`, pointerEvents:"none", userSelect:"none" }}>⚓</div>
      ))}
      <div style={{ position:"relative", zIndex:3, textAlign:"center", padding:"2rem", transform:`translateY(${scrollY*0.35}px)` }}>
        <div style={{ ...fu(v,0.1), marginBottom:"2rem", display:"inline-block" }}><img src="/fotos/image.png" alt="O Casalinho" style={{ height:110, width:"auto", objectFit:"contain" }}/></div>
        <p style={{ ...fu(v,0.25), fontFamily:"Raleway,sans-serif", fontSize:"0.62rem", fontWeight:700, letterSpacing:"0.45em", textTransform:"uppercase", color:G, marginBottom:"1.2rem" }}>Restaurante · Marisqueira · Nazaré</p>
        <h1 style={{ ...fu(v,0.35), fontFamily:"'Playfair Display',serif", fontSize:"clamp(3.8rem,10vw,8rem)", fontWeight:700, lineHeight:0.88, color:GL, margin:0 }}>O Casalinho</h1>
        <div style={{ ...fu(v,0.45), display:"flex", alignItems:"center", justifyContent:"center", gap:"1.2rem", margin:"2rem 0" }}>
          <div style={{ width:55, height:1, background:`linear-gradient(90deg,transparent,${G})` }}/><span style={{ color:G, fontSize:"0.9rem", opacity:0.8 }}>⚓</span><div style={{ width:55, height:1, background:`linear-gradient(90deg,${G},transparent)` }}/>
        </div>
        <p style={{ ...fu(v,0.5), fontFamily:"'Cormorant Garamond',serif", fontStyle:"italic", fontSize:"clamp(1rem,2.5vw,1.35rem)", color:"rgba(216,207,190,0.65)", marginBottom:"2.5rem" }}>Mariscos · Cataplanas · Peixe Grelhado</p>
        <div style={{ ...fu(v,0.65), display:"flex", gap:"1rem", justifyContent:"center", flexWrap:"wrap" }}>
          <a href="#menu" style={BTN_P}>Ver Menu</a>
          <a href="#reservas" style={BTN_O}>Reservar Mesa</a>
        </div>
        <div style={{ ...fu(v,0.9), marginTop:"4rem", animation:"bounce 2s 1.5s ease-in-out infinite" }}>
          <svg width="20" height="30" viewBox="0 0 20 30" fill="none" style={{ opacity:0.3 }}>
            <rect x="1" y="1" width="18" height="28" rx="9" stroke={GL} strokeWidth="1.5"/>
            <circle cx="10" cy="9" r="3" fill={GL}><animate attributeName="cy" values="9;18;9" dur="1.8s" repeatCount="indefinite"/></circle>
          </svg>
        </div>
      </div>
      {/* Slide indicators */}
      <div style={{ position:"absolute", bottom:"6.5rem", left:"50%", transform:"translateX(-50%)", display:"flex", gap:"7px", zIndex:4 }}>
        {HERO_IMGS.map((_,i)=>(
          <button key={i} onClick={()=>setHIdx(i)} style={{ width:i===hIdx?22:6, height:5, borderRadius:3, background:i===hIdx?"rgba(216,207,190,0.7)":"rgba(216,207,190,0.22)", border:"none", cursor:"pointer", transition:"all 0.4s", padding:0 }}/>
        ))}
      </div>
      <div style={{ position:"absolute", zIndex:4, bottom:0, left:0, right:0, height:"140px", background:`linear-gradient(to bottom,transparent,${W})`, pointerEvents:"none" }}/>
    </section>
  );
}

// ── SOBRE ─────────────────────────────────────────────────────────────
function Sobre() {
  const [ref, vis] = useInView();
  return (
    <section id="sobre" ref={ref} style={{ background:W, padding:"8rem 2rem" }}>
      <div style={{ maxWidth:1060, margin:"0 auto", display:"grid", gridTemplateColumns:"1fr 1fr", gap:"6rem", alignItems:"center" }} className="rg">
        <div style={fu(vis,0)}>
          <div style={{ position:"relative" }}>
            <div style={{ aspectRatio:"3/4", overflow:"hidden" }}>
              <img src="/fotos/image.png" alt="O Casalinho" style={{ width:"100%", height:"100%", objectFit:"cover", display:"block" }}/>
            </div>
            <div style={{ position:"absolute", top:-12, left:-12, right:12, bottom:-12, border:`1px solid rgba(49,86,117,0.2)`, pointerEvents:"none" }}/>
            <div style={{ position:"absolute", bottom:-18, right:-18, width:86, height:86, borderRadius:"50%", background:A, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", color:"white", fontFamily:"'Playfair Display',serif" }}>
              <span style={{ fontSize:"1.3rem", fontWeight:700, lineHeight:1 }}>+40</span>
              <span style={{ fontSize:"0.5rem", letterSpacing:"0.1em", textTransform:"uppercase", opacity:0.8 }}>anos</span>
            </div>
          </div>
        </div>
        <div style={fu(vis,0.2)}>
          <Ey c="A Nossa História"/><Ti c={<>Sabores que <em style={{ color:A, fontStyle:"italic" }}>contam histórias</em></>}/><Or col={A}/>
          <p style={BT}>Na <strong>Praça Sousa Oliveira, no coração da Nazaré</strong>, o Casalinho é uma referência da gastronomia local. Mariscos frescos, cataplanas fumegantes e peixe assado na brasa, servidos com o calor de um negócio de família.</p>
          <p style={{ ...BT, marginTop:"1rem" }}>Em 1908 foi construída a primeira Barca Salva-Vidas da Nazaré — <strong>"Nossa Senhora dos Aflitos"</strong>. O mar dava o pão, mas também colocava os pescadores em risco. Quando o sino tocava, lá ia a barca entrar ao mar. É dessa coragem que nos alimentamos.</p>
          <div style={{ display:"flex", gap:"3rem", marginTop:"2.5rem", paddingTop:"2rem", borderTop:`1px solid rgba(49,86,117,0.12)` }}>
            {[["100%","Produto fresco"],["3","Especialidades"],["♥","Família"]].map(([n,l])=>(
              <div key={l} style={{ textAlign:"center" }}>
                <span style={{ fontFamily:"'Playfair Display',serif", fontSize:"1.8rem", fontWeight:700, color:A, display:"block" }}>{n}</span>
                <span style={{ fontSize:"0.6rem", letterSpacing:"0.12em", textTransform:"uppercase", color:TL }}>{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ── ESPECIALIDADES ────────────────────────────────────────────────────
const ESPEC = [
  { nome:"Barca de Marisco Especial", cat:"Especialidade da Casa", desc:"A nossa estrela. Uma barca generosa para 3–4 pessoas com o melhor marisco do Atlântico.", preco:"78,00€", foto:"/fotos/barca+de+mariscos+especial-1200h.png" },
  { nome:"Cataplana de Tamboril", cat:"Cataplanas", desc:"Tamboril, camarão e amêijoa numa cataplana fumegante. Para 2 pessoas.", preco:"36,80€", foto:"/fotos/cataplana-09bae0c5-1200h.png" },
  { nome:"Polvo à Lagareiro", cat:"Grelhados", desc:"Polvo assado no forno com azeite, alho e batata. Uma receita de tradição.", preco:"18,40€", foto:"/fotos/Polvo+%C3%A0+Lagareiro-1200h.png" },
];

function ECard({ nome, cat, desc, preco, foto }) {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{ position:"relative", aspectRatio:"3/4", overflow:"hidden", background:AD, cursor:"pointer" }}>
      <img src={foto} alt={nome} style={{ width:"100%", height:"100%", objectFit:"cover", display:"block",
        opacity: hov ? 0.5 : 0.62, transform: hov ? "scale(1.07)" : "scale(1)", transition:"opacity 0.6s ease, transform 0.8s cubic-bezier(0.16,1,0.3,1)" }}/>
      <div style={{ position:"absolute", inset:0,
        background: hov
          ? "linear-gradient(to top,rgba(13,28,43,0.97) 0%,rgba(13,28,43,0.55) 55%,rgba(13,28,43,0.15) 100%)"
          : "linear-gradient(to top,rgba(13,28,43,0.88) 0%,rgba(13,28,43,0.25) 55%,transparent 100%)",
        transition:"background 0.5s ease" }}/>
      <div style={{ position:"absolute", bottom:0, left:0, right:0, padding:"2rem" }}>
        <span style={{ fontSize:"0.55rem", fontWeight:700, letterSpacing:"0.22em", textTransform:"uppercase", color:G, display:"block", marginBottom:"0.5rem" }}>{cat}</span>
        <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:"1.25rem", color:GL, fontStyle:"italic", lineHeight:1.2, marginBottom:"0.6rem" }}>{nome}</h3>
        <div style={{ maxHeight: hov ? "120px" : "0", overflow:"hidden", transition:"max-height 0.45s ease", opacity: hov ? 1 : 0 }}>
          <p style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"0.92rem", color:"rgba(216,207,190,0.68)", fontStyle:"italic", lineHeight:1.55, marginBottom:"0.9rem" }}>{desc}</p>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <span style={{ fontFamily:"'Playfair Display',serif", fontSize:"1.05rem", color:G, fontWeight:700 }}>{preco}</span>
            <a href="#menu" style={{ fontSize:"0.58rem", letterSpacing:"0.15em", textTransform:"uppercase", color:GL, borderBottom:`1px solid rgba(236,232,224,0.35)`, paddingBottom:"0.15rem", textDecoration:"none" }}>Ver na carta →</a>
          </div>
        </div>
      </div>
    </div>
  );
}

function Especialidades() {
  const [ref, vis] = useInView(0.1);
  return (
    <section ref={ref} style={{ background:AX, padding:"8rem 2rem" }}>
      <div style={fu(vis)}>
        <div style={{ textAlign:"center", marginBottom:"3.5rem" }}>
          <Ey c="02 · Pratos de Eleição" light/><Ti c={<>As Nossas <em style={{ color:G, fontStyle:"italic" }}>Especialidades</em></>} light/><Or col={G}/>
        </div>
        <div style={{ maxWidth:1060, margin:"0 auto", display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"1.2rem" }} className="eg">
          {ESPEC.map((e,i)=>(
            <div key={e.nome} style={{ ...fu(vis, i*0.15) }}>
              <ECard {...e}/>
            </div>
          ))}
        </div>
        <div style={{ textAlign:"center", marginTop:"3rem" }}>
          <a href="#menu" style={{ ...BTN_O, fontSize:"0.65rem" }}>Ver a Carta Completa →</a>
        </div>
      </div>
    </section>
  );
}

// ── REVIEWS ───────────────────────────────────────────────────────────
const REVIEWS = [
  { name:"Maria Fernanda", stars:5, text:"O melhor marisco que comi na Nazaré. A cataplana de tamboril é simplesmente incrível. Voltamos sempre que vimos à Nazaré!", via:"Google" },
  { name:"João & Ana", stars:5, text:"Ambiente familiar e acolhedor. O polvo à lagareiro estava perfeito e o serviço foi impecável. Recomendo vivamente!", via:"TripAdvisor" },
  { name:"Carlos Mendes", stars:5, text:"A barca de marisco especial justifica a viagem. Qualidade e quantidade excecionais. Uma experiência gastronómica memorável.", via:"Google" },
  { name:"Sophie Dubois", stars:5, text:"Magnifique restaurant! La cataplana de poisson était extraordinaire. Service très chaleureux. À ne pas manquer à Nazaré!", via:"TripAdvisor" },
];

function Reviews() {
  const [ref, vis] = useInView();
  const [cur, setCur] = useState(0);
  useEffect(() => { const t = setInterval(()=>setCur(c=>(c+1)%REVIEWS.length), 4500); return ()=>clearInterval(t); }, []);
  const rv = REVIEWS[cur];
  return (
    <section ref={ref} style={{ background:AD, padding:"6rem 2rem", overflow:"hidden" }}>
      <div style={fu(vis)}>
        <div style={{ textAlign:"center", marginBottom:"3rem" }}>
          <Ey c="O Que Dizem" light/><Ti c={<>Avaliações <em style={{ color:G, fontStyle:"italic" }}>dos Clientes</em></>} light/><Or col={G}/>
        </div>
        <div style={{ maxWidth:660, margin:"0 auto", textAlign:"center", minHeight:200, position:"relative" }}>
          <div key={cur} style={{ animation:"revealR 0.6s ease" }}>
            <div style={{ display:"flex", justifyContent:"center", gap:"4px", marginBottom:"1.5rem" }}>
              {Array(rv.stars).fill(0).map((_,i)=><span key={i} style={{ color:"#f0c040", fontSize:"1.2rem" }}>★</span>)}
            </div>
            <p style={{ fontFamily:"'Cormorant Garamond',serif", fontStyle:"italic", fontSize:"clamp(1.1rem,2.5vw,1.4rem)", color:GL, lineHeight:1.75, marginBottom:"1.5rem" }}>"{rv.text}"</p>
            <div>
              <span style={{ fontFamily:"Raleway,sans-serif", fontWeight:700, fontSize:"0.75rem", letterSpacing:"0.1em", color:G }}>{rv.name}</span>
              <span style={{ fontFamily:"Raleway,sans-serif", fontSize:"0.65rem", color:"rgba(216,207,190,0.45)", marginLeft:"0.8rem" }}>via {rv.via}</span>
            </div>
          </div>
        </div>
        {/* Dots */}
        <div style={{ display:"flex", justifyContent:"center", gap:"8px", marginTop:"2.5rem" }}>
          {REVIEWS.map((_,i)=>(
            <button key={i} onClick={()=>setCur(i)} style={{ width:i===cur?24:8, height:8, borderRadius:4, background:i===cur?G:"rgba(216,207,190,0.3)", border:"none", cursor:"pointer", transition:"all 0.3s", padding:0 }}/>
          ))}
        </div>
        <div style={{ textAlign:"center", marginTop:"2.5rem" }}>
          <a href="https://www.google.com/maps/search/O+Casalinho+Nazaré" target="_blank" rel="noreferrer" style={{ ...BTN_O, fontSize:"0.65rem" }}>Ver todas as avaliações no Google →</a>
        </div>
      </div>
    </section>
  );
}

// ── GALERIA ───────────────────────────────────────────────────────────
const DISHES = [
  { name:"Barca de Marisco Especial",        cat:"Especialidades", src:"/fotos/barca+de+mariscos+especial-1200h.png" },
  { name:"Barca de Marisco Grelhados",       cat:"Especialidades", src:"/fotos/barca+de+mariscos+grelhados-1200h.png" },
  { name:"Barca de Marisco",                 cat:"Especialidades", src:"/fotos/barca+de+mariscos+normal-1920w.png" },
  { name:"Arroz de Marisco c/ Lagosta",      cat:"Especialidades", src:"/fotos/26+Arr%C3%B4z+de+Marisco+c-Lagosta-2-1200h.png" },
  { name:"Açorda de Marisco",                cat:"Especialidades", src:"/fotos/a%C3%A7orda-4d3cf8c3-1200h.png" },
  { name:"Carne de Porco com Ameijoas",      cat:"Especialidades", src:"/fotos/carne+de+porco+com+ameijoas-1200h.png" },
  { name:"Cataplana de Tamboril c/ Camarão", cat:"Cataplanas",     src:"/fotos/cataplana-09bae0c5-1200h.png" },
  { name:"Cataplana de Mero",                cat:"Cataplanas",     src:"/fotos/cataplana-mero-1200h.png" },
  { name:"Polvo à Lagareiro",                cat:"Grelhados",      src:"/fotos/Polvo+%C3%A0+Lagareiro-1200h.png" },
  { name:"Robalo na Brasa",                  cat:"Grelhados",      src:"/fotos/robalo-1200h.png" },
  { name:"Dourada Grelhada",                 cat:"Grelhados",      src:"/fotos/dourada-1200h.png" },
  { name:"Linguado Grelhado",                cat:"Grelhados",      src:"/fotos/linguado-1200h.png" },
  { name:"Amêijoa à Bulhão Pato",            cat:"Mariscos",       src:"/fotos/ameijoa-7d7da856-1200h.png" },
  { name:"Camarão",                          cat:"Mariscos",       src:"/fotos/camar%C3%A3o-191c1b9e-1200h.png" },
  { name:"Ostras Frescas",                   cat:"Mariscos",       src:"/fotos/ostras-8d19a64a-1200h.png" },
  { name:"Lagosta Suada",                    cat:"Mariscos",       src:"/fotos/Lagosta+Suada-1200h.png" },
  { name:"Sapateira Cozida",                 cat:"Mariscos",       src:"/fotos/sapateira-5db2f1a3-1200h.png" },
  { name:"Bife da Vazia",                    cat:"Carnes",         src:"/fotos/Bife+da+Vazia-3803e8c5-1200h.png" },
];
const BGS = [`linear-gradient(135deg,#0d1c2b,#1e3347)`,`linear-gradient(135deg,#162434,#315675)`,`linear-gradient(135deg,#1a2e40,#253f55)`,`linear-gradient(135deg,#0f1e2e,#2a4a65)`,`linear-gradient(135deg,#12202e,#315675)`,`linear-gradient(135deg,#1e3347,#3a6080)`];

function GCard({ d, bg, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} onClick={onClick}
      style={{ breakInside:"avoid", marginBottom:"0.8rem", position:"relative", overflow:"hidden", cursor:"pointer", aspectRatio:"4/3", background:bg, transform:hov?"scale(1.015)":"scale(1)", transition:"transform 0.4s ease" }}>
      {d.src
        ? <img src={d.src} alt={d.name} style={{ width:"100%", height:"100%", objectFit:"contain", display:"block", padding:"0.5rem", transform:hov?"scale(1.07)":"scale(1)", transition:"transform 0.5s ease" }}/>
        : <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:hov?"3.2rem":"2.5rem", transition:"font-size 0.3s", opacity:0.45 }}>{d.em}</div>
      }
      <div style={{ position:"absolute", inset:0, background:hov?"rgba(13,28,43,0.72)":"transparent", transition:"background 0.3s", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:"0.4rem" }}>
        {hov && <>
          <span style={{ fontFamily:"'Playfair Display',serif", color:GL, fontSize:"1rem", fontStyle:"italic", textAlign:"center", padding:"0 1rem" }}>{d.name}</span>
          <span style={{ fontSize:"0.58rem", letterSpacing:"0.15em", textTransform:"uppercase", color:G }}>{d.cat}</span>
          <span style={{ marginTop:"0.4rem", fontSize:"0.58rem", color:"rgba(216,207,190,0.45)", letterSpacing:"0.1em", textTransform:"uppercase" }}>ver mais →</span>
        </>}
      </div>
    </div>
  );
}

function Galeria() {
  const [ref, vis] = useInView(0.05);
  const [cat, setCat] = useState("Todos");
  const [lb, setLb] = useState(null);
  const [lbIdx, setLbIdx] = useState(0);
  const cats = ["Todos","Especialidades","Cataplanas","Grelhados","Mariscos","Carnes"];
  const items = cat==="Todos" ? DISHES : DISHES.filter(d=>d.cat===cat);

  useEffect(() => {
    const fn = e => {
      if (!lb) return;
      if (e.key==="Escape") setLb(null);
      if (e.key==="ArrowRight") setLbIdx(i=>(i+1)%items.length);
      if (e.key==="ArrowLeft") setLbIdx(i=>(i-1+items.length)%items.length);
    };
    window.addEventListener("keydown",fn); return ()=>window.removeEventListener("keydown",fn);
  }, [lb, items]);

  const openLb = (d) => { setLb(d); setLbIdx(items.indexOf(d)); };

  return (
    <section id="galeria" ref={ref} style={{ background:AX, padding:"8rem 2rem" }}>
      <div style={fu(vis)}>
        <div style={{ textAlign:"center", marginBottom:"3rem" }}>
          <Ey c="Os Nossos Pratos" light/><Ti c={<>Galeria <em style={{ color:G, fontStyle:"italic" }}>Gastronómica</em></>} light/><Or col={G}/>
        </div>
        <div style={{ display:"flex", justifyContent:"center", gap:"0.4rem", flexWrap:"wrap", marginBottom:"2.5rem" }}>
          {cats.map(c=><button key={c} onClick={()=>setCat(c)} style={{ padding:"0.45rem 1.1rem", border:`1px solid`, borderColor:cat===c?G:"rgba(216,207,190,0.2)", background:cat===c?G:"transparent", color:cat===c?AX:"rgba(216,207,190,0.55)", fontFamily:"Raleway,sans-serif", fontSize:"0.63rem", fontWeight:600, letterSpacing:"0.12em", textTransform:"uppercase", cursor:"pointer", transition:"all 0.25s" }}>{c}</button>)}
        </div>
        <div style={{ maxWidth:1060, margin:"0 auto", columns:"3 280px", gap:"0.8rem" }}>
          {items.map((d,i) => <GCard key={d.name} d={d} bg={BGS[i%BGS.length]} onClick={()=>openLb(d)}/>)}
        </div>
      </div>
      {lb && (
        <div onClick={()=>setLb(null)} style={{ position:"fixed", inset:0, zIndex:500, background:"rgba(13,28,43,0.95)", backdropFilter:"blur(10px)", display:"flex", alignItems:"center", justifyContent:"center" }}>
          <div onClick={e=>e.stopPropagation()} style={{ background:AD, maxWidth:600, width:"90%", padding:"0 0 2rem", textAlign:"center", border:`1px solid rgba(49,86,117,0.3)`, position:"relative", overflow:"hidden" }}>
            <button onClick={()=>setLb(null)} style={{ position:"absolute", top:"1rem", right:"1rem", background:"none", border:"none", color:GL, fontSize:"1.3rem", cursor:"pointer", opacity:0.6 }}>✕</button>
            {items[lbIdx].src
              ? <img src={items[lbIdx].src} alt={items[lbIdx].name} style={{ width:"100%", height:300, objectFit:"contain", display:"block", padding:"1rem" }}/>
              : <div style={{ fontSize:"5rem", padding:"2.5rem 0 1rem", animation:"floatEm 3s ease-in-out infinite alternate" }}>{items[lbIdx].em||"🍽️"}</div>
            }
            <div style={{ padding:"1.5rem 2.5rem 0" }}>
              <span style={{ fontSize:"0.6rem", fontWeight:700, letterSpacing:"0.2em", textTransform:"uppercase", color:G, display:"block", marginBottom:"0.5rem" }}>{items[lbIdx].cat}</span>
              <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:"1.6rem", color:GL, fontStyle:"italic", marginBottom:"1rem" }}>{items[lbIdx].name}</h3>
              {/* Navigation */}
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:"1rem" }}>
                <button onClick={()=>setLbIdx(i=>(i-1+items.length)%items.length)} style={{ background:"none", border:`1px solid rgba(216,207,190,0.2)`, color:GL, width:40, height:40, cursor:"pointer", fontSize:"1.2rem" }}>‹</button>
                <span style={{ fontSize:"0.65rem", color:"rgba(216,207,190,0.4)", letterSpacing:"0.1em" }}>{lbIdx+1} / {items.length}</span>
                <button onClick={()=>setLbIdx(i=>(i+1)%items.length)} style={{ background:"none", border:`1px solid rgba(216,207,190,0.2)`, color:GL, width:40, height:40, cursor:"pointer", fontSize:"1.2rem" }}>›</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

// ── PARALLAX DIVIDER ──────────────────────────────────────────────────
function ParallaxDivider() {
  const scrollY = useScrollY();
  return (
    <div style={{ position:"relative", height:420, overflow:"hidden" }}>
      <div style={{ position:"absolute", top:"-20%", bottom:"-20%", left:0, right:0,
        backgroundImage:`url(/fotos/barca+de+mariscos+normal-1920w.png)`,
        backgroundSize:"cover", backgroundPosition:"center",
        opacity:0.3, transform:`translateY(${scrollY*0.18}px)`, transition:"transform 0s" }}/>
      <div style={{ position:"absolute", inset:0,
        background:`linear-gradient(to right,${AX} 0%,rgba(13,28,43,0.65) 40%,rgba(13,28,43,0.65) 60%,${AX} 100%)` }}/>
      <div style={{ position:"absolute", inset:0,
        background:`linear-gradient(to bottom,${AX} 0%,transparent 20%,transparent 80%,${W} 100%)` }}/>
      <div style={{ position:"relative", zIndex:2, height:"100%", display:"flex", flexDirection:"column",
        alignItems:"center", justifyContent:"center", textAlign:"center", padding:"2rem" }}>
        <div style={{ color:G, fontSize:"1.8rem", marginBottom:"1.2rem", opacity:0.35 }}>⚓</div>
        <p style={{ fontFamily:"'Cormorant Garamond',serif", fontStyle:"italic",
          fontSize:"clamp(1.2rem,3vw,1.85rem)", color:GL, maxWidth:640, lineHeight:1.65, marginBottom:"1.5rem" }}>
          "Mariscos frescos, cataplanas fumegantes e peixe assado na brasa —<br/>
          servidos com o calor de um negócio de família."
        </p>
        <div style={{ display:"flex", alignItems:"center", gap:"1rem" }}>
          <div style={{ width:44, height:1, background:G, opacity:0.25 }}/>
          <span style={{ fontSize:"0.58rem", letterSpacing:"0.28em", textTransform:"uppercase", color:G, opacity:0.5 }}>Nazaré · Portugal</span>
          <div style={{ width:44, height:1, background:G, opacity:0.25 }}/>
        </div>
      </div>
    </div>
  );
}

// ── MENU ──────────────────────────────────────────────────────────────
const MENU_D = {
  "Entradas":[{n:"Pão Torrado c/ Manteiga",p:"2,20€"},{n:"Sopa de Legumes",p:"2,60€"},{n:"Sopa de Peixe",p:"4,20€"},{n:"Creme de Marisco",p:"5,00€"},{n:"Salada Mista",p:"4,00€"},{n:"Salada Rica",p:"8,00€"},{n:"Pastéis de Bacalhau",p:"9,00€"},{n:"Cocktail de Camarão",p:"12,90€"},{n:"Camarão Folhado Frito",d:"2 pessoas",p:"14,00€"}],
  "Peixe Assado":[{n:"Sardinha Assada",d:"c/ Salada e Batata",p:"12,90€"},{n:"Dourada",d:"c/ Salada e Batata",p:"14,40€"},{n:"Robalo",d:"c/ Salada e Batata",p:"15,00€"},{n:"Rolinhos de Mero c/ Bacon",d:"c/ Salada e Batata",p:"15,60€"},{n:"Espetada de Lulas c/ Bacon",d:"c/ Salada e Batata",p:"15,60€"},{n:"Salmão \"à lá Guille\" c/ Camarão",p:"15,00€"},{n:"Bacalhau \"À D. Dinis\"",p:"18,20€"},{n:"Polvo \"À Lagareiro\"",p:"18,40€"},{n:"Robalo ao Kilo",d:"c/ Salada e Batata",p:"52,00€/kg"},{n:"Linguado ao Kilo",d:"c/ Salada e Batata",p:"54,00€/kg"},{n:"Cabeça de Garoupa ao Kilo",d:"c/ Legumes e Batata",p:"38,00€/kg"},{n:"Posta de Garoupa ao Kilo",d:"c/ Salada e Batata",p:"56,00€/kg"}],
  "Peixe c/ Molhos":[{n:"Cataplana de Tamboril c/ Camarão, Amêijoa e Arroz",d:"2 pessoas",p:"36,80€"},{n:"Cataplana de Peixe \"À Casalinho\"",d:"c/ Amêijoas, Camarão e Batatinhas · 2 pessoas",p:"36,30€"},{n:"Cataplana de Choco com Camarão e Arroz",d:"2 pessoas",p:"32,60€"},{n:"Bacalhau c/ Natas, Camarão e Salada Juliana",d:"2 pessoas",p:"27,80€"},{n:"Pescada \"À Casalinho\" c/ Amêijoas e Batatinhas",p:"18,90€"},{n:"Arroz de Marisco na Cataplana",d:"2 pessoas",p:"39,40€"}],
  "Especialidades":[{n:"Arroz de Marisco c/ Lagosta",d:"2 pessoas",p:"45,00€"},{n:"Açorda de Marisco",p:"18,00€"},{n:"Lagosta Suada c/ Vinho do Porto e Arroz",d:"2 pessoas",p:"39,00€"},{n:"Lagosta à Americana c/ Arroz",d:"2 pessoas",p:"39,00€"},{n:"Caldeirada de Mariscos",d:"2 pessoas",p:"59,60€"},{n:"Barca de Marisco",d:"2/3 pessoas",p:"55,00€"},{n:"Barca de Marisco \"Especial\"",d:"3/4 pessoas",p:"78,00€"},{n:"Barca de Marisco Grelhados",d:"3/4 pessoas",p:"115,00€"}],
  "Mariscos":[{n:"Amêijoa à Bulhão Pato",p:"22,50€"},{n:"Amêijoa à Marinheiro",p:"22,50€"},{n:"Amêijoa ao Natural",p:"22,50€"},{n:"Camarão Cozido",p:"42,00€/kg"},{n:"Camarão Frito Descascado com Alho",p:"46,00€/kg"},{n:"Camarão Tigre Grelhado",p:"76,00€/kg"},{n:"Sapateira Cozida",p:"34,00€/kg"},{n:"Percebes Cozidos",p:"38,00€/kg"},{n:"Ostras",p:"30,00€/kg"}],
  "Mariscos Vivos":[{n:"Santola",p:"34,00€/kg"},{n:"Lagosta Cozida",p:"72,00€/kg"},{n:"Lagosta Grelhada",p:"78,00€/kg"},{n:"Lavagante",p:"92,00€/kg"},{n:"Lagosta (viva)",p:"115,00€/kg"},{n:"Arroz de Lagosta",p:"120,00€/kg"}],
  "Carnes & Omeletes":[{n:"Bife da Vazia c/ Ovo",d:"c/ Arroz, Salada e Batatas Fritas",p:"17,20€"},{n:"Bitoque de Porco ou Peru c/ Ovo",d:"c/ Batatas Fritas",p:"12,90€"},{n:"Carne de Porco c/ Amêijoas e Batatas",p:"15,60€"},{n:"Omelete de Camarão",d:"c/ Salada e Batata",p:"14,50€"},{n:"Omelete de Queijo",d:"c/ Salada e Batata",p:"12,30€"}],
  "Vinhos":[{n:"Sensato / Dona Ermelinda 0,750l",d:"Branco ou Tinto",p:"12,00€"},{n:"Sensato / Dona Ermelinda 0,375l",d:"Branco ou Tinto",p:"7,00€"}],
};

function MenuSection() {
  const [ref, vis] = useInView();
  const [tab, setTab] = useState("Entradas");
  return (
    <section id="menu" ref={ref} style={{ background:W, padding:"8rem 2rem" }}>
      <div style={fu(vis)}>
        <div style={{ textAlign:"center", marginBottom:"3rem" }}>
          <Ey c="Gastronomia"/><Ti c={<>A Nossa <em style={{ color:A, fontStyle:"italic" }}>Carta</em></>}/><Or col={A}/>
        </div>
        <div style={{ display:"flex", justifyContent:"center", flexWrap:"wrap", maxWidth:820, margin:"0 auto 3rem", border:`1px solid rgba(49,86,117,0.15)` }}>
          {Object.keys(MENU_D).map(t=><button key={t} onClick={()=>setTab(t)} style={{ flex:"1 1 auto", padding:"0.7rem 0.8rem", background:tab===t?AD:"transparent", color:tab===t?GL:TL, border:"none", borderRight:`1px solid rgba(49,86,117,0.1)`, fontFamily:"Raleway,sans-serif", fontSize:"0.62rem", fontWeight:600, letterSpacing:"0.1em", textTransform:"uppercase", cursor:"pointer", transition:"all 0.25s", whiteSpace:"nowrap" }}>{t}</button>)}
        </div>
        <div style={{ maxWidth:720, margin:"0 auto" }}>
          {MENU_D[tab].map((item,i)=>(
            <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", padding:"1rem 0", borderBottom:`1px solid rgba(49,86,117,0.1)`, gap:"1rem", opacity:0, animation:`fadeIn 0.4s ${i*0.04}s ease forwards` }}>
              <div style={{ flex:1 }}>
                <span style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"1.1rem", color:AD, display:"block" }}>{item.n}</span>
                {item.d && <span style={{ fontSize:"0.76rem", color:TL, fontStyle:"italic", marginTop:"0.1rem", display:"block" }}>{item.d}</span>}
              </div>
              <span style={{ fontFamily:"'Playfair Display',serif", fontSize:"0.98rem", color:A, fontWeight:700, whiteSpace:"nowrap" }}>{item.p}</span>
            </div>
          ))}
        </div>
        <p style={{ textAlign:"center", fontFamily:"'Cormorant Garamond',serif", fontStyle:"italic", fontSize:"0.88rem", color:TL, border:`1px solid rgba(49,86,117,0.12)`, maxWidth:560, margin:"2.5rem auto 0", padding:"1.2rem" }}>
          ✦ IVA incluído à taxa legal em vigor · NIF 513137580<br/>Fazemos outros pratos por encomenda
        </p>
      </div>
    </section>
  );
}

// ── RESERVAS ─────────────────────────────────────────────────────────
const MNS=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const DNS=["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];
const TMS=["12:00","12:30","13:00","13:30","14:00","19:00","19:30","20:00","20:30","21:00","21:30","22:00","22:30"];

function Reservas() {
  const [ref, vis] = useInView();
  const now = new Date();
  const [yr,setYr]=useState(now.getFullYear()); const [mo,setMo]=useState(now.getMonth());
  const [day,setDay]=useState(null); const [time,setTime]=useState(""); const [pax,setPax]=useState("2");
  const [fm,setFm]=useState({name:"",phone:"",email:"",notes:""});
  const [status,setStatus]=useState("idle"); // idle | sending | done | error
  const fd=new Date(yr,mo,1).getDay(); const dim=new Date(yr,mo+1,0).getDate();
  const isPast=d=>new Date(yr,mo,d)<new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const isThurs=d=>new Date(yr,mo,d).getDay()===4;
  const isTd=d=>d===now.getDate()&&mo===now.getMonth()&&yr===now.getFullYear();
  const pm=()=>{mo===0?(setMo(11),setYr(y=>y-1)):setMo(m=>m-1);setDay(null);setTime("");};
  const nm=()=>{mo===11?(setMo(0),setYr(y=>y+1)):setMo(m=>m+1);setDay(null);setTime("");};

  const submit = async () => {
    if(!day||!time||!fm.name.trim()||!fm.phone.trim()) { setStatus("error"); return; }
    setStatus("sending");
    // Track reservation attempt (analytics-ready)
    if (window.gtag) window.gtag("event","reservation_submit",{ event_category:"engagement", event_label:`${day}/${mo+1}/${yr} ${time}` });
    const ok = await sendReservationEmail({ ...fm, pax, day, mo, yr, time });
    setStatus(ok ? "done" : "error_send");
  };

  const inp={padding:"0.78rem 1rem",border:`1px solid rgba(49,86,117,0.2)`,background:W,fontFamily:"Raleway,sans-serif",fontSize:"0.87rem",color:"#1a2530",outline:"none",width:"100%",boxSizing:"border-box"};

  return (
    <section id="reservas" ref={ref} style={{ background:G, padding:"8rem 2rem" }}>
      <div style={fu(vis)}>
        <div style={{ textAlign:"center", marginBottom:"3rem" }}>
          <Ey c="Mesa"/><Ti c={<>Reserve a Sua <em style={{ color:A, fontStyle:"italic" }}>Mesa</em></>}/><Or col={A}/>
        </div>

        {status==="done" ? (
          <div style={{ maxWidth:480, margin:"0 auto", textAlign:"center", background:"white", padding:"4rem 2.5rem", borderTop:`3px solid ${A}`, boxShadow:"0 8px 40px rgba(30,51,71,0.1)" }}>
            <div style={{ fontSize:"2.8rem", marginBottom:"1rem" }}>⚓</div>
            <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:"1.7rem", color:AD }}>Reserva Enviada!</h3>
            <p style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"1.1rem", color:TL, fontStyle:"italic", marginTop:"0.5rem" }}>{day}/{mo+1}/{yr} às {time} — {pax} pessoa{pax!=="1"?"s":""}</p>
            <p style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"0.95rem", color:TL, marginTop:"1rem", fontStyle:"italic" }}>Receberá confirmação em breve. Obrigado, {fm.name.split(" ")[0]}!</p>
            <button onClick={()=>{setStatus("idle");setDay(null);setTime("");setFm({name:"",phone:"",email:"",notes:""});}} style={{ ...BTN_P, marginTop:"2rem" }}>Nova Reserva</button>
          </div>
        ) : (
          <div style={{ maxWidth:860, margin:"0 auto", background:"white", display:"grid", gridTemplateColumns:"1fr 1fr", gap:0, boxShadow:"0 8px 40px rgba(30,51,71,0.1)", borderTop:`3px solid ${A}` }} className="rg">
            {/* Calendar */}
            <div style={{ padding:"2.5rem", borderRight:`1px solid rgba(49,86,117,0.1)` }}>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"1.5rem" }}>
                <button onClick={pm} style={{ background:"none",border:"none",cursor:"pointer",fontSize:"1.3rem",color:A }}>‹</button>
                <span style={{ fontFamily:"'Playfair Display',serif",fontSize:"1rem",color:AD,fontStyle:"italic" }}>{MNS[mo]} {yr}</span>
                <button onClick={nm} style={{ background:"none",border:"none",cursor:"pointer",fontSize:"1.3rem",color:A }}>›</button>
              </div>
              <div style={{ display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2,marginBottom:4 }}>
                {DNS.map(d=><div key={d} style={{ textAlign:"center",fontSize:"0.58rem",fontWeight:700,letterSpacing:"0.05em",color:TL,padding:"0.3rem 0" }}>{d}</div>)}
              </div>
              <div style={{ display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2 }}>
                {Array(fd).fill(null).map((_,i)=><div key={"e"+i}/>)}
                {Array(dim).fill(null).map((_,i)=>{
                  const d=i+1,past=isPast(d),thu=isThurs(d),td=isTd(d),sel=day===d,off=past||thu;
                  return <button key={d} onClick={()=>!off&&setDay(d)} title={thu&&!past?"Fechado":"undefined"} style={{ padding:"0.45rem 0",textAlign:"center",fontFamily:"Raleway,sans-serif",fontSize:"0.8rem",fontWeight:sel?700:400,background:sel?A:td&&!thu?"rgba(49,86,117,0.08)":"transparent",color:off?"rgba(49,86,117,0.18)":sel?"white":AD,border:td&&!sel&&!thu?`1px solid rgba(49,86,117,0.3)`:"1px solid transparent",cursor:off?"not-allowed":"pointer",borderRadius:1,transition:"all 0.2s",textDecoration:thu&&!past?"line-through":undefined }}>{d}</button>;
                })}
              </div>
              {day && <div style={{ marginTop:"1.8rem" }}>
                <p style={{ fontSize:"0.6rem",fontWeight:700,letterSpacing:"0.15em",textTransform:"uppercase",color:TL,marginBottom:"0.8rem" }}>Hora — {day}/{mo+1}/{yr}</p>
                <div style={{ display:"flex",flexWrap:"wrap",gap:"0.35rem" }}>
                  {TMS.map(t=><button key={t} onClick={()=>setTime(t)} style={{ padding:"0.38rem 0.65rem",background:time===t?A:"transparent",color:time===t?"white":AD,border:`1px solid ${time===t?A:"rgba(49,86,117,0.2)"}`,fontFamily:"Raleway,sans-serif",fontSize:"0.73rem",cursor:"pointer",transition:"all 0.2s" }}>{t}</button>)}
                </div>
              </div>}
            </div>
            {/* Form */}
            <div style={{ padding:"2.5rem", display:"flex", flexDirection:"column", gap:"1rem" }}>
              {[["Nome *","text","O seu nome","name"],["Telefone *","tel","+351 000 000 000","phone"],["Email","email","email@exemplo.com","email"]].map(([label,type,ph,key])=>(
                <div key={key}>
                  <label style={{ display:"block",fontSize:"0.58rem",fontWeight:700,letterSpacing:"0.15em",textTransform:"uppercase",color:TL,marginBottom:"0.35rem" }}>{label}</label>
                  <input type={type} placeholder={ph} value={fm[key]} onChange={e=>setFm(f=>({...f,[key]:e.target.value}))} style={inp}/>
                </div>
              ))}
              <div>
                <label style={{ display:"block",fontSize:"0.58rem",fontWeight:700,letterSpacing:"0.15em",textTransform:"uppercase",color:TL,marginBottom:"0.35rem" }}>Nº de Pessoas</label>
                <select value={pax} onChange={e=>setPax(e.target.value)} style={{ ...inp,appearance:"none" }}>
                  {["1","2","3","4","5","6","7","8+"].map(n=><option key={n} value={n}>{n} {n==="8+"?"ou mais":n==="1"?"pessoa":"pessoas"}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display:"block",fontSize:"0.58rem",fontWeight:700,letterSpacing:"0.15em",textTransform:"uppercase",color:TL,marginBottom:"0.35rem" }}>Notas</label>
                <textarea rows={3} placeholder="Alergias, ocasião especial..." value={fm.notes} onChange={e=>setFm(f=>({...f,notes:e.target.value}))} style={{ ...inp,resize:"vertical" }}/>
              </div>
              {day&&time&&<div style={{ padding:"0.8rem",background:"rgba(49,86,117,0.06)",border:"1px solid rgba(49,86,117,0.12)",fontFamily:"'Cormorant Garamond',serif",fontStyle:"italic",fontSize:"0.9rem",color:AD }}>📅 {day}/{mo+1}/{yr} às {time} · {pax} pessoa{pax!=="1"?"s":""}</div>}
              {status==="error"&&<p style={{ fontSize:"0.78rem",color:"#c0392b",fontStyle:"italic" }}>Por favor preencha: data, hora, nome e telefone.</p>}
              {status==="error_send"&&<p style={{ fontSize:"0.78rem",color:"#c0392b",fontStyle:"italic" }}>Erro ao enviar. Ligue-nos: <a href="tel:+351262551328" style={{ color:A }}>262 551 328</a></p>}
              <button onClick={submit} disabled={status==="sending"} style={{ ...BTN_P,width:"100%",textAlign:"center",opacity:status==="sending"?0.7:(!day||!time||!fm.name||!fm.phone)?0.45:1 }}>
                {status==="sending" ? "A enviar..." : "Enviar Reserva"}
              </button>
              <div style={{ display:"flex",gap:"0.6rem",marginTop:"0.2rem" }}>
                <a href="tel:+351262551328" style={{ flex:1,textAlign:"center",padding:"0.65rem",border:`1px solid rgba(49,86,117,0.25)`,color:A,textDecoration:"none",fontFamily:"Raleway,sans-serif",fontSize:"0.72rem",letterSpacing:"0.1em",fontWeight:600 }}>📞 Ligar</a>
                <a href="https://wa.me/351262551328?text=Olá!%20Gostaria%20de%20fazer%20uma%20reserva%20no%20O%20Casalinho." target="_blank" rel="noreferrer" style={{ flex:1,textAlign:"center",padding:"0.65rem",background:"#25d366",color:"white",textDecoration:"none",fontFamily:"Raleway,sans-serif",fontSize:"0.72rem",letterSpacing:"0.1em",fontWeight:600 }}>WhatsApp</a>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// ── HORÁRIOS ─────────────────────────────────────────────────────────
function Horarios() {
  return (
    <div style={{ background:A, padding:"2rem 4rem", display:"flex", justifyContent:"center", gap:"3rem", flexWrap:"wrap" }}>
      {[["Segunda a Quarta","12:00–15:00 · 19:00–22:00"],["Quinta","Fechado *"],["Sexta e Sábado","12:00–15:30 · 19:00–23:00"],["Domingo","12:00–23:00"]].map(([d,h])=>(
        <div key={d} style={{ textAlign:"center",color:"white" }}>
          <span style={{ display:"block",fontSize:"0.58rem",letterSpacing:"0.2em",textTransform:"uppercase",opacity:0.7,marginBottom:"0.3rem" }}>{d}</span>
          <span style={{ fontFamily:"'Playfair Display',serif",fontSize:"0.95rem",fontWeight:700 }}>{h}</span>
        </div>
      ))}
      <div style={{ width:"100%",textAlign:"center",marginTop:"0.5rem" }}>
        <span style={{ fontSize:"0.65rem",color:"rgba(255,255,255,0.5)",fontStyle:"italic" }}>* Aberto em verão, feriados e épocas especiais</span>
      </div>
    </div>
  );
}

// ── CONTACTOS + MAPA ──────────────────────────────────────────────────
function Contactos() {
  const [ref, vis] = useInView();
  return (
    <section id="contactos" ref={ref} style={{ background:AX, padding:"8rem 2rem" }}>
      <div style={fu(vis)}>
        <div style={{ textAlign:"center", marginBottom:"3rem" }}>
          <Ey c="Onde Estamos" light/><Ti c={<>Entre em <em style={{ color:G, fontStyle:"italic" }}>Contacto</em></>} light/><Or col={G}/>
        </div>
        <div style={{ maxWidth:860, margin:"0 auto", display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:1, background:"rgba(255,255,255,0.05)", marginBottom:"3rem" }} className="rg3">
          {[{icon:"📍",label:"Morada",val:"Praça Sousa Oliveira, 7\n2450–109 Nazaré"},{icon:"📞",label:"Telefone",val:"262 551 328",href:"tel:+351262551328"},{icon:"📧",label:"Email",val:"casalinho.nazare@gmail.com",href:"mailto:casalinho.nazare@gmail.com"}].map(c=>(
            <div key={c.label} style={{ background:"rgba(255,255,255,0.03)",padding:"2.5rem 2rem",textAlign:"center" }}>
              <span style={{ fontSize:"1.6rem",display:"block",marginBottom:"1rem" }}>{c.icon}</span>
              <span style={{ fontSize:"0.58rem",fontWeight:700,letterSpacing:"0.2em",textTransform:"uppercase",color:G,display:"block",marginBottom:"0.6rem" }}>{c.label}</span>
              {c.href?<a href={c.href} style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:"1rem",color:"rgba(247,244,239,0.75)",textDecoration:"none" }}>{c.val}</a>:<div style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:"1rem",color:"rgba(247,244,239,0.75)",whiteSpace:"pre-line" }}>{c.val}</div>}
            </div>
          ))}
        </div>
        <div style={{ maxWidth:860, margin:"0 auto", overflow:"hidden", border:`1px solid rgba(49,86,117,0.25)` }}>
          <iframe title="O Casalinho Nazaré"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d775.7!2d-9.0715!3d39.6014!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xd18e36a5a5a5a5a%3A0xb5b5b5b5b5b5b5b5!2sPra%C3%A7a%20Sousa%20Oliveira%2C%20Nazar%C3%A9!5e0!3m2!1spt!2spt!4v1700000000000"
            width="100%" height="320" style={{ border:0,display:"block",filter:"grayscale(20%) contrast(1.1) brightness(0.9)" }}
            allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"/>
        </div>
        <div style={{ display:"flex",justifyContent:"center",gap:"1rem",marginTop:"2.5rem",flexWrap:"wrap" }}>
          {[["Instagram","https://www.instagram.com/casalinho.nazare"],["Facebook","https://www.facebook.com/casalinhonazare"],["casalinho.pt","https://www.casalinho.pt"]].map(([l,h])=>(
            <a key={l} href={h} target="_blank" rel="noreferrer" style={{ padding:"0.55rem 1.4rem",border:`1px solid rgba(216,207,190,0.18)`,color:"rgba(216,207,190,0.5)",textDecoration:"none",fontFamily:"Raleway,sans-serif",fontSize:"0.62rem",letterSpacing:"0.15em",textTransform:"uppercase",transition:"all 0.3s" }}>{l}</a>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── FOOTER ────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer style={{ background:"#060d14", padding:"5rem 2rem 2.5rem" }}>
      <div style={{ maxWidth:1060, margin:"0 auto", display:"grid", gridTemplateColumns:"1.6fr 1fr 1fr", gap:"3.5rem", paddingBottom:"3rem", borderBottom:"1px solid rgba(216,207,190,0.07)" }} className="ftg">
        {/* Coluna 1 — Marca */}
        <div>
          <div style={{ display:"flex", alignItems:"center", gap:"0.8rem", marginBottom:"1rem" }}>
            <img src="/fotos/image.png" alt="O Casalinho" style={{ height:38, width:"auto", objectFit:"contain", opacity:0.55 }}/>
            <span style={{ fontFamily:"'Playfair Display',serif", color:GL, fontSize:"1.05rem" }}><em style={{ fontStyle:"italic", color:G }}>O</em> Casalinho</span>
          </div>
          <p style={{ fontFamily:"'Cormorant Garamond',serif", fontStyle:"italic", fontSize:"0.95rem", color:"rgba(216,207,190,0.35)", lineHeight:1.75, marginBottom:"1.8rem" }}>
            Restaurante Marisqueira na Praça Sousa Oliveira,<br/>no coração da Nazaré.
          </p>
          <div style={{ display:"flex", gap:"0.7rem" }}>
            {[["Instagram","https://www.instagram.com/casalinho.nazare","IG"],["Facebook","https://www.facebook.com/casalinhonazare","FB"]].map(([label,href,abbr])=>(
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}
                style={{ width:36, height:36, border:"1px solid rgba(216,207,190,0.18)", display:"flex", alignItems:"center", justifyContent:"center",
                  color:"rgba(216,207,190,0.45)", textDecoration:"none", fontFamily:"Raleway,sans-serif", fontSize:"0.6rem", fontWeight:700,
                  letterSpacing:"0.05em", transition:"all 0.3s" }}>{abbr}</a>
            ))}
          </div>
        </div>
        {/* Coluna 2 — Horários */}
        <div>
          <h4 style={{ fontFamily:"Raleway,sans-serif", fontSize:"0.58rem", fontWeight:700, letterSpacing:"0.22em", textTransform:"uppercase", color:G, marginBottom:"1.4rem" }}>Horários</h4>
          {[["Seg – Qua","12:00–15:00 · 19:00–22:00"],["Quinta","Fechado *"],["Sex – Sáb","12:00–15:30 · 19:00–23:00"],["Domingo","12:00–23:00"]].map(([d,h])=>(
            <div key={d} style={{ display:"flex", justifyContent:"space-between", marginBottom:"0.65rem", gap:"0.8rem" }}>
              <span style={{ fontFamily:"Raleway,sans-serif", fontSize:"0.7rem", color:"rgba(216,207,190,0.38)", whiteSpace:"nowrap" }}>{d}</span>
              <span style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"0.82rem", color:"rgba(216,207,190,0.62)", textAlign:"right" }}>{h}</span>
            </div>
          ))}
          <p style={{ fontSize:"0.58rem", color:"rgba(216,207,190,0.25)", fontStyle:"italic", marginTop:"0.6rem" }}>* Aberto em verão e feriados</p>
        </div>
        {/* Coluna 3 — Contactos */}
        <div>
          <h4 style={{ fontFamily:"Raleway,sans-serif", fontSize:"0.58rem", fontWeight:700, letterSpacing:"0.22em", textTransform:"uppercase", color:G, marginBottom:"1.4rem" }}>Contactos</h4>
          <p style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:"0.92rem", color:"rgba(216,207,190,0.5)", lineHeight:1.75, marginBottom:"0.9rem" }}>
            Praça Sousa Oliveira, 7<br/>2450–109 Nazaré
          </p>
          <a href="tel:+351262551328" style={{ display:"block", fontFamily:"'Cormorant Garamond',serif", fontSize:"0.95rem", color:"rgba(216,207,190,0.65)", textDecoration:"none", marginBottom:"0.4rem" }}>262 551 328</a>
          <a href="mailto:casalinho.nazare@gmail.com" style={{ display:"block", fontFamily:"'Cormorant Garamond',serif", fontSize:"0.82rem", color:"rgba(216,207,190,0.38)", textDecoration:"none" }}>casalinho.nazare@gmail.com</a>
        </div>
      </div>
      <div style={{ maxWidth:1060, margin:"0 auto", paddingTop:"1.5rem", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:"0.5rem" }}>
        <p style={{ fontSize:"0.57rem", color:"rgba(216,207,190,0.18)", letterSpacing:"0.04em" }}>© {new Date().getFullYear()} Restaurante O Casalinho · NIF 513137580</p>
        <p style={{ fontSize:"0.57rem", color:"rgba(216,207,190,0.18)", letterSpacing:"0.04em" }}>Praça Sousa Oliveira, 7 · Nazaré, Portugal</p>
      </div>
    </footer>
  );
}

// ── FLOATING BUTTONS (WhatsApp + Call) ───────────────────────────────
function FloatButtons() {
  const [hovWa, setHovWa] = useState(false);
  const [hovCall, setHovCall] = useState(false);
  const btnBase = { display:"flex", alignItems:"center", justifyContent:"center", gap:"0.6rem", height:52, borderRadius:26, textDecoration:"none", transition:"all 0.3s cubic-bezier(0.16,1,0.3,1)", overflow:"hidden", whiteSpace:"nowrap", boxShadow:"0 4px 20px rgba(0,0,0,0.25)" };
  return (
    <div style={{ position:"fixed", bottom:"2rem", right:"2rem", zIndex:400, display:"flex", flexDirection:"column", gap:"0.7rem", alignItems:"flex-end" }}>
      {/* Call */}
      <a href="tel:+351262551328" onMouseEnter={()=>setHovCall(true)} onMouseLeave={()=>setHovCall(false)}
        style={{ ...btnBase, width:hovCall?"auto":52, padding:hovCall?"0 1.4rem":"0", background:A, boxShadow:`0 4px 20px rgba(49,86,117,0.45)` }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
        {hovCall && <span style={{ color:"white",fontSize:"0.72rem",fontFamily:"Raleway,sans-serif",fontWeight:700,letterSpacing:"0.1em" }}>Ligar</span>}
      </a>
      {/* WhatsApp */}
      <a href="https://wa.me/351262551328?text=Olá!%20Gostaria%20de%20fazer%20uma%20reserva%20no%20O%20Casalinho." target="_blank" rel="noreferrer"
        onMouseEnter={()=>setHovWa(true)} onMouseLeave={()=>setHovWa(false)}
        style={{ ...btnBase, width:hovWa?"auto":52, padding:hovWa?"0 1.4rem":"0", background:"#25d366", boxShadow:"0 4px 20px rgba(37,211,102,0.4)" }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
        {hovWa && <span style={{ color:"white",fontSize:"0.72rem",fontFamily:"Raleway,sans-serif",fontWeight:700,letterSpacing:"0.1em" }}>Reservar</span>}
      </a>
    </div>
  );
}

// ── APP ───────────────────────────────────────────────────────────────
export default function App() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400;1,600&family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Raleway:wght@300;400;500;600;700&display=swap');
        *{margin:0;padding:0;box-sizing:border-box;}
        html{scroll-behavior:smooth;}
        body{overflow-x:hidden;background:${AX};}
        @media(hover:none){body{cursor:auto;}}
        @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(6px)}}
        @keyframes floatEm{from{transform:translateY(0)}to{transform:translateY(-12px)}}
        @keyframes fadeIn{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:translateX(0)}}
        @keyframes revealR{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        @keyframes bubbleRise{0%{transform:translateY(0) scale(1);opacity:1}80%{opacity:0.6}100%{transform:translateY(-110vh) scale(0.7);opacity:0}}
        html,body{width:100%;max-width:100%;overflow-x:hidden;}
        section{width:100%;}
        .nd{display:flex!important;}.nb{display:none!important;}
        input:focus,select:focus,textarea:focus{border-color:${A}!important;outline:none;}
        a,button{cursor:pointer;}
        @media(hover:none){a,button{cursor:auto;}}
        @media(max-width:768px){
          .nd{display:none!important;}.nb{display:flex!important;}
          section{padding:5rem 1.2rem!important;}
          .rg{grid-template-columns:1fr!important;gap:3rem!important;}
          .rg3{grid-template-columns:1fr!important;}
          .eg{grid-template-columns:1fr!important;}
          .ftg{grid-template-columns:1fr!important;gap:2.5rem!important;}
          body{cursor:auto;}a,button{cursor:auto;}
        }
        @media(max-width:640px){
          div[style*="columns: 3"]{columns:1!important;}
        }
        /* Analytics placeholder — replace with real GA4 snippet */
        /* <script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script> */
      `}</style>
      <SEO/>
      <Nav/>
      <Hero/>
      <Sobre/>
      <Especialidades/>
      <Reviews/>
      <Galeria/>
      <ParallaxDivider/>
      <MenuSection/>
      <Reservas/>
      <Horarios/>
      <Contactos/>
      <Footer/>
      <FloatButtons/>
    </>
  );
}
