// Partie 1 : Ma carte des opportunités.
// Le chargement des données est fourni. Tout le reste est à écrire, en suivant l'énoncé (tâches 1.1 à 1.7).
// Ouvrez cette page avec un serveur local (Live Server, ou `python -m http.server 8000` à la racine du TP),
// puis http://localhost:8000/starter/partie1.html. Gardez la console ouverte (F12).

let lignes, geoBrut, points;
try {
  [lignes, geoBrut, points] = await Promise.all([
    d3.csv("../data/dataset.csv", d3.autoType),
    d3.json("../data/geographic_data.geojson"),
    d3.json("../data/etablissements_enseignement_osm.geojson")
  ]);
} catch (err) {
  const boite = document.getElementById("erreur");
  boite.style.display = "block";
  document.getElementById("etat").style.display = "none";
  boite.textContent = "Données introuvables : ouvrez la page avec un serveur local, depuis la racine du TP. Détail : " + err.message;
  throw err;
}
console.log("Le kit fonctionne :", lignes.length, "lignes,", geoBrut.features.length, "polygones,", points.features.length, "points.");
document.getElementById("etat").textContent =
  `Le kit fonctionne : ${lignes.length} lignes, ${geoBrut.features.length} polygones, ${points.features.length} points chargés. ` +
  "La carte est à construire (tâches 1.2 à 1.6) ; gardez la console ouverte (F12). Supprimez ce message quand votre carte est prête.";

// Tâche 1.2 : Jointure attributaire : tableau `lignes`, puis polygones `geoBrut.features`.
//   Écrivez d'abord le diagnostic (quelles clés ne trouvent pas de partenaire, dans les deux sens ?),
//   puis votre jointure, puis la vérification (combien de wilayas, combien sans donnée ?).

// Tâche 1.3 : Jointure spatiale : points, puis polygones (d3.geoContains).

// Tâche 1.4 : Votre indicateur : absolu, relatif, taux ou densité ? Justifiez en commentaire.

// Tâche 1.5 : Deux classifications au moins, puis votre choix.

// Tâche 1.6 : La carte : projection, chemins, couleurs, légende, titre, source, auteur.
//   Rappel : les anneaux du GeoJSON suivent la RFC 7946 ; voyez lib/geo_utils.js avant de dessiner.
