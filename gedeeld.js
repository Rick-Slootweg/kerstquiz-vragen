// Gedeelde hulpjes voor het grote scherm en de telefoons.
(function () {
  const TEAMKLEUREN = ["#ff4f93", "#22c7e8", "#3ddc84", "#ffa927", "#8b6cff", "#ff6b3d"];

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

  window.Spel = { TEAMKLEUREN, getal, verbind, willekeurigeCode, id, esc, adres, LOKAAL };
})();
