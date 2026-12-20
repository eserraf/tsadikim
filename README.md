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

### En route

- **Autour de moi** : avec la permission de localisation, les 25 lieux les plus proches, la distance affichée sur les fiches et sur la carte, et un bandeau « Tu es sur place » qui propose de cocher la visite en arrivant au tombeau.
- **Mon voyage** : on ajoute des lieux (ou un parcours entier d'un geste), l'app calcule le meilleur ordre, la distance et la durée estimées, puis guide étape par étape dans Google Maps (quatre étapes au plus par trajet) ou Waze (une étape à la fois).
- **Écouter l'histoire** : la fiche lue à voix haute par les voix du téléphone, comme un audio-guide.
- **Plan détaillé** : rues et chemins autour du tombeau, avec les lieux, sa position et le tracé du voyage. Demande une connexion.

### Spirituel

- **Coin prière** : les Psaumes qu'on récite au tombeau (33, 16, 17, 72, 91, 104, 130), puis le Psaume 119 lettre par lettre selon le nom du tsadik et le mot נשמה, et une bougie à allumer.
- **Rappels de hilloulot** : un fichier calendrier avec une alerte la veille à 18 h, pour ses tsadikim, les plus connus ou un parcours. On peut aussi s'abonner à `hilloulot.ics`, qui se met à jour seul dans l'agenda.
- **Passeport du pèlerin** : une image au format story, avec un tampon par lieu visité, à partager.
- **Sauvegarde et transfert** : un code ou un fichier pour garder sa progression et la passer sur un autre téléphone.

La progression est enregistrée dans le navigateur (localStorage). L'app fonctionne hors ligne après une première visite, sauf le plan détaillé, les photos et la musique.

## Mettre en ligne sur GitHub Pages

1. Pousser ce dossier à la racine d'un dépôt GitHub.
2. Settings, puis Pages : Source « Deploy from a branch », branche `main`, dossier `/ (root)`.
3. L'app est servie à l'adresse `https://<compte>.github.io/<dépôt>/`. Sur téléphone : « Installer l'app » (Android) ou Partager puis « Sur l'écran d'accueil » (iPhone).

Mises à jour : chaque push sur `main` met l'app à jour pour tout le monde, à la même adresse, sans réinstaller. Changez aussi le numéro de version `V` dans `sw.js` : les téléphones téléchargent alors toute la nouvelle version d'un coup et affichent « Nouvelle version de l'appli · Mettre à jour ». Sans ce changement, les fichiers se mettent quand même à jour, un par un, aux ouvertures suivantes.

Pour tester en local : `python3 -m http.server` dans ce dossier, puis ouvrir http://localhost:8000.

## Données et licences

- `tsadikim.json` : 129 fiches rédigées et vérifiées à partir des sources citées dans chaque fiche, plus environ 970 lieux issus de [Wikidata](https://www.wikidata.org) (CC0), et 220 lieux du Maghreb (191 au Maroc) établis d'après I. Ben-Ami, *Tsaddiqei Maroko* (Moreshet), meda123, moroccanjews.org, Karvenu et webdo.tn. Pour les lieux de village, la position est celle du village et la fiche le signale. Les résumés biographiques de ces lieux viennent de Wikipédia et sont sous licence [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr) ; chaque fiche renvoie vers l'article source.
- Positions : 40 lieux ont la position exacte du tombeau, d'après [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL) pour une partie d'entre eux ; les autres pointent sur le cimetière ou la ville, et la fiche l'indique. Quand Wikidata cite une seconde sépulture loin de la première (restes transférés, sources qui divergent), la fiche le signale.
- Photos : le champ `ph` de `tsadikim.json` renvoie vers des images de [Wikimedia Commons](https://commons.wikimedia.org) sous licence libre (CC BY-SA, CC BY, CC0 ou domaine public). Chaque fiche affiche l'auteur, la licence et le lien vers la page de l'image. Elles sont chargées depuis Wikimedia et demandent une connexion ; sans connexion, la photo est masquée.
- Chansons : le champ `m` de `tsadikim.json` liste les morceaux (identifiant Spotify, titre, artiste). Ils sont joués par le lecteur officiel de Spotify et appartiennent à leurs artistes.
- `world.json` : frontières issues de [Natural Earth](https://www.naturalearthdata.com) via world-atlas (domaine public).
- Bibliothèques : [D3](https://d3js.org) et [topojson-client](https://github.com/topojson/topojson-client) (licence ISC), copiées dans `lib/` pour le mode hors ligne ; [MapLibre GL JS](https://maplibre.org) 5.24.1 (licence BSD-3-Clause, voir `lib/maplibre/LICENSE.txt`) pour le plan détaillé.
- Plan détaillé : tuiles [OpenFreeMap](https://openfreemap.org), données © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL). L'attribution est affichée sur le plan.
- `prayer.json` : texte hébreu des Psaumes d'après le Codex de Leningrad (Westminster Leningrad Codex, domaine public), édition [Open Scriptures Hebrew Bible](https://github.com/openscriptures/morphhb). Le qeré remplace le ketiv, sans les signes de cantillation.
- `hilloulot.ics` : calendrier d'abonnement des grandes hilloulot sur deux ans, produit par `tools/ics.js`. À relancer une fois par an (`node tools/ics.js`) pour le prolonger.
- La position, le voyage, les bougies, le nom saisi et la sauvegarde restent sur le téléphone : rien n'est envoyé à un serveur. Le plan détaillé charge ses tuiles depuis OpenFreeMap.

Les dates de hilloula suivent la tradition la plus répandue ; celles qui sont calculées d'après la date civile du décès sont signalées dans la fiche. Les emplacements marqués « indicatifs » sont approximatifs.
