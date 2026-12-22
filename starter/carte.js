// Tâche 1.6 : composition d'une carte publiable.
// Ce module ne fait ni la jointure (1.2), ni le choix de l'indicateur (1.4), ni la classification (1.5) :
// il reçoit leurs résultats et s'occupe uniquement de la mise en page.
//
// Utilisation dans partie1.js :
//   import { dessinerCarte } from "./carte.js";
//   dessinerCarte(geo, {
//     valeur: f => f.properties.donnees?.MA_COLONNE ?? null,  // null = donnée absente
//     couleur,                       // échelle de la tâche 1.5 (scaleQuantize, scaleQuantile ou scaleThreshold)
//     titre: "...", sousTitre: "...",
//     unite: "%", methode: "Ruptures naturelles (Jenks), 5 classes",
//     source: "...", auteur: "..."
//   });

export const fr = d3.formatLocale({decimal: ",", thousands: "\u202f", grouping: [3], currency: ["", "\u00a0€"]});

const L = 640, H = 600;

export function dessinerCarte(geo, o) {
  const fmt = o.format ?? fr.format(",.1f");
  const nom = o.nom ?? (f => f.properties.adm1_name);
  const estCarton = o.carton ?? (f => /Nouakchott/.test(nom(f)));
  const absente = v => v === null || v === undefined || Number.isNaN(v);

  // Textes : titre-message, sous-titre (indicateur, population, unité, année), source et auteur.
  d3.select("h1").text(o.titre);
  d3.select("#sous-titre").text(o.sousTitre);
  d3.select("#source").html(`Source : ${o.source}. Réalisation : ${o.auteur}. ` +
    "Projection Equal Earth (aires égales). Fond : limites COD-AB (ANSADE / OCHA).");

  const conteneur = d3.select("#carte");
  conteneur.selectAll("*").remove();
  const svg = conteneur.append("svg")
    .attr("viewBox", [0, 0, L, H])
    .attr("role", "img")
    .attr("aria-label", o.titre);

  // Motif hachuré pour les données absentes (une absence n'est pas une petite valeur).
  svg.append("defs").append("pattern")
    .attr("id", "hachures").attr("patternUnits", "userSpaceOnUse")
    .attr("width", 6).attr("height", 6).attr("patternTransform", "rotate(45)")
    .call(p => p.append("rect").attr("width", 6).attr("height", 6).attr("fill", "#fff"))
    .call(p => p.append("line").attr("y2", 6).attr("stroke", "#888").attr("stroke-width", 1.5));

  const remplir = f => absente(o.valeur(f)) ? "url(#hachures)" : o.couleur(o.valeur(f));

  // Carte principale : projection à aires égales, cadrée sur le pays.
  const projection = d3.geoEqualEarth().fitExtent([[10, 10], [L - 10, H - 10]], geo);
  const chemin = d3.geoPath(projection);

  const g = svg.append("g");
  g.selectAll("path")
    .data(geo.features, nom)
    .join("path")
    .attr("d", chemin)
    .attr("fill", remplir)
    .attr("stroke", "#fff").attr("stroke-width", 0.8)
    .append("title")
    .text(f => `${nom(f)} : ${absente(o.valeur(f)) ? "donnée absente" : fmt(o.valeur(f)) + " " + o.unite}`);

  // Noms des grandes wilayas, directement sur la carte (hors Nouakchott, traité dans le carton).
  g.selectAll("text.nom")
    .data(geo.features.filter(f => !estCarton(f)))
    .join("text").attr("class", "nom")
    .attr("transform", f => `translate(${chemin.centroid(f)})`)
    .attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#1d2433")
    .attr("stroke", "#fff").attr("stroke-width", 2.5).attr("paint-order", "stroke")
    .text(nom);

  // Carton : les wilayas de Nouakchott, trop petites pour être lues sur la carte principale.
  const zoom = {type: "FeatureCollection", features: geo.features.filter(estCarton)};
  if (zoom.features.length) {
    const [cx, cy, cl, ch] = [15, 20, 185, 175];           // coin nord-ouest, vide de toute wilaya
    const projCarton = d3.geoEqualEarth().fitExtent([[cx + 10, cy + 22], [cx + cl - 10, cy + ch - 10]], zoom);
    const cheminCarton = d3.geoPath(projCarton);

    // Repère de la zone agrandie sur la carte principale.
    const [[x0, y0], [x1, y1]] = chemin.bounds(zoom);
    svg.append("rect").attr("x", x0 - 3).attr("y", y0 - 3).attr("width", x1 - x0 + 6).attr("height", y1 - y0 + 6)
      .attr("fill", "none").attr("stroke", "#1d2433").attr("stroke-width", 1);
    svg.append("line").attr("x1", x0 - 3).attr("y1", y0 - 3).attr("x2", cx + cl / 2).attr("y2", cy + ch)
      .attr("stroke", "#1d2433").attr("stroke-width", 0.7).attr("stroke-dasharray", "3 2");

    const c = svg.append("g").attr("class", "carton");
    c.append("rect").attr("x", cx).attr("y", cy).attr("width", cl).attr("height", ch)
      .attr("fill", "#f7f7f7").attr("stroke", "#1d2433");
    c.append("text").attr("x", cx + 8).attr("y", cy + 15).attr("font-size", 11).attr("font-weight", 600)
      .text("Nouakchott (agrandi)");
    c.selectAll("path").data(zoom.features, nom).join("path")
      .attr("d", cheminCarton).attr("fill", remplir).attr("stroke", "#fff").attr("stroke-width", 1)
      .append("title").text(f => `${nom(f)} : ${absente(o.valeur(f)) ? "donnée absente" : fmt(o.valeur(f)) + " " + o.unite}`);
    c.selectAll("text.nom").data(zoom.features).join("text").attr("class", "nom")
      .attr("transform", f => `translate(${cheminCarton.centroid(f)})`)
      .attr("text-anchor", "middle").attr("font-size", 9)
      .attr("stroke", "#fff").attr("stroke-width", 2.5).attr("paint-order", "stroke")
      .text(f => nom(f).replace("Nouakchott ", "Nkt "));
  }

  dessinerLegende(geo, o, fmt, absente);
}

// Légende : bornes de chaque classe, unité, méthode, et une entrée « donnée absente » si besoin.
function dessinerLegende(geo, o, fmt, absente) {
  const valeurs = geo.features.map(o.valeur).filter(v => !absente(v));
  const [mini, maxi] = d3.extent(valeurs);
  const classes = o.couleur.range().map(c => {
    let [a, b] = o.couleur.invertExtent(c);
    a = a ?? mini; b = b ?? maxi;                       // scaleThreshold : classes extrêmes ouvertes
    const n = valeurs.filter(v => o.couleur(v) === c).length;
    return {c, a, b, n};
  });
  const manquantes = geo.features.filter(f => absente(o.valeur(f))).length;

  const lg = d3.select("#legende");
  lg.selectAll("*").remove();
  lg.append("p").style("margin", "8px 0 4px").style("font-weight", 600)
    .text(`${o.legende ?? "Valeur"} (${o.unite}) · ${o.methode}`);
  const ul = lg.append("ul").style("list-style", "none").style("padding", 0).style("margin", 0)
    .style("display", "flex").style("flex-wrap", "wrap").style("gap", "4px 16px").style("font-size", "14px");
  const item = (fond, texte) => {
    const li = ul.append("li").style("display", "flex").style("align-items", "center").style("gap", "6px");
    li.append("svg").attr("width", 18).attr("height", 14).style("width", "18px")
      .call(s => s.append("rect").attr("width", 18).attr("height", 14).attr("fill", fond).attr("stroke", "#999"));
    li.append("span").text(texte);
  };
  classes.forEach((k, i) => item(k.c,
    `${i === 0 ? "" : "≥ "}${fmt(k.a)} à ${i === classes.length - 1 ? "" : "< "}${fmt(k.b)} (${k.n} wilaya${k.n > 1 ? "s" : ""})`));
  if (manquantes) {
    item("#fff", "");
    const dernier = ul.select("li:last-child");
    dernier.select("svg").call(s => {
      s.append("defs").append("pattern").attr("id", "hachures-leg").attr("patternUnits", "userSpaceOnUse")
        .attr("width", 6).attr("height", 6).attr("patternTransform", "rotate(45)")
        .append("line").attr("y2", 6).attr("stroke", "#888").attr("stroke-width", 1.5);
      s.select("rect").attr("fill", "url(#hachures-leg)");
    });
    dernier.select("span").text(`Donnée absente (${manquantes})`);
  }
}
