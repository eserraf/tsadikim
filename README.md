# Tsadikim : carte des tombeaux et des hilloulot

Application web installable (PWA) pour découvrir les tombeaux de tsadikim et les lieux saints juifs dans le monde : plus de 1 200 lieux, d'Israël au Maghreb, à l'Europe de l'Est et à New York.

## Ce que fait l'app

- **Accueil** : date hébraïque du jour, prochaine hilloula, découverte du jour, progression, régions et parcours.
- **Carte** : carte zoomable avec regroupement des lieux, filtres (à visiter, visités, souhaits) et raccourcis par région.
- **Explorer** : recherche en français ou en hébreu, liste par région.
- **Hilloulot** : calendrier des hilloulot des douze prochains mois, avec ajout à Google Agenda.
- **Parcours** : niveaux, badges et quinze parcours, thématiques ou par ville (Fès, Meknès, Marrakech, Tafilalet, Souss…).
- **Fiches** : vie, œuvres, citation, informations sur place, sources, photo du tombeau ou portrait pour 247 lieux, itinéraire Google Maps, Waze ou Plans avec la précision de la position (lieu exact, cimetière ou ville), carnet de visite personnel.
- **Musique** : onze tsadikim ont leurs chansons (Itsik Chriqui et Benjamin Bouzaglo en priorité, puis d'autres chanteurs). Le lecteur Spotify en haut de la fiche lance la chanson à l'ouverture sur ordinateur ; sur téléphone, il faut toucher ▶. Sans compte Spotify connecté, le lecteur joue un extrait de 30 secondes. Le filtre « En musique » les regroupe sur la carte et dans Explorer.

La progression est enregistrée dans le navigateur (localStorage). L'app fonctionne hors ligne après une première visite.

## Mettre en ligne sur GitHub Pages

1. Pousser ce dossier à la racine d'un dépôt GitHub.
2. Settings, puis Pages : Source « Deploy from a branch », branche `main`, dossier `/ (root)`.
3. L'app est servie à l'adresse `https://<compte>.github.io/<dépôt>/`. Sur téléphone : « Installer l'app » (Android) ou Partager puis « Sur l'écran d'accueil » (iPhone).

Pour tester en local : `python3 -m http.server` dans ce dossier, puis ouvrir http://localhost:8000.

## Données et licences

- `tsadikim.json` : 129 fiches rédigées et vérifiées à partir des sources citées dans chaque fiche, plus environ 970 lieux issus de [Wikidata](https://www.wikidata.org) (CC0), et 220 lieux du Maghreb (191 au Maroc) établis d'après I. Ben-Ami, *Tsaddiqei Maroko* (Moreshet), meda123, moroccanjews.org, Karvenu et webdo.tn. Pour les lieux de village, la position est celle du village et la fiche le signale. Les résumés biographiques de ces lieux viennent de Wikipédia et sont sous licence [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr) ; chaque fiche renvoie vers l'article source.
- Positions : 40 lieux ont la position exacte du tombeau, d'après [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL) pour une partie d'entre eux ; les autres pointent sur le cimetière ou la ville, et la fiche l'indique. Quand Wikidata cite une seconde sépulture loin de la première (restes transférés, sources qui divergent), la fiche le signale.
- Photos : le champ `ph` de `tsadikim.json` renvoie vers des images de [Wikimedia Commons](https://commons.wikimedia.org) sous licence libre (CC BY-SA, CC BY, CC0 ou domaine public). Chaque fiche affiche l'auteur, la licence et le lien vers la page de l'image. Elles sont chargées depuis Wikimedia et demandent une connexion ; sans connexion, la photo est masquée.
- Chansons : le champ `m` de `tsadikim.json` liste les morceaux (identifiant Spotify, titre, artiste). Ils sont joués par le lecteur officiel de Spotify et appartiennent à leurs artistes.
- `world.json` : frontières issues de [Natural Earth](https://www.naturalearthdata.com) via world-atlas (domaine public).
- Bibliothèques : [D3](https://d3js.org) et [topojson-client](https://github.com/topojson/topojson-client) (licence ISC), copiées dans `lib/` pour le mode hors ligne.

Les dates de hilloula suivent la tradition la plus répandue ; celles qui sont calculées d'après la date civile du décès sont signalées dans la fiche. Les emplacements marqués « indicatifs » sont approximatifs.
