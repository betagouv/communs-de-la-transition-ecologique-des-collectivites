# Doctrine d'accès aux données — v0

> Statut : **v0, à relire** (Livio, rentrée). Objet : « qui voit quoi » sur l'API Collectivités.
> Le mécanisme est **installé avant la donnée** : pour `/territoires`, le registre des sources
> restreintes est **vide**, aucun accès n'y est filtré. Pour `/consultation/v1` (base consolidée),
> un registre distinct est **actif depuis octobre 2026** (voir « Base consolidée » ci-dessous).

## Pourquoi

L'ouverture DGCL rendra accessibles des dossiers **non financés**, dont la publication est à la
**discrétion des préfets**. Toute donnée n'est pas librement rediffusable : « qui voit quoi »
devient une question de premier ordre. On implémente le contrôle d'accès **maintenant**, à vide,
pour pouvoir affirmer — quand la donnée arrivera — que « le contrôle d'accès est déjà en production ».

## Mécanisme (résumé technique)

- Chaque **source** de projet peut être déclarée restreinte dans un registre applicatif
  (`RESTRICTED_SOURCES` : `source_origine` → **scope** requis). Vide aujourd'hui.
- Chaque **service** appelant peut détenir des **scopes** : colonne `public.services.data_scopes`
  (`text[]`, défaut `{}`).
- À chaque appel de l'endpoint territorial, on résout les scopes du service appelant : un projet
  dont la source est restreinte n'apparaît que si le service porte le scope requis. Le filtrage
  s'applique aux **projets-graines** et aux **membres de cluster** (une source restreinte ne fuit
  pas via un regroupement mixte). **Fail-closed** : sans scope connu, aucune source restreinte n'est
  visible.

## Qui est « service de l'État »

Un service connecté est un partenaire authentifié par **clé API** (en variable d'environnement),
identifié par un `serviceType` : `MEC`, `TeT`, `DashboardTE`, `Recoco`, `UrbanVitaliz`, `SosPonts`,
`FondVert`, `Turgot`, `SGPE`. L'attribution du statut « service de l'État » habilité à voir une source restreinte est
une **décision d'administration** (pas un acquis technique) : elle se matérialise par l'ajout du
scope correspondant au service (ci-dessous).

## Attribution d'un scope — procédure

Le scope est résolu **par NOM** : `services.name` doit être **égal au `serviceType`** du service
appelant. `public.services` est le **catalogue du widget** (services découvrables), **pas** la couche
d'authentification — d'où deux points d'attention :

1. **Écart constaté (prod, juillet 2026)** : la plupart des partenaires API n'ont **pas** de ligne
   dans `public.services`. Sur les 7 `serviceType`, seul **`UrbanVitaliz`** correspond exactement à
   un `name` du catalogue ; `SosPonts` ≈ « SOS Ponts » (libellé différent) ; `MEC`, `TeT`,
   `DashboardTE`, `Recoco`, `FondVert` sont **absents**. Tant qu'aucune source n'est restreinte,
   c'est sans effet. **Avant** d'exposer de la donnée restreinte, il faudra soit créer/renommer les
   lignes `services` correspondantes (éventuellement `is_listed=false` pour ne pas polluer le widget),
   soit déplacer les scopes vers la couche d'auth. À trancher avec Livio.
2. **Octroi** : pour habiliter un service `X` à une source de scope `s`, ajouter `s` à
   `data_scopes` de la ligne `services` dont `name = 'X'` (via migration ou script d'admin
   versionné — **jamais** de DDL/DML manuel en prod). Déclarer en parallèle la source dans
   `RESTRICTED_SOURCES` (`source_origine` → `s`).

## Journalisation

Chaque appel authentifié est déjà tracé dans `public.api_requests` (`serviceName` = `serviceType`
appelant, `endpoint`, `statusCode`, horodatage). L'accès à une source restreinte est donc **auditable**
a posteriori par service et par endpoint, sans dispositif supplémentaire. (Aucune donnée personnelle
de porteur n'est journalisée à ce niveau.)

## Engagement de non-republication

L'octroi d'un scope vaut **accès en lecture pour l'usage métier du service**, pas droit de
**rediffusion**. Un service habilité s'engage à ne pas republier ni exposer à des tiers les données
d'une source restreinte au-delà de son périmètre d'usage convenu. Cet engagement conditionne
l'octroi et figure dans la convention d'accès du service.

## Base consolidée (`/consultation/v1`)

Même mécanisme, autre table et **registre distinct** : `CONSOLIDATED_RESTRICTED_SOURCES`
(`api/src/security/restricted-sources.ts`), indexé sur `data_projets_consolides.projets_sources.source`.
Distinct de `RESTRICTED_SOURCES` pour ne pas masquer à `/territoires` (TeT) ses propres fiches.

Deux verrous indépendants, tous deux **fail-closed** (sans ligne `services`, aucun scope) :

1. **Niveau d'ouverture.** Le filtre est une **liste blanche** (`visibleOuvertures`), jamais une
   exclusion. Par défaut, un appelant ne reçoit que les lignes `ouvert` et `public_sans_licence`. Les
   lignes `interne` (CRTE, Fonds Vert et DGCL internes…) sont réservées aux services de l'État porteurs
   du scope **`interne_etat`** (`CONSOLIDATED_INTERNAL_SCOPE`). Le niveau **`bloque`** désigne des lignes
   conservées dans la base mais **servies à personne** (par exemple une donnée dont le droit de
   redistribution n'est pas établi) : ni les services porteurs de `interne_etat`, ni aucun export
   (`interne_etat` comme `opendata`). Toute valeur hors de la liste (valeur inconnue ou future) est
   elle aussi invisible : un nouveau niveau n'est servi qu'après ajout explicite à la liste. Le champ
   `ouverture` reste exposé dans chaque projet servi comme indication de republication.
2. **Accord du propriétaire de la source** (relation source × destinataire) : registre ci-dessous.

- **Règle anti-fuite** : une ligne est exclue dès que son `ouverture` n'est pas dans la liste blanche de l'appelant
  (`interne` sans `interne_etat` ; `bloque` et valeurs inconnues pour tous), ou qu'**une** de ses traces vient d'une source restreinte pour lui (une ligne fusionnée
  porte des champs de chacune de ses traces). Le filtre s'applique avant le regroupement des doublons et
  la pagination, et à tous les agrégats (`/synthese`, `/collectivites`) : une ligne exclue ne prête à son
  groupe ni comptage, ni provenance, ni financement.
- **Habilitations** : portent `interne_etat`, chacun sur une ligne `services` non listée dans le widget,
  `Turgot` (13/10/2026, migration `0057_turgot_interne_etat`) et `SGPE` (29/10/2026, migration
  `0060_sgpe_interne_etat`, tableau de bord comparable à celui de Turgot). Aucun autre service ne le porte.
- **Registre V0 (13/10/2026)** :

  | Source                                          | Scope requis              | Statut                  |
  | ----------------------------------------------- | ------------------------- | ----------------------- |
  | `fiches-projets`                                | `tet`                     | TeT : refusé            |
  | `communs-pvd`, `communs-acv`, `villages-avenir` | `anct_contractualisation` | ANCT : à négocier, gelé |
  | `communs-vivier-cop`                            | `cop`                     | COP : gelé              |

  Toute autre source est servie, dans la limite du niveau d'ouverture de l'appelant (CRTE et Fonds Vert
  internes compris pour un porteur d'`interne_etat`). Un accord obtenu se
  traduit par le retrait de la source du registre (tous les appelants) ou par l'octroi du scope à un
  service (procédure ci-dessus).

### Export complet (`/consultation/v1/export`)

Chaque nuit à **03:00 UTC** (04:00 à Paris en hiver, 05:00 en été), le Scheduler Scalingo
(`cron.json`, conteneur one-off séparé du web) écrit deux fichiers JSON Lines gzippés dans le bucket
Cellar `communs`, sous `exports/` uniquement (le bucket porte aussi les logos des services) :

| Fichier                          | Profil         | Contenu                                                                                   |
| -------------------------------- | -------------- | ----------------------------------------------------------------------------------------- |
| `projets-interne_etat.ndjson.gz` | `interne_etat` | ce que lit par l'API un porteur du seul scope `interne_etat` (lignes `interne` comprises) |
| `projets-opendata.ndjson.gz`     | `opendata`     | lignes `ouvert` seules : celles qui peuvent être republiées                               |

- Les deux excluent toutes les sources du registre : le fichier servi à un appelant est toujours un
  sous-ensemble de ce que l'API lui sert. `interne_etat` va aux porteurs de ce scope, `opendata` à tous
  les autres.
- `GET /consultation/v1/export` redirige vers un lien signé valable 15 minutes ;
  `GET /consultation/v1/export/description` donne date de génération, nombre de projets, taille et
  SHA-256 (lus dans `exports/manifest.json`).
- **Pour l'ETL** : la base consolidée doit être reconstruite avant 03:00 UTC pour être dans l'export
  du jour.
- **Garde-fou** : chaque fichier est écrit en objet temporaire, et ne remplace le fichier publié que si
  aucun profil n'est vide ni n'a perdu plus de la moitié de ses projets ; sinon l'export précédent est
  conservé et Mattermost prévenu. Après vérification, `--force` publie un export légitimement réduit.
- **Coût** : noms fixes, chaque génération écrase la précédente ; les envois multipart interrompus
  sont annulés au début de chaque run. Pas d'historique dans le bucket.
- Variables : `CELLAR_ADDON_HOST`, `CELLAR_ADDON_KEY_ID`, `CELLAR_ADDON_KEY_SECRET`,
  `CELLAR_EXPORT_BUCKET` (prod uniquement : sur staging l'export écraserait celui de la prod),
  `CONSULTATION_EXPORT_ENABLED=true` pour le run planifié, `CONSULTATION_EXPORT_MATTERMOST_WEBHOOK`
  (à défaut, celui de l'import TC).

## Read-model au schéma commun v1 (`/consultation/v2`)

La V2 sert le **read-model** que l'ETL publie chaque nuit dans le schéma Postgres `read_model`
(bascule atomique, `read_model._publication`), au schéma commun v1 : chaque projet est servi avec
ses ressources liées imbriquées (`financements`, `provenances`, `labels`, `localisations`,
`participations`, `plans`, `fiches`). La v1 est inchangée. Mêmes clés d'API,
même garde, mêmes profils, mêmes verrous que ci-dessus, appliqués à chaque ligne de chaque ressource :

1. **Ligne** : `ouverture` de la ligne dans la liste blanche (`visibleOuvertures`). Un projet visible
   dont une aide, un label ou une trace est `interne` ne montre pas cette ligne sans le
   scope `interne_etat`. `bloque`, null et toute valeur inconnue : servis à personne, exports compris.
   Un objet (projet ou aide) tracé dans une source du registre `CONSOLIDATED_RESTRICTED_SOURCES`
   qui n'est pas ouverte à l'appelant est exclu.
2. **Champ** : une liste blanche, `PROFIL_DIFFUSION` (`consultation-v2-projection.ts`), donne pour
   chaque table du read-model les colonnes servies et, pour chacune, qui peut la lire : tous les
   appelants qui voient la ligne, ou les services de l'État seulement (`interne_etat`). Réservés à
   l'État (décision du 11/12) : le module Instruction de la spécification v1 B (assiette éligible,
   taux, rang de priorité, motif de clôture et sa confiance) et les champs du modèle interne que
   l'ETL garde (payeur, état de l'engagement, références de décision et autres, maître d'ouvrage
   délégué, base du budget). Ils sont servis en bloc, dans une propriété `instruction` du projet et
   de l'aide, absente (jamais `null`) pour les autres appelants. Une colonne que la liste ne nomme pas (`_source`, colonne ajoutée
   par l'ETL) ne sort jamais.
   Alignement sur la spécification v1 (décision du 11/12) : une provenance ne sert que sa clé
   (`provenance`, `idSource`) et son `apport` ; `origines` ne nomme que les champs servis à l'appelant
   (la clé d'un champ réservé à l'État n'apparaît pas pour un autre, celle d'un champ que la V2 ne sert
   pas n'apparaît jamais) ; les blocs liés s'appellent `labels`, `plans` et `fiches`.
   Le financement sert `dispositifCode` (code que la source donne à son dispositif : ligne de programme
   d'une agence de l'eau, code d'intervention de la PAC, code CCI d'un programme Kohesio, code ADEME ;
   décision du 15/12), diffusé comme `dispositif` (`tous`).
3. **Personnes physiques** (§7.3 ; catégorie juridique de niveau 1 ou 2, ou personne repérée par
   l'ETL dans la source ; décision du 10/12) : **anonymisées par l'ETL, pas par l'API**. Le read-model
   les publie en ligne anonyme (libellé « Aide à une personne physique », ni description, ni SIRET,
   SIREN, adresse, point, commune ni zonage : le département seulement), et son contrat refuse la
   publication sinon (`docs/rules.md` de l'ETL, R4 et R5). La V2 sert le read-model tel quel.
4. **Liens** : `plans` et `fiches` ne contiennent que les liens dont le plan
   ou la fiche visé est lui-même servable à l'appelant (ouverture visible, aucune provenance
   restreinte).

Les filtres ne révèlent jamais une ligne que l'appelant ne voit pas (`financeur`, `annee`,
`provenance` ne comptent que les lignes visibles). Le nombre de lignes par table
(`GET /consultation/v2/publication`, `comptes`) n'est servi qu'aux porteurs de `interne_etat`.

### Export (`/consultation/v2/export`)

Chaque nuit à **04:00 UTC** (une heure après l'export v1, qui annule en début de run les envois
multipart incomplets de tout `exports/`, `v2/` compris), le Scheduler
écrit deux fichiers JSON Lines gzippés sous `exports/v2/` : `projets-interne_etat.ndjson.gz` et
`projets-opendata.ndjson.gz` (lignes `ouvert` seules), un projet et ses ressources par ligne, avec
`v2/manifest.json` (date de génération, publication source, taille, SHA-256). Mêmes garde-fous que
la v1 (objet temporaire, refus d'un profil vide ou réduit de plus de moitié, `--force`), plus un :
l'export est refusé si le read-model est republié pendant la lecture, les deux fichiers venant
toujours de la même publication.

- `GET /consultation/v2/export` redirige vers un lien signé de 15 minutes ;
  `GET /consultation/v2/export/description` donne date, publication source, taille et SHA-256.
- **Pour l'ETL** : le read-model doit être publié avant 04:00 UTC pour être dans l'export du jour.
- Variable : `CONSULTATION_V2_EXPORT_ENABLED=true` pour le run planifié (les variables Cellar sont
  celles de la v1) ; à activer en production seulement.
- **Ne pas chevaucher** : le run v1 annule les envois multipart incomplets de tout `exports/`, y compris
  `exports/v2/`. Les deux exports ne doivent donc pas tourner en même temps : l'écart d'une heure doit
  rester supérieur à la durée du run v1. Le run v2 n'annule rien lui-même : sans l'export v1
  (`CONSULTATION_EXPORT_ENABLED`), un envoi v2 interrompu resterait facturé.
- L'ETL écrit le read-model dans la base de l'API (schéma `read_model`) : la v2 le lit avec la
  connexion de l'API. Pas d'interrupteur : la v2 répond dès qu'un read-model est publié, et 503 là où
  il est absent (base neuve, environnement sans ETL), sans effet sur le reste de l'API.

## Retrait

Le retrait est **immédiat et réversible** : retirer le scope de `data_scopes` de la ligne `services`
concernée suffit à masquer de nouveau la source à ce service dès l'appel suivant (le filtre est
recalculé à chaque requête, aucun cache persistant). Retirer une source de `RESTRICTED_SOURCES` la
rend au contraire visible de tous : à ne faire que sur décision explicite.
