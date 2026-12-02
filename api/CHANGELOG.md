# Changelog

All notable changes to this project will be documented in this file. See [commit-and-tag-version](https://github.com/absolute-version/commit-and-tag-version) for commit guidelines.

## [0.2.28](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.27...v0.2.28) (2026-12-02)


### Bug Fixes

* **ci:** noms des apps Scalingo renommées le 27/11 (apc-prod, apc-staging) ([d7bd50d](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/d7bd50dd7a17805cf9b8bce8bab1807830fce596))

## [0.2.27](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.26...v0.2.27) (2026-12-02)


### Features

* **db:** niveau d'ouverture bloque autorisé par la contrainte de la base consolidée ([cf29744](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/cf29744ce03760ccc58680adb04da2c05376243b))


### Bug Fixes

* **api:** don't log ids or sirens in api_requests.endpoint ([edf9b5a](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/edf9b5a3216a7984110d742d81896feac5403c2e))
* **consultation:** filtre d'ouverture en liste blanche et niveau bloque ([4141d8d](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/4141d8d4f9b4dbd9d547226f320c9e9219ed1615))
* **cors:** avertissement Sentry pour chaque origine refusée ([fac7e70](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/fac7e703def99a41c84117def5d4499b493e53ce))
* **cors:** l'API répond à toutes les origines ([4f0a12d](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/4f0a12d257ff66cef19c1513d2bd407c3e923470))
* **cors:** tag Sentry de l'origine borné à 200 caractères ([9616e3a](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/9616e3ae4286dabff6a8b49927a540e595410613))
* **cors:** une origine refusée répond 403 au lieu de 500 ([14f9330](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/14f93303ab73ed3123b31873ec43cfff3c494e94))
* **db:** contrainte posée sans parcours de la table et attente de verrou réduite ([8d88d3a](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/8d88d3a0f428cde61d5c0118d0d7972e98ed0f98))

## [0.2.26](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.25...v0.2.26) (2026-10-29)


### Features

* **consultation:** accès du SGPE à la base consolidée avec le scope interne_etat ([ee0c86c](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/ee0c86c9fde1c711c1140211ce412ef1072dfbda))

## [0.2.25](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.24...v0.2.25) (2026-10-23)


### Bug Fixes

* **consultation:** budget incohérent écarté et financements du budget participatif IDF ([4179699](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/4179699815efe6f4aa4b0b4fc9851c1b76efc2b1))

## [0.2.24](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.23...v0.2.24) (2026-10-23)


### Bug Fixes

* **referentiel:** mémoire suffisante pour l'import planifié ([ca7b58b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/ca7b58b7c6a59634d5969e062b45ca2cbe9c432e))

## [0.2.23](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.22...v0.2.23) (2026-10-22)


### Features

* **consultation:** export complet nocturne par profil d'accès sur cellar ([7c111fc](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/7c111fcdd2b12fd95f39f104c1c66c6169a45911))

## [0.2.22](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.21...v0.2.22) (2026-10-22)


### Features

* **referentiel:** import hebdomadaire avec garde-fou de volume et notification mattermost ([eaf8230](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/eaf8230cc2dcf68e4e7396726ac0022dffcbcd36))

## [0.2.21](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.20...v0.2.21) (2026-10-20)


### Features

* **referentiel:** membres des EPT et EPCI à jour depuis Banatic ([cd14304](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/cd143048f6739fa92474c0b3cac8e1e8782916e9))

## [0.2.20](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.19...v0.2.20) (2026-10-20)


### Bug Fixes

* **referentiel:** fusion des périmètres sans débordement de pile ([4508298](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/450829843111c862fdef3c1218ad0d11129cee56))

## [0.2.19](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.18...v0.2.19) (2026-10-20)


### Features

* **referentiel:** départements, régions et noms dans la fiche commune ([f966407](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/f966407a48bf296da126720b2af260e003be9429))


### Bug Fixes

* **consultation:** découpe les communes stockées en une seule chaîne à virgules ([acb4399](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/acb43992ac2f235bbebea45dd7528a19ae7cb057))

## [0.2.18](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.17...v0.2.18) (2026-10-13)


### Bug Fixes

* **db:** renumérote en 0058 la migration du seuil 0,7, sautée en prod ([3da698a](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/3da698adf26b55f29f60c28a3b3f8d0efbca6a04))

## [0.2.17](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.16...v0.2.17) (2026-10-13)


### Features

* **db:** seuil de lecture des labels relevé à 0,7 après arbitrage du gold ([97ca25c](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/97ca25ccf3cd63258261eeb0771e35b8cede1d38))


### Bug Fixes

* **db:** la vue matérialisée au seuil 0,7 est reconstruite remplie puis substituée ([26ac4ca](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/26ac4ca838d538afdf88d50df8dbc99b867818fd))

## [0.2.16](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.15...v0.2.16) (2026-10-13)


### Features

* **consultation:** accès par source autorisée pour les services de l'État ([20ad1d1](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/20ad1d18c3ff7728d11dc5b6cc89fd17b1507d8e))
* **consultation:** réserve les lignes internes au scope interne_etat ([cb06fc0](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/cb06fc0177ac1a6b955556852760216a76b2f61a))

## [0.2.15](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.14...v0.2.15) (2026-10-09)


### Bug Fixes

* **consultation:** renomme source en provenance dans le contrat ([0bd9abd](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/0bd9abdf235b8b2fada749af79b0e7c1b34b5e2d))

## [0.2.14](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.13...v0.2.14) (2026-10-09)


### Features

* **consultation:** consultation de la base consolidée pour Turgot ([d2b070c](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/d2b070c4d03e4f0d2cd5469a5b70bbbefda49bb1))

## [0.2.13](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.12...v0.2.13) (2026-10-09)


### Features

* **db:** materialized read of the classification labels, loader completion mode ([f1ec0dc](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/f1ec0dc24314af41be81555c8bd5c28e24d0098c))

## [0.2.12](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.11...v0.2.12) (2026-10-09)


### Features

* **db:** versioned classification scores beside the consolidated base ([39074bd](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/39074bdfafbb6b0f2530f3ffc848592412f5cd8f))

## [0.2.11](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.10...v0.2.11) (2026-10-07)


### Features

* **auth:** read-only api keys ([b0c4003](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/b0c40037704729f87f77ac3a2951d02588cdd2ab))
* **staging:** nightly replacement of staging data_tet with production ([6ced11b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/6ced11bed0803ce315d527a0220cf686897e367c))


### Bug Fixes

* **ci:** scalingo cli install step removed a file the installer already deletes ([151a2ce](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/151a2ce7b2ea8a8e166b99c915268c1d6376bc95))
* **staging:** say when the sync source user lacks privileges on data_tet ([d230511](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/d2305114c430a4a955587feda486c3d67abff5f5))

## [0.2.10](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.9...v0.2.10) (2026-10-02)


### Features

* **auth:** database-backed api keys with env-key transition ([584970e](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/584970e99efd5ac1230ba3fb6181bfd5d17eeba9))

## [0.2.9](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.8...v0.2.9) (2026-10-01)


### Features

* **scripts:** add replay-tet-fiches to backfill fiches from a TeT export ([fb6a53b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/fb6a53b5e898667b685a6e7b5996afe5050d8287))


### Bug Fixes

* **secteurs:** make swagger example coherent (dominant = argmax of parts) ([d4b204d](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/d4b204d5cc7400ec2d7e53a32f0bd0f6235390ab))

## [0.2.8](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.7...v0.2.8) (2026-09-29)


### Features

* **fiches-action:** resolve tet external ids on all fiche endpoints ([bfdb520](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/bfdb52037613621c547848b3c2a043bb8c06cac6))

## [0.2.7](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.6...v0.2.7) (2026-09-29)


### Features

* **fiches-action:** align secteurs aggregation with exact recovered formula ([93bbe50](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/93bbe50736154480cb29306f73e2efb4415280b9))
* **fiches-action:** apply validated mapping amendments (v1.1) ([6e758e5](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/6e758e508dd2c38a7f3e74e9e1f542b85cbe7873))
* **fiches-action:** expose secteurs reglementaires endpoint for tet ([16240e3](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/16240e399f46dc7e4108b29c8547afdba4a27692))


### Bug Fixes

* **bench:** load secteurs mapping from compiled const, not regex over ts ([d992482](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/d99248255dcd4b3b7facd71d3221f7ee3abc59c3))

## [0.2.6](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.5...v0.2.6) (2026-09-22)


### Features

* **territoires:** serve PCAET from an owned pcaet.reference view + expose deep-link ([bfb40d3](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/bfb40d3a35a0227541b8f28d75f232bb9698853f))

## [0.2.5](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.4...v0.2.5) (2026-09-22)


### Features

* **snapshot-tet:** rebuild snapshot_tet_api.plans with resolved porteur SIREN ([2d4c987](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/2d4c98795117e61b11f8da906c3c83f11ff2f985))
* **territoires:** resolve plans-territoire from data_mec, not the ETL schema ([9cb15b2](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/9cb15b297d4646a851f202fccb1fb1a4fb87da52))

## [0.2.4](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.3...v0.2.4) (2026-09-21)


### Features

* **fiches-action:** store TeT collectiviteId for MEC→TeT deep-link ([6bc11c2](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/6bc11c24b05c456ac6a603aac5dd403ce0099705))


### Bug Fixes

* **fiches-action:** accept optional collectiviteId in webhook collectivites ([6eef3fb](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/6eef3fb0af0c232613f7849733f8e77204db7cb5))

## [0.2.3](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.2...v0.2.3) (2026-09-15)


### Bug Fixes

* **fiches-action:** map PCAET porteur SIREN + communes onto ingested plans ([#497](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/497)) ([6b571e1](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/6b571e16ed6563714c5d1106679095dc9f6617cd))
* **territoires:** 404 instead of 500 when schema_commun_v2 is absent ([e6a920a](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/e6a920a4329a6e6acbfc8d9d3a62e17883117f85))

## [0.2.2](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.1...v0.2.2) (2026-09-14)


### Bug Fixes

* **projets:** retire public extra-fields endpoints (unauth write / IDOR) ([2945a5a](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/2945a5a750e2e3290cc1747182805bb1179d0e4b)), closes [#YWH-PGM10356-244](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/YWH-PGM10356-244)
* **territoires:** type PcaetReferenceDto OpenAPI fields correctly ([620e1f5](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/620e1f55d5195e3c22bbfcdd71b87805fd483601))

## [0.2.1](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.2.0...v0.2.1) (2026-09-01)


### Features

* **back-office:** servir l'écran d'admin sur /back-office (même origine) ([178cee4](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/178cee49609b9030ff68763b901d01376ffa980d))
* **back-office:** simuler accepte aussi un id MEC (external_id) ([4eb9fbf](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/4eb9fbf8821f7e721876bef93d03f6e750f8f90b))


### Bug Fixes

* **aides:** jobId de classification sans `:` (rejeté par BullMQ) ([ecff87f](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/ecff87f0e9dea4fd123547ba4cfdcff29d85e640))
* **aides:** ré-auth + retry sur 401/403 d'Aides-Territoires ([24dba5b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/24dba5b090569f6d4cc6f55cf8bed90f81f7a86a))
* **back-office:** projetId accepte un id MEC (et pas seulement un UUID) ([fc8bd41](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/fc8bd411747d1e06cb82f3d7fec529736f0850b0)), closes [#536](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/536)
* **fiches-action:** discriminate object type in external_ids lookups ([016a3cc](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/016a3cc1cd0e2e28b079f7336cc49b9903476104))

## [0.2.0](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.103...v0.2.0) (2026-07-16)


### ⚠ BREAKING CHANGES

* **services:** retirer `thematiques` du contrat public

### Features

* **ajouts-manuels:** ajouter à la main une aide ou un service sur un projet ([6be236b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/6be236b891f224c598cac386e35badbad850f839))
* **ajouts-manuels:** ajouter un service HORS catalogue, décrit par l'agent ([bf0a399](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/bf0a399bd1b2a2417a588fb94b65f4d455363354))
* **api:** descriptions et classifications générées, bug de découpage corrigé ([6aa791b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/6aa791b0bebe276d8cd9aa96cd1245d6222b7e4b))
* **api:** génération des descriptions manquantes depuis les sites, sans hallucination ([cfe2d8d](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/cfe2d8d4ac51926dd44a9809714a45bf3d22c2ba))
* **api:** questionnaires, recommandations et catalogue de services numériques ([2f489ae](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/2f489ae4dda29caefe65c00e48f6800ba254189e))
* **api:** tout le catalogue proposé, « profil généraliste » filtrable, logos complétés ([a5f04e3](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/a5f04e37167507f096baa2fcf07affba3b20226e))
* **api:** vrais logos des services numériques, hébergés par l'API ([e236568](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/e2365688b51815c428a8868a53251789aa3668f1))
* **back-office:** ajouter et retirer une aide ou un service depuis l'écran ([2487ba4](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/2487ba48b35152b959084fede67d7b7f7993487a))
* **back-office:** console de lecture et de simulation, supprimable ([d817d0b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/d817d0b14c67b3c520f4f12a1ebf7ded26024e88))
* **back-office:** éditeur de questionnaires ([1ad5dfe](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/1ad5dfed0a0487ab1ae4c923c4c8c6a2875491ab))
* **back-office:** montrer ce que l'API renvoie RÉELLEMENT, et non une émulation ([e41cac4](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/e41cac4fdf5417f6bfbfc516b9df513abac23195))
* **questionnaires:** définition en base, éditable depuis le back-office ([dd06315](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/dd06315054ef9dc82d52f5c1dc43d944b52da74e))
* **questionnaires:** éligibilité par étiquette, et non par score ([12a3614](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/12a3614e48c8d2ec845b164b65e195922ed10406))
* **recommandations:** exposer l'identifiant de l'aide dans les financements ([ad8c98d](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/ad8c98d9d24921eec394e40fdee7f6f561c8fbbe))
* **services:** retirer `thematiques` du contrat public ([83fe494](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/83fe494ced7741dc331ae9330f6c62bf0e3b834d))


### Bug Fixes

* **back-office:** rendre l'écran lisible — cible, réglages, service hors catalogue ([5c46e78](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/5c46e78e26e02840bd2f9268ff185b4ca61dc887))
* **mec:** lever la limite de corps sur /mec/v1/projets/bulk (500 en prod) ([6542212](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/6542212bc3199a0d11028378e086ea1f9a793f12))
* **services:** supprimer le repêchage générique, le score seul décide ([976c0ae](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/976c0ae7f9de83cc61c98bd4df2c7bf4cf5d0f09))

## [0.1.103](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.102...v0.1.103) (2026-07-10)


### Features

* contrat de décisions v2 (taxonomie fermée + effets référentiel) ([e5401b7](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/e5401b72f377d15a50ce1097a6c3b1d5111277e5))
* doctrine d'accès aux données (data_scopes) + miroir + fix presentDansTet ([9d0a225](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/9d0a2259f2be4a9ab6c83f7e13d95a2d9d857aa3))
* endpoint miroir plans/{cle}/projets-territoire (sens TeT) ([2ed64cc](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/2ed64cc878f20ed737579fb9dfb8d525d00f6793))
* exposer sites, interventions et leviers llm sur le get qualification mec ([1538aeb](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/1538aeb57b41b0a1c9087835f4f0ad954630e8b2))
* prédire les leviers des projets mec dans data_mec ([e42450a](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/e42450ad05ccb8bf47f585a814227fc2be77bed9))
* verdict 'annule' pour révoquer une décision (amendement contrat) ([9d0eeed](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/9d0eeedec0e472dd4fa849ad5ad03c71c76419cd))


### Bug Fixes

* attentes des specs services après l'ajout de data_scopes ([7af5a58](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/7af5a58d91d5936e21d32e838f59fcac5e102e6c)), closes [#513](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/513)
* durcir décisions v2 suite à la revue (supersedes, départage, filtres) ([774c967](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/774c967169c27caa5c74d8e7965e3117f342bb4d)), closes [#511](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/511)
* fiabiliser l'enqueue leviers mec (retry, purge, nom de job distinct, patch) ([f0c1842](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/f0c1842a39b289eab012d8452272f68d265cffd3))
* retirer dataScopes de l'attente du create de service context ([bbd3ff4](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/bbd3ff49e97d45ff90b4176f0b66650739391189)), closes [#516](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/516)

## [0.1.102](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.101...v0.1.102) (2026-07-08)


### Features

* endpoints territoires + décisions (vue territoriale DDT via MEC) ([5dc85ba](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/5dc85ba4595105037a01f22d4e29c158b119b5d4))
* schéma decisions_humaines — journal append-only des décisions humaines ([4efb308](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/4efb308ed32f9b9d8749455dc2f218df5f5cc122))


### Bug Fixes

* correctifs revue adversariale endpoints + doc intégration MEC ([8800615](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/88006159b22b79e65e4a223613b47fc29e07ca80))
* dégrader proprement plans-territoire quand pcaet_reference est absente ([cd23a0b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/cd23a0b32af279158710588f72f67a342c113ef7))
* durcir le handler crash undici suite à la revue ([#507](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/507)) ([8c1e9b9](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/8c1e9b9a279706cb9a4bd928b455f23aa7bf94dc)), closes [#508](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/508)
* neutraliser l'AssertionError undici de fond au bootstrap prod ([#507](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/507)) ([6ba6f75](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/6ba6f75f9f5cfdc506883ef16ece2d0078de5db3)), closes [#506](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/506)
* neutraliser les erreurs node:assert de fond non rattrapées en e2e ([f3a0801](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/f3a0801bfa70c6c9720f37187a8f76c6cbb3d2c2))
* poser THROTTLER_LIMIT avant l'évaluation des imports e2e ([e6e5932](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/e6e5932a2e6bf8fcba34b3b112fab836f67ef6ab))
* surcharge throttler 500/min sur les routes d'ingestion partenaires ([429c49d](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/429c49dc37bc9fd3f406fe420749a1b0ca9765af)), closes [#498](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/498)
* throttler configurable par env — limite haute pour la suite e2e ([e6a4893](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/e6a48933b4a19d58375dfaea5aeace2bef9fab19))

## [0.1.101](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.100...v0.1.101) (2026-06-16)


### Features

* **dashboard-te:** filtre commune multi-valeurs ([aadab4b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/aadab4b4945ef3b828a6dd3524ad5ba9bb5a54a7))

## [0.1.100](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.99...v0.1.100) (2026-06-16)


### Features

* **dashboard-te:** filtres departement et source multi-valeurs ([a260edf](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/a260edf4be45539438548e382f583bb42d872e15))

## [0.1.99](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.98...v0.1.99) (2026-06-16)


### Bug Fixes

* **dashboard-te:** filtre EPCI sur les fiches TeT (500 text[] && varchar[]) ([3b301fc](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/3b301fc597ba61e5f3bb5b8bf02fd7da3557a535))

## [0.1.98](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.97...v0.1.98) (2026-06-15)


### Features

* **dashboard-te:** classification scorée sur le détail projet ([a89b50b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/a89b50b58369a70c5a129b500553c98945425fa9))

## [0.1.97](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.96...v0.1.97) (2026-06-15)


### Features

* **dashboard-te:** filtre EPCI sur /projets et /projets/summary ([42096e2](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/42096e2f013a5e949cdf57990a17bd5b656eb938))

## [0.1.96](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.95...v0.1.96) (2026-06-15)


### Features

* **dashboard-te:** exposer les communes (INSEE) du projet dans le détail ([c90bf97](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/c90bf97aaa296a6f0750cab8253ffca04dac7e79))

## [0.1.95](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.94...v0.1.95) (2026-06-08)


### Features

* **dashboard-te:** paramètre inclure_dgcl (exclut les projets DGCL par défaut) ([e48fecc](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/e48fecc5cab9356706031335f3b10e301401c170))

## [0.1.94](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.93...v0.1.94) (2026-06-03)


### Features

* **dashboard-te:** millésimes des projets dans /projets/summary ([106d343](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/106d343c2eae065bab517a6f5924a6bda640072b))

## [0.1.93](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.92...v0.1.93) (2026-06-02)


### Features

* **aides:** recherche d'aides par classification et communes ([dd81e6b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/dd81e6b541276df9fb8d285f9e2dbbf150327ce0))

## [0.1.92](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.91...v0.1.92) (2026-05-26)


### Features

* **dashboard-te:** flag inclure_tet sur /stats/national ([963ac30](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/963ac303cd3267fa8a2e74536a1668f3295af9c4))


### Bug Fixes

* **api:** améliorer typing OpenAPI sur les endpoints /aides/feedback ([cdccc82](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/cdccc82b8525e4067641c258ae5c786813c2289a))

## [0.1.91](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.90...v0.1.91) (2026-05-22)


### Features

* **dashboard-te:** flag inclure_tet — agréger les fiches action TeT ([a45bc54](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/a45bc545fcca856b8f9b46616314c73aa93cba5a))

## [0.1.90](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.89...v0.1.90) (2026-05-22)


### Features

* **dashboard-te:** exposer la proba TE par projet ([50072aa](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/50072aa90c2fe857cefa8cd7fc7b38666cd22244))
* **dashboard-te:** summary — répartitions parSite et parIntervention ([dba2f84](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/dba2f849972c7637ca41581a334055da45a4291c))

## [0.1.89](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.88...v0.1.89) (2026-05-22)


### Features

* **dashboard-te:** alias de tri intuitifs (budget, orderBy) ([d07f1e3](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/d07f1e3aeb10e72bd1f5ccbc054ce3a87fed8a76))
* **dashboard-te:** filtre et synthèse par probabilité de transition écologique ([6dafb99](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/6dafb99ddc8d9fbd66e422be13f430d313e0f9ee))

## [0.1.88](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.87...v0.1.88) (2026-05-22)


### Bug Fixes

* **dashboard-te:** filtrer montantMin/Max sur le budget du projet ([3d5def1](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/3d5def1e76f11dc98d198e03368e5d1234ee410c))

## [0.1.87](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.86...v0.1.87) (2026-05-22)


### Bug Fixes

* **dashboard-te:** lier financements et projets via la table de jointure ([f3d35e3](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/f3d35e35263dcd9885ca0d0aa7136c88cf4d918b))
* **dashboard-te:** ne plus masquer les erreurs de requête financements ([ca4c65e](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/ca4c65e9bd6c14106ac5ed97eafc83a242732146))

## [0.1.86](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.85...v0.1.86) (2026-05-22)


### Features

* **dashboard-te:** endpoint /projets/summary ([9d6df4b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/9d6df4b3562e397599eb1e4435109f528badf9b2))
* **dashboard-te:** plafonner les montants aberrants à 100 M€ ([a9cc58b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/a9cc58b5c66112ea8899e7ec30639b4a868ec9fa))
* **dashboard-te:** trier la liste des projets ([c4f6d12](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/c4f6d12785fd1bd4a5d1cde140b8664871e188f4))


### Bug Fixes

* **dashboard-te:** corriger le filtre montant/financement (colonne projet_id) ([9f9342d](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/9f9342dd9233f52c579c2a9ac848e8c2df6d1ec1))

## [0.1.85](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.84...v0.1.85) (2026-05-22)


### Features

* **dashboard-te:** filtres labels multi-valeurs, match all/any et sortie en tableaux ([91ae20e](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/91ae20e36c912ce6b49942d3225c5e537890d441))

## [0.1.84](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.83...v0.1.84) (2026-05-22)

## [0.1.83](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.82...v0.1.83) (2026-05-22)


### Features

* **aides:** pondérer les axes du matching aides/projets ([f60ece9](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/f60ece97a9c49985354db65746a181924ab1b0cc))
* **dashboard-te:** filtrer les projets par financement et montant ([8e71a3e](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/8e71a3ed8dcfbb068ccae6071e264da185fe0bbe))

## [0.1.82](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.81...v0.1.82) (2026-05-21)


### Features

* **aides:** matching textuel lexical (BM25) en complément du matching thématique ([b43e3f2](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/b43e3f2d3137e467dbe6f18bed3b54b22092913d))
* **aides:** params cutoff et seuils de confiance sur GET /aides ([954785a](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/954785a4a2a51fae3e9ad9a2b354c5420caf69c9))
* **classification:** prompt system dédié aux aides ([de68f1b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/de68f1b6a3f7aa03b62b64206b4575c91f051499))
* **dashboard-te:** filtres site/intervention/thematique + scoreMin sur /projets ([b14b0b2](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/b14b0b203f5cee66ce2fcde83ad47e9b307671a7))
* **referentiel:** expose taxonomies sites/thematiques/interventions/leviers ([2affe42](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/2affe42a8068327bc0dde7b2ccc5ac47bb9ca9af))


### Bug Fixes

* **aides:** fallback data_mec/data_tet sur findOne + routing des jobs de classification ([0ad04a8](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/0ad04a84a616ba3de4bb428520cea1b070dc52d7))
* **api:** relâcher l'assertion du test E2E leviers (flaky post Haiku 4.5) ([2f5475e](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/2f5475e55a9574a019f176b169c5cd8fd75ac4d2))
* **api:** stabiliser le test E2E leviers (description littérale) ([ec89065](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/ec8906577cb5d02d4e12eb024beaae4a21991a39))

## [0.1.81](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.80...v0.1.81) (2026-05-08)


### Features

* **swagger:** exposer Swagger dashboard-te sur le hub public /api ([05242c0](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/05242c0581130baa168be2d660774be97e64ffce))

## [0.1.80](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.79...v0.1.80) (2026-05-07)


### Features

* **aides:** aligner GET /aides sur projetId (camelCase) avec dépréciation graceful de projet_id ([c80923d](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/c80923d0845c26e70f558cda4354204abb2b3cfd))


### Bug Fixes

* **aides:** valider projetId sur GET /aides/feedback (400 explicite) ([3a4444b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/3a4444ba03da45e25f0a35324da5602ae3170bf9))

## [0.1.79](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.78...v0.1.79) (2026-05-06)


### Features

* **dashboard-te,mec:** page dispositifs sur data_mec + classification LLM data_mec ([843a001](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/843a0014ad261ef65e2bc0306e442cf1cd82910f))

## [0.1.78](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.77...v0.1.78) (2026-05-05)


### Bug Fixes

* timestamp migration 0039 aide_feedbacks postérieur à 0038 ([22299dc](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/22299dc43cadb6b493b43ef2c3873894a3d5f0ab))

## [0.1.77](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.76...v0.1.77) (2026-05-05)


### Features

* **aides:** endpoint feedback — signaler une aide non pertinente pour un projet ([fd753e2](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/fd753e2aa195e96166bdd835c686232eae342b27))

## [0.1.76](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.75...v0.1.76) (2026-05-05)


### Bug Fixes

* **mec:** accepter collectivites sur PATCH (même contrat que POST) ([1c9c4c2](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/1c9c4c2d53fc0e7494db52e13f854abb02345049))

## [0.1.75](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.74...v0.1.75) (2026-05-05)


### Features

* **aides:** statuts explicites + 202 auto-classification ([aa26cc1](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/aa26cc1d8bc9849b9b2ce9cdbeebf2ad3670e0d0))


### Bug Fixes

* fallback data_mec/data_tet sur endpoints legacy /projets (widget cassé) ([1b6f19b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/1b6f19b9fe71d04143ad1478f4a40996e3e30583))

## [0.1.74](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.73...v0.1.74) (2026-05-04)


### Features

* **mec:** auto-création plan CRTE depuis crteId + scripts migration data_mec ([83a581a](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/83a581a92077153ab0668c4ca35a3ecc8284a999))


### Bug Fixes

* **mec:** auto-créer plan CRTE aussi sur PATCH (backfill) ([e0db41b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/e0db41b2cc2333305d88fe80fb56aee73464e47e))

## [0.1.73](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.72...v0.1.73) (2026-04-28)


### Bug Fixes

* timestamp migration 0038 postérieur à 0037 ([6481730](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/6481730541069fc732be38124f9535ff2e9031df))

## [0.1.72](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.71...v0.1.72) (2026-04-28)


### Features

* **mec:** endpoint dédié /mec/v1/projets + schema data_mec ([30353a1](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/30353a1bc88e0a6549a547ee9b7397a507fe8b28))


### Bug Fixes

* create schema data_mec avant les tables (CI) ([51eeee2](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/51eeee2883e46de5948e7782fe156ecff53f278c))
* inclure MecModule dans la spec OpenAPI Swagger ([d342162](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/d3421626ebb0c4133c36983ea8c5d7c66bebf8a5))
* **mec:** corrections review — bulk error handling, PATCH validation, classification, collectivites ([6f8c251](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/6f8c25189956e597d234af41fc7d35d942aefae9))
* migration Drizzle pour data_mec schema ([7a86d84](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/7a86d84d88a287c245fabc66b2bb590b710770c7))

## [0.1.71](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.70...v0.1.71) (2026-04-27)


### Features

* **dashboard-te:** filtre source + date signature CRTE sur dispositifs/projets ([1fa06f6](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/1fa06f62e6d70651398ff43bd07a1057481c9698))

## [0.1.70](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.69...v0.1.70) (2026-04-27)


### Bug Fixes

* **dashboard-te:** stats via communes→EPCI + endpoint export projets ([a95497c](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/a95497cc1b40785fafd75a76d1ae2f8c3f1b4a87))

## [0.1.69](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.68...v0.1.69) (2026-04-27)


### Bug Fixes

* **dashboard-te:** corriger ANY(array) pour stats dispositifs ([e3bf7f7](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/e3bf7f7776f5708a3bad265b81e8efab18f0aa97))

## [0.1.68](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.67...v0.1.68) (2026-04-27)

## [0.1.67](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.66...v0.1.67) (2026-04-27)


### Bug Fixes

* **referentiel:** metadata jsonb (pas text) + supprimer JSON.parse inutile ([d910c6c](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/d910c6cd6ed37a790b8da39fd37c9b4b86b01caf))

## [0.1.66](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.65...v0.1.66) (2026-04-27)


### Features

* **referentiel:** endpoint dispositifs territoriaux (COT ADEME) ([528ddd7](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/528ddd7e2ad5388c5615ab0d8ab5d26fb2e13f7c))


### Bug Fixes

* **referentiel:** protéger endpoint dispositifs avec ApiKeyGuard ([c7cfe7c](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/c7cfe7c71a23133eb4c634e127eda59699f0f608))

## [0.1.65](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.64...v0.1.65) (2026-04-23)


### Features

* **api:** ajouter total sur endpoints dashboard-te paginés ([96d736e](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/96d736eb9bbc3bd4a5dc99138d2a9a8bf3dea7fe))

## [0.1.64](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.63...v0.1.64) (2026-04-23)


### Bug Fixes

* **api:** /projets collectiviteNom — fallback groupements pour les EPCI ([cc82012](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/cc820129eb68f7d49ba7c45bbfa2f0e61ddb95ec))

## [0.1.63](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.62...v0.1.63) (2026-04-23)


### Bug Fixes

* **api:** enrichir /projets avec collectiviteNom + codeDepartement ([bb3084d](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/bb3084ddf8473b70e3d38036bd9db69f1e7cbc5f))

## [0.1.62](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.61...v0.1.62) (2026-04-23)


### Bug Fixes

* **api:** plans/:id/groupements — type au lieu de nature_juridique ([4e2a89c](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/4e2a89c224e05264b2f1d522800735e774452c76))

## [0.1.61](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.60...v0.1.61) (2026-04-23)


### Bug Fixes

* **api:** corriger les noms de colonnes dashboard-te (camelCase + JSONB llm_sites) ([634113d](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/634113d0cee4d5400c6dcb513ab9897142bce3ff))

## [0.1.60](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.59...v0.1.60) (2026-04-23)


### Features

* **api:** enrichir /dashboard-te/stats/national + fix colonnes communes ([ba600fd](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/ba600fdfeb5d6dc4bafc8836bde19f03e75ae2f1))
* **api:** filtre type (duplicate/affinity) sur clusters dashboard-te ([2aaf8c1](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/2aaf8c16cc4f2fea080894211a041c64d8d5aaeb)), closes [#434](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/434) [#436](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/436)
* **api:** filtres + endpoints dashboard-te pour dashboard V3 ([085ab26](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/085ab2694b1615881ce88ec208f0583d636577b8))

## [0.1.59](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.58...v0.1.59) (2026-04-23)


### Features

* **api:** ajouter endpoints dashboard-te (schema_commun_v2 + snapshot_crte) ([82ae517](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/82ae517e00973d51ff501341ad6c781529be84b2))

## [0.1.58](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.57...v0.1.58) (2026-04-22)


### Bug Fixes

* **api:** débloquer déploiement + réduire MAX_PROJECTS_PER_SUBMIT à 500 ([1e5f556](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/1e5f5563abc47f53fb27f4615cd43ff1fbafc0bf))

## [0.1.57](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.56...v0.1.57) (2026-04-22)

## [0.1.56](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.55...v0.1.56) (2026-04-22)


### Features

* **api:** filtre source sur POST /management/batch-classify ([fdea5d5](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/fdea5d5330888f536d433aca7245962a444db069))

## [0.1.55](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.54...v0.1.55) (2026-04-21)


### Bug Fixes

* **api:** csp hotfix — autoriser google fonts et hash du script matomo ([10e2e09](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/10e2e092164558438a9bc0d783c8f6002fc2d8f0)), closes [#429](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/429)

## [0.1.54](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.53...v0.1.54) (2026-04-21)


### Features

* **api:** ajouter les headers de sécurité sur les pages HTML servies ([3144fb9](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/3144fb945620c68e75739f5f041aefd7e5ca489a))


### Bug Fixes

* **api:** durcir la validation d'entrée POST /analytics/trackEvent ([bd4daac](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/bd4daac8a0b7517442440974cf5e46f98ec4d767))

## [0.1.53](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.52...v0.1.53) (2026-04-20)


### Features

* **api:** endpoint POST /management/batch-classify/recover ([812426d](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/812426dabaecfe7582b28f36cdfb34715b23cf81))


### Bug Fixes

* **api:** budget_previsionnel integer → bigint (valeurs > 2.1 milliards) ([9082fea](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/9082feae93530e6245f260edcfe6c5e2b26c15c4))

## [0.1.52](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.51...v0.1.52) (2026-04-20)


### Features

* **api:** centraliser les types aides dans dto/aides.dto.ts ([2172f64](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/2172f64303370e18f8cd85c97654399de56899ec)), closes [#421](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/421)


### Bug Fixes

* **api:** augmenter la limite body /projets/bulk de 2MB à 50MB ([8cd259c](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/8cd259c6163b1ddee593f3151c9e3c5145aa5579))
* **api:** corriger OOM du batch classification — cap à 5000 projets par job ([f9cbd45](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/f9cbd45cbc48bb9dc54ec772a32af342b0062344))

## [0.1.51](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.50...v0.1.51) (2026-04-20)


### Features

* **api:** ajouter paramètre limit au endpoint batch-classify ([3be2b47](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/3be2b47edfb79c53ab08604e3883f88418701ed8))
* **api:** classification batch via API Batch Anthropic pour les gros volumes ([08413bf](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/08413bf1cc060ed172ab3e5cd3589b39ff4f8c6e))


### Bug Fixes

* **api:** ajouter retry avec backoff sur les erreurs transitoires AT ([5c8c0d1](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/5c8c0d19b82799f60d4ef9186e9ad0775460b21e))
* **api:** corriger les retours de review sur le batch processor ([b62ae69](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/b62ae69ff58dc5947e39b5d5adf56e918560b924))
* **api:** custom_id batch Anthropic — remplacer : par -- (regex ^[a-zA-Z0-9_-]{1,64}$) ([1edbe1e](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/1edbe1e7f8b3841e7f962e432e153e2b1937f50c))

## [0.1.50](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.49...v0.1.50) (2026-04-20)


### Features

* **api:** ajouter normalizedScore et axesMatched dans le matching aides ([7ecae8f](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/7ecae8f4c83c6f890917a6cd8c77e59b646757d9))

## [0.1.49](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.48...v0.1.49) (2026-04-07)


### Bug Fixes

* **sandbox:** pointer vers l'API prod au lieu du staging ([bc76cdf](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/bc76cdfd1312bde52c3f84f2823c4e1a823acf83))

## [0.1.48](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.47...v0.1.48) (2026-04-07)

## [0.1.47](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.46...v0.1.47) (2026-03-27)


### Bug Fixes

* **api:** parser robuste pour les réponses JSON du LLM (multi-blocs) ([2ee5093](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/2ee5093acc4c8909fe9ee2e6848bbc408f21b03a))

## [0.1.46](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.45...v0.1.46) (2026-03-27)


### Bug Fixes

* **api:** respecter le rate-limit AT dans le warmup (séquentiel + retry 429) ([40a998b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/40a998b94d1aaaa0cbb3805df4ccf8ff815daf8c))

## [0.1.45](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.44...v0.1.45) (2026-03-27)


### Bug Fixes

* **api:** lancer le warmup en fire-and-forget dans GET /aides/sync ([106e3cf](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/106e3cfc1e7e7640e4f711c02279a2572a9e73f8))

## [0.1.44](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.43...v0.1.44) (2026-03-27)


### Features

* **api:** cache dédupliqué SWR + pré-chauffage des territoires pour les aides AT ([b3420ca](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/b3420cafd8c4ddeed2f8a0964069a73fde5484bb))


### Bug Fixes

* **api:** corriger les issues identifiées en review ([8fdba7d](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/8fdba7d555582648cf33752cf45e7d340f9cbbcf))

## [0.1.43](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.42...v0.1.43) (2026-03-24)


### Features

* **api:** inférer le territoire depuis le projet et reclassifier sur changement de contenu ([21ae414](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/21ae414dbd84a5cadfe63ad6dffd1bebbddf7459))


### Bug Fixes

* **api:** corriger les tests de reclassification flaky (BullMQ async) ([2502e4c](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/2502e4c3339be8ecf3a3f56bcbb1e871b5acd970))
* **api:** remplacer le test de spy flaky par une assertion DB stable ([e6b5ffc](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/e6b5ffc249f7faf28a7262156ae0ad2e55b80ccb))

## [0.1.42](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.41...v0.1.42) (2026-03-24)

## [0.1.41](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.40...v0.1.41) (2026-03-24)


### Features

* **api:** enrichir collectiviteResponsableSiren et territoireCommunes ([e1a5fdc](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/e1a5fdc6b94a19edad3c122778a4bbe843f994b6))


### Bug Fixes

* **api:** aligner data_tet sur le schéma v0.2.0 ([3c6ab2f](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/3c6ab2f9a1a2ef7610d8c1e5cfd407aae61b521f))
* **api:** aligner data_tet sur schéma v0.2 + GET/PATCH + sourceMetadata ([57e295d](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/57e295d04bcf6a94463e1c86ce1b2f45738e38ed))

## [0.1.40](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.39...v0.1.40) (2026-03-24)


### Features

* **api:** ajouter le endpoint POST /fiches-action pour TeT ([0af298d](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/0af298d0aba830980c4cc0acb14fdc685c62e6f1))

## [0.1.39](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.38...v0.1.39) (2026-03-23)


### Bug Fixes

* **api:** corriger la résolution code INSEE → perimeter AT ([23d08f8](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/23d08f8b0e174480e40fe1d21f07d38f8a6b4980))

## [0.1.38](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.37...v0.1.38) (2026-03-23)


### Features

* **api:** résoudre code INSEE → perimeter AT automatiquement ([690e8c5](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/690e8c5e647e4987c2f47593afa8bb9183c80325))


### Bug Fixes

* **docs:** corriger le domaine API → api.collectivites.beta.gouv.fr ([e0afa5e](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/e0afa5e8c73210d5e99cf2abb15b36af41723bcb))

## [0.1.37](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.35...v0.1.37) (2026-03-23)


### Features

* **api:** ajouter cron job sync aides + cache Redis AT ([fa1546c](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/fa1546c4c8d009bddb8a88f93bb33345333884f2))
* **api:** ajouter le proxy enrichi Aides-Territoires avec matching ([3f8f250](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/3f8f2504e3b24b6bbf2be6b1145675d310d32e27))
* migrer le domaine vers api.collectivites.beta.gouv.fr ([a90b097](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/a90b0972f801dd6edb1d19c3f3d7a63ab1684f86))


### Bug Fixes

* **api:** ajouter AT_API_TOKEN manquant dans la config de test et le CI ([11cc407](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/11cc407b50af00215a544fe3a410a432cb06a467))
* **api:** ajouter classificationScores aux assertions du test E2E ([994df90](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/994df904414098ed8eb282f0b1826e49aa341630))
* **api:** ajouter classificationScores aux assertions du test unitaire ([95f338a](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/95f338a73730878a5309264eeb602abf92080419))
* **api:** corriger le test E2E flaky sur les collectivités manquantes ([52ff42d](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/52ff42dde6b56e1ae7f9c18ef4df57956f62609b))
* **api:** résoudre GeoService avec strict: false dans le test E2E ([2f4a749](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/2f4a7491090b33ec2600b1702ba122a4428bf3bf))
* **api:** supprimer la dépendance à geo.api.gouv.fr dans le test E2E ([415126b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/415126b50a82a03d4369618ef0b835f634325abf))
* **api:** utiliser GeoService au lieu de GeoApiService dans le test E2E ([3c3dd89](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/3c3dd89becc71130449efe90449ec49bfafc531c))

## [0.1.36](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.35...v0.1.36) (2026-03-23)


### Features

* **api:** ajouter cron job sync aides + cache Redis AT ([fa1546c](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/fa1546c4c8d009bddb8a88f93bb33345333884f2))
* **api:** ajouter le proxy enrichi Aides-Territoires avec matching ([3f8f250](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/3f8f2504e3b24b6bbf2be6b1145675d310d32e27))
* migrer le domaine vers api.collectivites.beta.gouv.fr ([a90b097](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/a90b0972f801dd6edb1d19c3f3d7a63ab1684f86))


### Bug Fixes

* **api:** ajouter AT_API_TOKEN manquant dans la config de test et le CI ([11cc407](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/11cc407b50af00215a544fe3a410a432cb06a467))
* **api:** ajouter classificationScores aux assertions du test E2E ([994df90](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/994df904414098ed8eb282f0b1826e49aa341630))
* **api:** ajouter classificationScores aux assertions du test unitaire ([95f338a](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/95f338a73730878a5309264eeb602abf92080419))
* **api:** corriger le test E2E flaky sur les collectivités manquantes ([52ff42d](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/52ff42dde6b56e1ae7f9c18ef4df57956f62609b))
* **api:** résoudre GeoService avec strict: false dans le test E2E ([2f4a749](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/2f4a7491090b33ec2600b1702ba122a4428bf3bf))
* **api:** supprimer la dépendance à geo.api.gouv.fr dans le test E2E ([415126b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/415126b50a82a03d4369618ef0b835f634325abf))
* **api:** utiliser GeoService au lieu de GeoApiService dans le test E2E ([3c3dd89](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/3c3dd89becc71130449efe90449ec49bfafc531c))

## [0.1.35](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.34...v0.1.35) (2026-03-19)


### Features

* **api:** classifier automatiquement les projets à la création ([de3452d](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/de3452d1d627ab8078921c0806cc332380e238c2))


### Bug Fixes

* **api:** ajouter les champs classification aux assertions du test E2E ([dc2077b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/dc2077b6c8202134da611c96ad358a55b649a928))
* **api:** mettre à jour les tests existants pour les nouvelles colonnes classification ([ca8509d](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/ca8509dc7af5c7a351681c22f7586919c3932281))

## [0.1.34](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.33...v0.1.34) (2026-03-19)


### Features

* **api:** ajouter l'API de classification thématiques/sites/interventions ([233a0af](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/233a0af6df6e9fe07ae59577e58746c1460474c2))
* **api:** utiliser Claude Sonnet 4.6 par défaut pour la classification ([9e0cc8a](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/9e0cc8a5924c58628549c4238aac6dda7a94f786))


### Bug Fixes

* **api:** aligner le format projet sur le pipeline Python et ajouter DECI aux acronymes ([b0ff272](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/b0ff272a7ba1fa86fffac7fccc8b2bc46d0e4a93))
* **api:** relaxer l'assertion TE probability pour projet non-écologique ([e5cc83e](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/e5cc83eacaa43509f5f610932b76a2aa828ce260))

## [0.1.33](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.32...v0.1.33) (2026-03-18)


### Bug Fixes

* **ressources:** corriger cohérence vocabulaire ↔ schéma technique ([4b1081c](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/4b1081cb55a32162d98655f4dfcfc0e6e84a1eb3))

## [0.1.32](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.30...v0.1.32) (2026-03-17)


### Features

* **ressources:** refonte page Vocabulaire métier v2 ([8f24d7a](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/8f24d7ac7f0f69b145b0bece922f6d7ebc9a162e))

## [0.1.31](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.30...v0.1.31) (2026-03-17)


### Features

* **ressources:** refonte page Vocabulaire métier v2 ([8f24d7a](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/8f24d7ac7f0f69b145b0bece922f6d7ebc9a162e))

## [0.1.30](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.29...v0.1.30) (2026-03-13)


### Features

* ajouter le monitoring Sentry Crons pour l'import TC opendata ([32035a0](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/32035a021081d9c467291509fd50265beef992d1))
* ajouter une notification Mattermost pour l'import TC opendata ([352e3ab](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/352e3ab30206b79ada799704a8f08ea2bc7f5f75))

## [0.1.29](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.28...v0.1.29) (2026-03-13)


### Bug Fixes

* corriger l'URL de génération de types OpenAPI après restructuration des préfixes ([ce0136f](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/ce0136f87784f6cbaa2248a04d2e3fbcb80989db))

## [0.1.28](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.27...v0.1.28) (2026-03-12)


### Bug Fixes

* corriger les noms de FK dans le snapshot et le format TRUNCATE schema-qualifié ([22828dd](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/22828dd08d26c19ddfb2e5f0a6a6d7792502d9da))

## [0.1.27](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.26...v0.1.27) (2026-03-12)


### Bug Fixes

* ajouter PlansFichesModule au Swagger ([967bbcb](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/967bbcbc0cda45e22c14e9f6a50bd10696033ee4))

## [0.1.26](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.25...v0.1.26) (2026-03-12)


### Features

* ajouter le job CRON d'import TC opendata (BullMQ) ([b10b6bb](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/b10b6bb277df94fe6189e5ded3fde51b46ee80b1))
* ajouter les plans de transition et fiches action (données TC opendata) ([b63db66](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/b63db669c2eba79da8afb6193e902c368a2cae0c))


### Bug Fixes

* corriger la CI et les problèmes remontés en review ([5212dfe](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/5212dfe135d9940561bfa75d5d470d2aee09ce51))
* retirer IF EXISTS du TRUNCATE (syntaxe invalide en PG) ([f0cd2cb](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/f0cd2cb8196cdd5a4066839b9189235b31b0daa5))

## [0.1.25](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.24...v0.1.25) (2026-03-12)

## [0.1.24](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.23...v0.1.24) (2026-03-11)


### Bug Fixes

* **seed:** décoder les entités numériques HTML dans les données Banatic ([14e6802](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/14e680281b72128b6d8785485215703ef0c126b5)), closes [#039](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/039)

## [0.1.23](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.22...v0.1.23) (2026-03-11)


### Features

* **api:** ajouter ?includeCompetences=true sur GET /v1/communes/:code ([3c9df57](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/3c9df573b93966da190adf49fce94ec9dbb6b54e))
* **api:** ajouter l'API Référentiel Collectivités ([b0cc64b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/b0cc64b02c28a54873dae313485efae3ca3e75ef))
* **api:** ajouter pages d'accueil et endpoint health check ([e27425f](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/e27425f51713093bb1d0d4c09d9bbb6cb6d6b830))


### Bug Fixes

* **api:** ajouter l'endpoint GET /v1/competences/categories ([c4530b6](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/c4530b628ab4c4338095787fb2ae26f565cc5773))
* **api:** corriger le nom de domaine dans les exemples curl ([8b6c8cf](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/8b6c8cfb456053113333a32401b892b73905e16e))
* **seed:** corriger l'ordre de décodage des entités XML ([993b043](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/993b04379640ffbe19d92cdefc290857fc289665))
* **seed:** corriger l'URL de la source ZLV (SIREN→SIRET) ([91ac890](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/91ac8909f72ab1dd47cb56077bf79a83ed340b7a))
* **seed:** parser le XLSX Banatic en streaming pour éviter ERR_STRING_TOO_LONG ([cb01e05](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/cb01e05a590672da00e63c8fc1a4dbac5d608db0))
* **seed:** supporter les inline strings dans le parsing XLSX Banatic ([dbc7a57](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/dbc7a57d4c0264d6bee2b165cfd5083458c867f4))
* **seed:** traiter les lignes XLSX en streaming sans accumulation mémoire ([fb7bd16](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/fb7bd163e8378fd5e14f9d875934223fd90c7327))

## [0.1.22](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.21...v0.1.22) (2026-02-26)


### Features

* retirer badges nouveau, renommer carte API Projets ([ae8cb93](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/ae8cb938ba3e37ba1de09b8f5c71c96c5ccbcf07))
* revoir titre et sous-titre de l'espace ressources ([78b6faa](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/78b6faa4ac84534665bfc3270a74f6259bf9d524))

## [0.1.21](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.20...v0.1.21) (2026-02-26)

## [0.1.20](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.19...v0.1.20) (2026-02-23)


### Features

* **ressources:** refonte page vocabulaire selon maquette Figma ([eab719b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/eab719b0cbcd3f974c50c56a4be04cc2816a1162))

## [0.1.19](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.18...v0.1.19) (2026-02-17)


### Bug Fixes

* **ressources:** corriger la réécriture des chemins dans le proxy ([fd90aa5](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/fd90aa5a757b26599d5e2cc860678289e2e68ca9))

## [0.1.18](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.17...v0.1.18) (2026-02-13)


### Features

* **ressources:** ajouter le proxy pour analyses-convergence ([34f27f7](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/34f27f716bb745c0c78ad9edd69ec11f9f925246))


### Bug Fixes

* supporter les attributs HTML avec guillemets simples dans le proxy ([f9d4d1a](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/f9d4d1ad8c42f2fabbc5a9bba115ee3b863df711))

## [0.1.17](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.16...v0.1.17) (2026-02-09)


### Bug Fixes

* **statistics:** exclure les catégories de test du dashboard statistiques ([1169944](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/11699448f5513d81b46f5cda16b17d53573df313))

## [0.1.16](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.15...v0.1.16) (2026-02-09)


### Bug Fixes

* **statistics:** corriger l'erreur CORS sur la page /statistics/ ([#379](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/379)) ([d4aa7bb](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/d4aa7bb85eeb60240bcc73a5ab58720d36b1b0f8))

## [0.1.15](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.14...v0.1.15) (2026-02-05)


### Features

* **ressources:** remplacer l'iframe Notion par du contenu statique pour la page Vocabulaire ([#378](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/378)) ([99b11cc](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/99b11cc7e243e7cf05f626286242b172d7c9a8f5))

## [0.1.14](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.13...v0.1.14) (2026-02-04)


### Features

* **matomo:** conformité CNIL sans bannière de consentement ([#377](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/377)) ([d242ae1](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/d242ae15b432c6726b6729896c24b026b8ad78e9))

## [0.1.13](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.12...v0.1.13) (2026-02-03)


### Bug Fixes

* **api:** déplacer openapi-fetch vers dependencies ([#376](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/376)) ([3842052](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/3842052bea716abf3a6575afe1a3edca06ce63c8))

## [0.1.12](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.11...v0.1.12) (2026-02-03)


### Bug Fixes

* **ci:** corriger le script prepare pour le déploiement Scalingo ([#375](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/375)) ([524b6f9](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/524b6f99225de6035384ee58cc685a58fd6ad484))

## [0.1.11](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.10...v0.1.11) (2026-02-03)


### Features

* **matomo:** ajouter le tracking sur toutes les pages statiques ([#374](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/374)) ([850199a](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/850199a98f678ce4d42ee00882cad3e31d5f2978))

## [0.1.10](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.9...v0.1.10) (2026-02-02)


### Bug Fixes

* **ressources:** réécrire les chemins dans les fichiers JS proxiés ([#373](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/373)) ([815f821](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/815f821b5abb534e3f2a1493ae0e5c0cb6842f21))

## [0.1.9](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.8...v0.1.9) (2026-02-02)


### Features

* **ressources:** ajouter la page vocabulaire métier ([#369](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/369)) ([ffc850e](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/ffc850eb440a5069b405bcbafb12d743e5ec15b1))


### Bug Fixes

* **ressources:** afficher l'iframe pendant le chargement ([#371](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/371)) ([ef5ebe1](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/ef5ebe10c22cfb80aeaeee77acb521b85316c071))
* **ressources:** améliorations page d'accueil et proxy cartographie ([#372](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/372)) ([f8618c2](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/f8618c2b0090c77b62aef87584942e9e90d7a5d1))
* **ressources:** corriger l'URL d'embed Notion ([#370](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/370)) ([3bfb3c9](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/3bfb3c9f27f9b0658d89dfdc2a64a40ca925949d))

## [0.1.8](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.7...v0.1.8) (2026-02-02)


### Features

* **ressources:** ajouter l'espace ressources avec proxy cartographie ([#367](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/367)) ([bf85d2e](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/bf85d2eac578532eeb3316a641b8a3cabd6578db))


### Bug Fixes

* **ressources:** réécrire les chemins d'assets dans le HTML proxié ([#368](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/368)) ([9dc97e7](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/9dc97e70a46aa6efdc8bb4b79b5533d3fcfedb54))

## [0.1.7](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.6...v0.1.7) (2026-01-22)


### Features

* **api:** migrate to Claude Haiku 4.5 model ([#360](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/360)) ([0e50cb8](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/0e50cb8a2930f119ed757ad385b0ebde27b7e920)), closes [#358](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/358)
* **deps:** upgrade widget testing dependencies to latest majors ([#323](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/323)) ([c5c4d31](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/c5c4d31b29aca89219fd2f5f3cafb0cc3c5a20ec)), closes [#290](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/290) [#292](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/292) [#290](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/290) [#292](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/292)
* **security:** migrate from node-talisman to gitleaks for secret scanning ([#324](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/324)) ([c04c409](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/c04c40990f8241e2743e41f8d8d2f661306601dc))
* **services:** rename Boussole du CGDD to Boussole de la Transition Écologique ([9ee2ba2](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/9ee2ba29aeb7d1bec76ff280aef46ed8c9771bbc))


### Bug Fixes

* **api:** ajouter --url à sentry-cli inject pour cohérence ([#361](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/361)) ([7679803](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/7679803208d20f1d94407d75a42f98e03fce0e7d))
* **build:** corriger l'ordre de build pour Scalingo ([#362](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/362)) ([59cd060](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/59cd060984d51fb781406c1d267710ff48f55fa6))
* **build:** use full package name for widget pnpm filter ([#363](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/363)) ([f8fc8a4](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/f8fc8a4476ba4b6453d4d80f26636d27cb46ac07))
* **ci:** use ADMIN_PAT for branch protection bypass ([#366](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/366)) ([4780a86](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/4780a86d99ed13d19fb681e57545e238edf3f0a8))
* **ci:** use GITHUB_TOKEN instead of Scalingo SSH key for checkout ([#365](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/365)) ([a71c7c9](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/a71c7c93fe2961583328a84ea2e38739012e81e6))
* **llm:** increase max_tokens to 2048 for Claude 4.5 Haiku ([#364](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/364)) ([79d0575](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/79d0575f2fe360fbe806e440fcc1c46c16759d8a)), closes [#358](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/358)

## [0.1.6](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.5...v0.1.6) (2025-12-02)


### Bug Fixes

* **ci:** restore GIT_SSH_COMMAND and remove unnecessary working-directory overrides ([785d3bf](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/785d3bf352dea7a4ca7fabae8bfedbdb4bf9650d)), closes [#309](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/309) [#314](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/314) [#312](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/312)

## [0.1.5](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.4...v0.1.5) (2025-12-02)


### Bug Fixes

* **ci:** add working-directory override to Setup SSH step ([68609ad](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/68609ade1f2cae84feb9125c04d20296a634b13e)), closes [#313](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/313) [#313](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/313) [#312](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/312)

## [0.1.4](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.3...v0.1.4) (2025-12-02)


### Bug Fixes

* **ci:** remove explicit key types from ssh-keyscan in production deployment ([6e52a65](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/6e52a657e2f51c93da2f8e8a16bfc7f04e045006))

## [0.1.3](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.2...v0.1.3) (2025-12-02)


### Bug Fixes

* **ci:** add working-directory override for production deployment ([c8b1908](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/c8b1908372d0a7b29b16c290c8807d1ed21e9bf2))

## [0.1.2](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.1...v0.1.2) (2025-12-02)


### Bug Fixes

* **ci:** add prettier formatting after package.json patching in deployments ([736af43](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/736af43ad9e0714db000bccaba793e3144531b25))
* **ci:** bypass pre-commit hooks for ephemeral deployment commits ([74d24f4](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/74d24f4e5bbecce88b500414275a48bc1576c6fb))

## [0.1.1](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.1.0...v0.1.1) (2025-12-02)


### Bug Fixes

* **ci:** resolve silent production deployment failures ([d7e2dd7](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/d7e2dd740f355c05eba545255384ca5d74b0b8f5)), closes [#306](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/306)

## [0.1.0](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.28...v0.1.0) (2025-12-01)


### ⚠ BREAKING CHANGES

* **deps:** Developers must use pnpm exclusively. Using npm or
yarn will result in blocked commits and installation errors from any
directory in the project, including workspace subdirectories.

* **deps:** enhance supply chain security with multi-layered pnpm enforcement ([febe3a4](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/febe3a4c4375409576f393ed81ef86d521178f6a))


### Features

* **api:** add /qualification/leviers endpoint ([629890d](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/629890d6e0f97fd2827f33c40c9153ea32b65fe9))
* **api:** remove raisonnement field from leviers API response ([1ae1208](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/1ae1208d0218ceeb0b0dd2990b61ebdf07f8693d))
* **security:** add 7-day minimum release age for packages ([54b34b5](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/54b34b5fecc107bf4329a2def3c3cf35bce0b772))


### Bug Fixes

* **ci:** patch BOTH package.json files for Scalingo deployment ([01fae9e](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/01fae9e81e17f7674203ddff15ad74689b891daa)), closes [#301](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/301)
* **ci:** patch package.json during deployment to fix Scalingo buildpack ([50b211e](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/50b211e200ed79b708fd57f7765823e7e1ce21ff)), closes [#300](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/300)
* **ci:** resolve Scalingo deployment failures and add error detection ([1d404bb](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/1d404bb9413bb3b40abf89618076414717837f1f))
* **ci:** resolve silent deployment failures with force push and PIPESTATUS ([84cc9bc](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/84cc9bcb7e69242ebebf99535f1b1f0bc4adee8b))
* **ci:** run install and prepare from root directory ([24d365a](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/24d365ae951c0f8f2c95c8e9e32bec6eb7ab9a3b)), closes [#296](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/296) [#296](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/296)
* **ci:** run pnpm prepare from root directory in GitHub Actions ([a2d515a](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/a2d515adeec15c0b60f11096f40da5da13696b6f)), closes [#296](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/296)
* **ci:** set working-directory to root for package.json patching step ([c82dfa7](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/c82dfa7cba1f15f12db66e54faa24a33713e1585))
* **tests:** replace toBeInstanceOf(Array) with Array.isArray() ([0f38b19](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/0f38b19a591f642ab0beb1189f7d7b60e6cc58d3))
* **tests:** resolve E2E pool lifecycle and test isolation issues ([251826c](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/251826cf8a83885ffd0474407648af0c43aba73b))
* use onlyBuiltDependencies instead of ignore-scripts ([3379ddc](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/3379ddcf8b6d119da70512d396988bc7be8d805d)), closes [#296](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/296) [#298](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/298)

## [0.0.28](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.27...v0.0.28) (2025-11-24)


### Bug Fixes

* **deploy:** remove Python buildpack after TypeScript migration ([0082aeb](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/0082aebe0dfb718238f1448827b71e576c8c55e6))
* **deploy:** update Node.js engines to fix Scalingo corepack issue ([2b7d6e0](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/2b7d6e0d9a0f03197b410c7bd2f1de3af98eab8e))

## [0.0.27](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.26...v0.0.27) (2025-11-24)


### Features

* ajout leviers thématique FNV "Mieux s'adapter" ([bea8580](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/bea858018fec93f53cb7b5574530d2fbfa0d9450))
* **projet-qualification:** add 23 new climate adaptation levers ([c9bcfaf](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/c9bcfaf3e75608a489a99e87133e9e8d5a17b527))
* **projet-qualification:** add analyzeLeviers method with integration test coverage ([815839c](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/815839c7b0119ddf0796d2387f6fa0ac5d91945d))


### Bug Fixes

* **test:** add 10s timeout to afterAll hooks for CI stability ([fa51fc2](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/fa51fc2bdbe126972cd4bb036957c637fddc88d9))

## [0.0.26](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.25...v0.0.26) (2025-08-04)


### Features

* remove MATOMO_SITE_ID_PROD in favor of existing matomo_site_id ([#243](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/243)) ([a5e39b0](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/a5e39b03b5c9dc472cf914a8247f7834e37c036c))


### Bug Fixes

* only trigger sentry error on real error in job queue ([#242](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/242)) ([c1fa288](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/c1fa28815fe9b6d8a7e4f159ee677e755c666c3a))

## [0.0.25](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.24...v0.0.25) (2025-08-04)

## [0.0.24](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.23...v0.0.24) (2025-08-04)


### Features

* make dev env the default env ([#233](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/233)) ([4d8313e](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/4d8313e2e2119863e8142e157310df98463ae83b))
* queue job errors uploaded on sentry ([#239](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/239)) ([6101c7d](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/6101c7dba854e1f58b3242c44710b817c6603bd9))

## [0.0.23](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.22...v0.0.23) (2025-07-30)


### Features

* add debug mode button for widget sandbox ([#223](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/223)) ([0492831](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/04928316cd57392de8a70da6579cfb70d19e516d))
* add more api keys for services ([#225](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/225)) ([6768e25](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/6768e2526418b2366ea1f4f0eb98b8df17cc89dc))

## [0.0.22](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.21...v0.0.22) (2025-07-15)

## [0.0.21](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.20...v0.0.21) (2025-07-15)


### Features

* add database section for statistics page ([#213](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/213)) ([e66ccb7](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/e66ccb7b17aa9313700abd51539d9b149d63a236))
* integrate early feedback on widget stats ([#211](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/211)) ([5607829](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/56078294b9b09ec52168e3944141e7bf3bb9ceac))
* remove wip banner ([#214](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/214)) ([7b9e42a](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/7b9e42a196a1331bde190a1fa9ee53963affe5e3))


### Bug Fixes

* typo in stat page ([#212](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/212)) ([cb3b8ed](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/cb3b8eda0d13cfce3133f7bae89c9de8ce8aa3a9))

## [0.0.20](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.19...v0.0.20) (2025-06-11)


### Features

* add communes project to tet import ([#196](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/196)) ([cd46a66](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/cd46a66440b208e2b356aa380605a911969abbd3))
* add individual logging for failing record during update ([#205](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/205)) ([02084c7](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/02084c7fdb7c4126290c6ae7f1b3d6d0b6e25812))
* add leviers qualification job ([#199](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/199)) ([296f1b3](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/296f1b37cc5841be65c91599ec36e0c0411b99b1))
* bump widget version ([#198](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/198)) ([f76e13b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/f76e13b2d7c0837d2350bc1134a97bcf65a46e50))
* preserve description formatting ([#197](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/197)) ([0d47b53](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/0d47b530df67ee0cfb4764b733e48c4465efd50e))
* support epciCodeSiren param in iframe ([#201](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/201)) ([70e65b9](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/70e65b9c2f64d3945c7bdd787b96f64d11929888))

## [0.0.19](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.17...v0.0.19) (2025-05-28)


### Features

* add nom to description for llm qualification job ([#193](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/193)) ([5ad8794](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/5ad879485f6f6a58a5f481c2aca0b12ac2ed40d0))

## [0.0.18](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.17...v0.0.18) (2025-05-23)

## [0.0.17](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.16...v0.0.17) (2025-05-22)

## [0.0.16](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.15...v0.0.16) (2025-05-21)


### Features

* wip import script for tet ([#49](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/49)) ([1719573](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/1719573864d05ef908efa4cbd131aaaab7b5f612))

## [0.0.15](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.14...v0.0.15) (2025-05-19)

## [0.0.14](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.13...v0.0.14) (2025-05-08)

## [0.0.13](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.12...v0.0.13) (2025-04-08)


### Features

* add 4xx errors as warning in logs ([#137](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/137)) ([2525d0b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/2525d0ba7e740cd3054ab14632afdf621ab9479e))
* add body to 4xx error logs ([#139](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/139)) ([972d403](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/972d403d4885e8421ae022126ad5d9ff47d20201))
* add new csv service context following leviers changes ([#136](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/136)) ([aeeae8a](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/aeeae8af7a2806db09c695713ced36171bb8833e))
* remove en savoir plus and publish new version of the widget ([#141](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/141)) ([79c5b56](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/79c5b56bf4327c03a5a657bba5ae8e336e51f951))

## [0.0.12](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.11...v0.0.12) (2025-04-08)

## [0.0.11](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.10...v0.0.11) (2025-04-07)


### Features

* adapt widget following project endpoint rename ([d5c171e](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/d5c171ea8eeea74912227ecc4dc3f508e9c6f3fa))
* add isListed badge in debug mode ([#109](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/109)) ([135ef6f](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/135ef6f120f0cd10e2495c2a507b7c8dc807d599))
* adjust subtitle according to design ([#126](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/126)) ([ba1f7f9](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/ba1f7f9b20317909af58b0adf51b257cb3bda398))
* init matomo ([526a447](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/526a4478c98281cb2f42c6674319d28c5c681af0))
* make backend serve demo-widget ([7709383](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/7709383d87d3aa914495b962aa911528fbda1e7e))
* make create endpoint using upsert instead of create ([#120](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/120)) ([7c38fed](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/7c38fed7756bdee12a45f6743a9113aea71be422))
* make import service script compatible with null value for matching criteria ([#114](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/114)) ([636d854](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/636d85407a29f0f8dfbbfdaa4a33f8c005f0575f))
* make matching criteria nullable for service context ([#113](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/113)) ([316a259](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/316a259839ea1c32223583a4376141958a3a2bd5))
* rename Etude to Etude with accent ([#133](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/133)) ([da618b5](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/da618b583cd7bfeafb8891d8880a3a64f7d2a504))


### Bug Fixes

* adapt apiproperty to allow null value for service create dto ([95ce5ab](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/95ce5abee61675a2a6ee6b1bff9b833d66528f6a))
* allow request for widget when no origin ([#131](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/131)) ([a86c7cd](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/a86c7cd19da39655cd237d415d41b1df456fed72))
* make swagger example valid commune and epci ([#122](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/122)) ([de0f096](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/de0f096beaa705e2dd4be13200ef207d6f50da24))

## [0.0.10](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.9...v0.0.10) (2025-03-11)

## [0.0.9](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.8...v0.0.9) (2025-03-10)

## [0.0.8](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.7...v0.0.8) (2025-03-10)


### Features

* add competences and sous competences ([#31](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/31)) ([ad02056](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/ad02056063c56fa932472bec4451015edf7bf004))
* add isListed flag in service ([#44](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/44)) ([589de85](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/589de850a387fe24fd69e2ab99877ba016a45c07))
* add proper nested validation error message ([#36](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/36)) ([ba29868](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/ba29868adbfc1af63438f2e12fccfd59175a683d))
* add props to setup api url ([#30](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/30)) ([8f7078c](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/8f7078c37fd01d73842a25f6613aa27cfc165167))
* add script to import service ([#46](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/46)) ([7417743](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/74177432db049e54d60a9a8c82b799086188ceea))

## [0.0.7](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.6...v0.0.7) (2024-12-31)


### Features

* add basic api key guard ([17c4ce2](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/17c4ce2f8c3fb970e1a6c4b5bfac46804ab8de58))
* add basic rate limit ([383f3cf](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/383f3cfd48f6310786bf6dcbbe4319a15dcc54e8))
* add basic service feature ([5e10531](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/5e10531809aab3e93aa810ff2b41d6064f5cbd2b))
* add custom logger ([0ce248b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/0ce248b1319c8156923a450c8613f40640ae1137))
* add import alias ([2bcde02](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/2bcde021b3d6b53a8ced08a64d8b0d248601e42c))
* add logging interceptor to log requests ([3c35cd1](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/3c35cd124184ff90a01af1c379694bd15eeb9843))
* add permission creation ([#20](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/issues/20)) ([4269648](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/426964830c5deb8997c80b735b53be5c935f65d3))
* add_custom_error_filter ([bb68b1b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/bb68b1b76f9f503e57ac5de7982fd77a3d55ab4f))
* make log silent in test mode ([d297f14](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/d297f1481b280d745b0b308d45c67aa12710a1d9))
* modify projects controller, service and schema to match latest project modelization ([f642752](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/f642752110a19e2ae93ae2a4debde5fd424a67e1))
* register logging interceptor ([7c1c123](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/7c1c123fee6c516e84c16f215da1858d7a3e78d8))


### Bug Fixes

* adapt tests following data change ([52645c0](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/52645c0cb0c8a3a56e0b9616024ff6065a8e5539))
* add missing dependency for commitlint ([64aa508](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/64aa508cf866ce6e5e213281f853e6e9d3d8efb6))
* add missing files ([0eb011b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/0eb011b49d8599959457dec92e8e00648c013bce))
* add missing helmet middleware ([be38c63](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/be38c63577ebe4b940983cda0660a27a7544d32a))
* add missing helper file ([efc1ccb](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/efc1ccb9f899de2853947d4bfd38f3bb62398617))
* change import to relative one ([50ca39e](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/50ca39e6a707c9a1288b81dcd4c623ea4e8a8266))
* change path in logger alias resolution ([9dbd29a](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/9dbd29aea00bb0bf598ca3259718e676ff90e15b))
* package json location for dependabot ([310fc12](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/310fc12fcd99bb04d93fc20af4032d23de433c19))

## [0.0.6](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.5...v0.0.6) (2024-11-12)

## [0.0.5](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.3...v0.0.5) (2024-11-12)

### Features

- add project creation ([34d3cb6](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/34d3cb603e28ebb65f08733f834139ceec22698a))

### Bug Fixes

- add missing e2e steps in github action ([b96471c](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/b96471c844abecc0c489f90f57834864ce91b30e))
- add missing setup file ([6c8e836](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/6c8e836c43aa0a7381e6435871b7c98a146f2332))
- add missing updated lockfile ([887aa81](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/887aa818a184d1bb212b4a23b36a5b77dbf0edd2))
- increase e2e timeout to allow time for db to spin up ([e21b29c](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/e21b29c908f6c8b8679cea683fffc6c0b2ae8229))
- make jest timeout in beforeAll test setup ([bcd3039](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/bcd3039d2ee5d176ef1c4558bf2a06a5705a5700))
- use proper syntax for jest hook timeout ([f68ea64](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/f68ea64a382a4193ff542948989b062164ad9226))

## [0.0.4](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/compare/v0.0.3...v0.0.4) (2024-11-12)

### Features

- add project creation ([34d3cb6](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/34d3cb603e28ebb65f08733f834139ceec22698a))

### Bug Fixes

- add missing e2e steps in github action ([b96471c](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/b96471c844abecc0c489f90f57834864ce91b30e))
- add missing setup file ([6c8e836](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/6c8e836c43aa0a7381e6435871b7c98a146f2332))
- add missing updated lockfile ([887aa81](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/887aa818a184d1bb212b4a23b36a5b77dbf0edd2))
- increase e2e timeout to allow time for db to spin up ([e21b29c](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/e21b29c908f6c8b8679cea683fffc6c0b2ae8229))
- make jest timeout in beforeAll test setup ([bcd3039](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/bcd3039d2ee5d176ef1c4558bf2a06a5705a5700))
- use proper syntax for jest hook timeout ([f68ea64](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/f68ea64a382a4193ff542948989b062164ad9226))

## 0.0.3 (2024-11-08)

### Features

- add husky ([7400a0b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/7400a0b51eb196ef02f0e0be374272911e51de26))
- add nestjs basic structure with cli ([3622224](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/36222246a11739285fbde7eb02f2dd5dcee99ef6))
- add prisma orm, local db and init migrations ([3bdf872](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/3bdf87261ca6c3f39ddd937cce9adba66076b2a7))
- add prisma seed data ([82f7fa4](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/82f7fa47783799b5b06f31491b8dbcfa87e19cbb))
- add project nest resource ([06e5c62](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/06e5c62b0874da036f2ad38eeb7ba3add3c5cb62))
- add talisman check for secret ([5f5cab0](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/5f5cab0b8c110564820d477fd0ca551657fe5eec))
- add ts and lint check on precommit ([e0f7017](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/e0f7017541d39d98ab89d13f990a0673ecdee448))

### Bug Fixes

- adapt script to launch the server without nest cli ([84cc99e](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/84cc99e4398493a4ddb9f18a1679345c27acb365))
- add back lost licence ([14817b5](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/14817b5b5e259d74b8685f8cf90a91e9d3a81035))
- add prisma generate as part of the build command ([fb4a62b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/fb4a62b6596242331bc78f78caab584b162d827b))
- add procfile to apply migration postdeployment ([7242911](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/7242911371e6cecf8755446de6f0e65343549a53))
- add the commit-msg script ([02cddab](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/02cddab4bf0ec43f024cad7044cf20ec19311940))
- change local db user for default postgres one ([883cef1](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/883cef159ffcffcadfa1e72087a35c3635734496))
- make use of Nest ConfigModule to load .env properly ([4f57a4e](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/4f57a4e24c0e8db60a8a4946e0102c2d97e2e904))
- modify path to start server ([6a0d474](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/6a0d47425ce6baeeb9b77c7dd229f16db2b4673b))

## 0.0.2 (2024-11-08)

### Features

- add husky ([7400a0b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/7400a0b51eb196ef02f0e0be374272911e51de26))
- add nestjs basic structure with cli ([3622224](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/36222246a11739285fbde7eb02f2dd5dcee99ef6))
- add prisma orm, local db and init migrations ([3bdf872](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/3bdf87261ca6c3f39ddd937cce9adba66076b2a7))
- add prisma seed data ([82f7fa4](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/82f7fa47783799b5b06f31491b8dbcfa87e19cbb))
- add project nest resource ([06e5c62](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/06e5c62b0874da036f2ad38eeb7ba3add3c5cb62))
- add talisman check for secret ([5f5cab0](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/5f5cab0b8c110564820d477fd0ca551657fe5eec))
- add ts and lint check on precommit ([e0f7017](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/e0f7017541d39d98ab89d13f990a0673ecdee448))

### Bug Fixes

- adapt script to launch the server without nest cli ([84cc99e](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/84cc99e4398493a4ddb9f18a1679345c27acb365))
- add back lost licence ([14817b5](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/14817b5b5e259d74b8685f8cf90a91e9d3a81035))
- add prisma generate as part of the build command ([fb4a62b](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/fb4a62b6596242331bc78f78caab584b162d827b))
- add procfile to apply migration postdeployment ([7242911](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/7242911371e6cecf8755446de6f0e65343549a53))
- add the commit-msg script ([02cddab](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/02cddab4bf0ec43f024cad7044cf20ec19311940))
- change local db user for default postgres one ([883cef1](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/883cef159ffcffcadfa1e72087a35c3635734496))
- make use of Nest ConfigModule to load .env properly ([4f57a4e](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/4f57a4e24c0e8db60a8a4946e0102c2d97e2e904))
- modify path to start server ([6a0d474](https://github.com/betagouv/communs-de-la-transition-ecologique-des-collectivites/commit/6a0d47425ce6baeeb9b77c7dd229f16db2b4673b))
