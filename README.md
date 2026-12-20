# Tsadikim : carte des tombeaux et des hilloulot

Application web installable (PWA) pour découvrir les tombeaux de tsadikim et les lieux saints juifs dans le monde : plus de mille lieux, d'Israël au Maroc, à l'Europe de l'Est et à New York.

## Ce que fait l'app

- **Accueil** : date hébraïque du jour, prochaine hilloula, découverte du jour, progression, régions et parcours.
- **Carte** : carte zoomable avec regroupement des lieux, filtres (à visiter, visités, souhaits) et raccourcis par région.
- **Explorer** : recherche en français ou en hébreu, liste par région.
- **Hilloulot** : calendrier des hilloulot des douze prochains mois, avec ajout à Google Agenda.
- **Parcours** : niveaux, badges et huit parcours thématiques.
- **Fiches** : vie, œuvres, citation, informations sur place, sources, itinéraire Google Maps ou Waze, carnet de visite personnel.

La progression est enregistrée dans le navigateur (localStorage). L'app fonctionne hors ligne après une première visite.

## Mettre en ligne sur GitHub Pages

1. Pousser ce dossier à la racine d'un dépôt GitHub.
2. Settings, puis Pages : Source « Deploy from a branch », branche `main`, dossier `/ (root)`.
3. L'app est servie à l'adresse `https://<compte>.github.io/<dépôt>/`. Sur téléphone : « Installer l'app » (Android) ou Partager puis « Sur l'écran d'accueil » (iPhone).

Pour tester en local : `python3 -m http.server` dans ce dossier, puis ouvrir http://localhost:8000.

## Données et licences

- `tsadikim.json` : 74 fiches rédigées et vérifiées à partir des sources citées dans chaque fiche, plus environ 970 lieux issus de [Wikidata](https://www.wikidata.org) (CC0). Les résumés biographiques de ces lieux viennent de Wikipédia et sont sous licence [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr) ; chaque fiche renvoie vers l'article source.
- `world.json` : frontières issues de [Natural Earth](https://www.naturalearthdata.com) via world-atlas (domaine public).
- Bibliothèques : [D3](https://d3js.org) et [topojson-client](https://github.com/topojson/topojson-client) (licence ISC), copiées dans `lib/` pour le mode hors ligne.

Les dates de hilloula suivent la tradition la plus répandue ; celles qui sont calculées d'après la date civile du décès sont signalées dans la fiche. Les emplacements marqués « indicatifs » sont approximatifs.
