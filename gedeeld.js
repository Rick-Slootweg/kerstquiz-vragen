// Gedeelde hulpjes voor het grote scherm en de telefoons.
(function () {
  // Geen groen en geen rood: die betekenen goed en fout.
  const TEAMKLEUREN = ["#22c7e8", "#ffa927", "#b48cff", "#ff5fc8", "#f2e15a", "#7aa7ff"];

  function getal(x) {
    return Math.round(x).toLocaleString("nl-NL");
  }

  // Verbinding: Supabase Realtime als die beschikbaar is, anders BroadcastChannel
  // (alleen tabbladen in dezelfde browser, handig om te testen).
  function verbind(kamer, opBericht) {
    const cfg = window.SPEL_CONFIG || {};
    const kanaalNaam = "vragen-" + kamer;
    if (cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase) {
      const client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
      const kanaal = client.channel(kanaalNaam, { config: { broadcast: { self: false } } });
      let klaar = false;
      const wachtrij = [];
      const v = { modus: "live", verbonden: false };
      kanaal.on("broadcast", { event: "m" }, ({ payload }) => opBericht(payload));
      kanaal.subscribe((status) => {
        klaar = status === "SUBSCRIBED";
        v.verbonden = klaar;
        if (klaar) while (wachtrij.length) kanaal.send({ type: "broadcast", event: "m", payload: wachtrij.shift() });
      });
      v.stuur = (m) => {
        if (klaar) kanaal.send({ type: "broadcast", event: "m", payload: m });
        else wachtrij.push(m);
      };
      return v;
    }
    const bc = new BroadcastChannel(kanaalNaam);
    bc.onmessage = (e) => opBericht(e.data);
    return { modus: "test", verbonden: true, stuur: (m) => bc.postMessage(m) };
  }

  function willekeurigeCode() {
    const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    let s = "";
    for (let i = 0; i < 4; i++) s += letters[Math.floor(Math.random() * letters.length)];
    return s;
  }

  function id() {
    return Math.random().toString(36).slice(2, 10);
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // De zandloper als SVG. zand(svg, rest): rest = deel van het zand dat nog boven zit (1 = vol, 0 = leeg).

  // Testen op deze computer (localhost): de online rondes uit de eigen mappen halen.
  const LOKAAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  function adres(url) {
    return LOKAAL ? String(url).replace(/^https:\/\/rick-slootweg\.github\.io\/kerstquiz-([a-z]+)\//, "/$1/") : url;
  }


  // Iconen (eigen tekening, één lijndikte).
  const ICOON = {
    goed: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    fout: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
    vraag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 9.2a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 1.8v.7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="18" r="1.5" fill="currentColor"/></svg>',
  };

  // Bevestigen in de eigen stijl in plaats van een browservenster op de beamer.
  // Enter = ja, Escape = nee. Geeft een Promise<boolean>.
  function bevestig(tekst, ja = "Ja", nee = "Annuleren") {
    return new Promise((klaar) => {
      const el = document.createElement("div");
      el.className = "bevestig";
      el.innerHTML = `<div class="bevestig-kaart" role="alertdialog" aria-modal="true"><p></p><div class="bevestig-knoppen"><button class="knop omlijnd" data-a="0">${esc(nee)} <kbd>Esc</kbd></button><button class="knop" data-a="1">${esc(ja)} <kbd>Enter</kbd></button></div></div>`;
      el.querySelector("p").textContent = tekst;
      document.body.appendChild(el);
      const sluit = (a) => { document.removeEventListener("keydown", toets, true); el.remove(); klaar(a); };
      const toets = (e) => {
        if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); sluit(true); }
        else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); sluit(false); }
        else e.stopPropagation();
      };
      // Staat de focus in een ingebed spel, haal hem terug naar deze pagina zodat Enter en Escape hier aankomen.
      if (document.activeElement && document.activeElement.tagName === "IFRAME") document.activeElement.blur();
      document.addEventListener("keydown", toets, true);
      el.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (b) sluit(b.dataset.a === "1"); });
      window.focus();
    });
  }

  window.Spel = { TEAMKLEUREN, getal, verbind, willekeurigeCode, id, esc, adres, LOKAAL, ICOON, bevestig };
})();
