# Où sont les opportunités ?

**Emploi, éducation et inégalités géographiques en Mauritanie : cartographie et data storytelling avec D3.js**

Hafsa Bilal · Matricule 22067 · M2 Data Engineering & Machine Learning, cours *Data storytelling* (2026-2027)

L'énoncé complet est dans [`TP_SIG_D3.pdf`](TP_SIG_D3.pdf). Le rapport est dans [`rapport.md`](rapport.md), et les captures dans [`captures/`](captures/).

## Lancer le projet

Les pages lisent les fichiers de `data/`. Ouvertes par un double-clic (adresse `file://`), elles ne fonctionnent pas : il faut un serveur local lancé **à la racine du dépôt**.

```bash
python -m http.server 8000
```

Sous Windows : `py -m http.server 8000`. Avec VS Code, on peut aussi utiliser *Live Server* (bouton *Go Live*, port 5500 en général).

| Page | Adresse locale | Contenu |
|---|---|---|
| Accueil | http://localhost:8000/ | Liens vers les pages |
| Partie 1 : la carte | http://localhost:8000/starter/partie1.html | Jointures, indicateur, classification, carte publiable |
| Partie 2 : le récit | http://localhost:8000/starter/partie2.html | Carte et classement liés, survol, sélection, contre-exemple |
| Démonstration de mise en page | http://localhost:8000/exemple/partie1.html | Carte sur un instantané fixe, deux classifications |
| Démonstration de récit | http://localhost:8000/exemple/partie2.html | Parcours en trois étapes |

Gardez la console ouverte (F12) : les contrôles de jointure s'y affichent.

## Vérifier les jointures

```bash
python tools/audit_join.py
```

```bash
python tools/audit_join.py --table-de-correspondance starter/table_correspondance.csv
```

Résultat attendu après correspondance : 15 wilayas jointes, aucune sans donnée, aucune clé en double.

## Structure du dépôt

```
├── TP_SIG_D3.pdf              énoncé
├── rapport.md                 rapport (source du PDF rendu)
├── captures/                  carte.png, carte_methode2.png, recit_ordinateur.png, recit_telephone.png
├── starter/
│   ├── partie1.html, partie1.js   partie 1 : la carte des opportunités
│   ├── partie2.html, partie2.js   partie 2 : le récit interactif
│   ├── carte.js                   mise en page de la carte (tâche 1.6)
│   └── table_correspondance.csv   correspondance des noms de wilayas (tâche 1.2)
├── exemple/                   démonstration de mise en page sur un instantané fixe
├── data/                      données du TP (voir data/DATA_DICTIONARY.md)
├── lib/                       D3.js 7.9.0, jenks.js, geo_utils.js
├── tools/audit_join.py        audit des jointures
├── scripts/aggregate_bac.py   agrégation des résultats du bac
└── resources/useful_links.md  liens de référence
```

## Données

Détails, URL, licences et définitions : [`data/DATA_DICTIONARY.md`](data/DATA_DICTIONARY.md).

- **Recensement 2023** : ANSADE, RGPH 2023, indicateurs par wilaya.
- **Limites administratives** : COD-AB Mauritanie v03, ANSADE / OCHA, via HDX (CC BY-IGO).
- **EDS 2019-2021** : Enquête démographique et de santé, indicateurs régionaux (DHS Program).
- **Bac 2025-2026** : dépôt public `binorassocies/rimdata` (GPL-3.0), agrégé par wilaya.
- **Établissements d'enseignement** : © contributeurs OpenStreetMap (ODbL), export HOT via HDX.
- **Population 2022 (bonus D)** : projection HDX COD-PS (CC BY-IGO).
- **Chiffres nationaux de comparaison** (`data/raw/`) : ANSADE, ILOSTAT, Banque mondiale.
