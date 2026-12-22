// Partie 2 : Mon récit interactif en D3.
// Point de départ : votre jointure et votre carte de la partie 1 (recopiez ce dont vous avez besoin).
// Le chargement est fourni ; le reste suit l'énoncé (tâches 2.1 à 2.5).

let lignes, geoBrut;
try {
  [lignes, geoBrut] = await Promise.all([
    d3.csv("../data/dataset.csv", d3.autoType),
    d3.json("../data/geographic_data.geojson")
  ]);
} catch (err) {
  const boite = document.getElementById("erreur");
  boite.style.display = "block";
  document.getElementById("etat").style.display = "none";
  boite.textContent = "Données introuvables : ouvrez la page avec un serveur local, depuis la racine du TP. Détail : " + err.message;
  throw err;
}
console.log("Le kit fonctionne :", lignes.length, "lignes,", geoBrut.features.length, "polygones.");
document.getElementById("etat").textContent =
  `Le kit fonctionne : ${lignes.length} lignes, ${geoBrut.features.length} polygones chargés. ` +
  "Le récit est à construire (tâches 2.1 à 2.5) ; gardez la console ouverte (F12). Supprimez ce message quand votre page est prête.";

// Tâche 2.2 : Barres liées à la carte : .data(…, clé) puis .join(), échelles, axes.
// Tâche 2.3 : Événements : survol (infobulle) et clic (sélection), partagés par les deux vues.
// Tâche 2.4 (facultative) : Bascule taux / effectifs, avec transition. Petites populations : avertir.
// Tâche 2.5 : Contre-exemple : une vue qui peut contredire votre première conclusion.
