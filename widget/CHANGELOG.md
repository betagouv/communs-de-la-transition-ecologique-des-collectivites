# @betagouv/les-communs-widget

## 0.4.1

### Patch Changes

- Point the staging API URL to `staging.api.collectivites.beta.gouv.fr` (the former Scalingo URL returns 404 since the app was renamed)

## 0.4.0

### Minor Changes

- Migrate production API URL to `api.collectivites.beta.gouv.fr` (custom domain replacing Scalingo URL)
- Restructure API type generation path for new API prefix layout

## 0.3.5

### Patch Changes

- Update React peer dependencies to 19.2.0 for compatibility with latest React features and fixes

## 0.3.4

### Minor Changes

- support regions in context mode

## 0.3.3

### Minor Changes

- add fallback screen / msg when no service are displayed

## 0.3.2

### Minor Changes

- modify logo ratio

## 0.3.1

### Minor Changes

- removing logs from widget

## 0.3.0

### Patch Changes

- make widget compatible without providing a project id from les Communs

## 0.2.6

### Minor Changes

- fix issue between iframe resizer and dsfr accordeon which was not working on tet

## 0.2.5

### Minor Changes

- support epciCodeSiren param in iframe for service only supporting epci

## 0.2.4

### Minor Changes

- fix dupplicate key issue for service
- do not trigger useless call in debug mode

## 0.2.3

### Minor Changes

- preserve formatting in service description
- improve accessibility on service list

## 0.2.2

### Minor Changes

- avoid trackEvent on individual service display when in debug mode

## 0.2.1

### Minor Changes

- make tracking server side to avoid matomo script collision with host platform

## 0.2.0

### Patch Changes

- make widget compatible with tet id

## 0.1.9

### Minor Changes

- make iframe url dynamic with project content

## 0.1.8

### Minor Changes

- remove en savoir plus

## 0.1.7

### Minor Changes

- add subtitle

## 0.1.6

### Minor Changes

- make widget responsive

## 0.1.5

### Minor Changes

- add badge to know if a service is published or not in debug mode

## 0.1.4

### Minor Changes

- add analytics

## 0.1.3

### Breaking Changes

- change project endpoint

## 0.1.2

### Minor Changes

- add debug mode to see all services

## 0.1.1

### Breaking Changes

- change import name for widget
- add react query + openapi client to handle async server state

## 0.1.0

### Minor Changes

- make widget compatible with react 18 and react 19

## 0.0.11

### Patch Changes

- properly setup NODE_ENV to production when building

## 0.0.10

### Patch Changes

- setup NODE_ENV to production when building

### Patch Changes

- fix wrong dsfr dependency

## 0.0.9

### Patch Changes

- fix wrong dsfr dependency

## 0.0.8

### Patch Changes

- bump react peer dependency to 19

## 0.0.7

### Patch Changes

- add usage doc in readme

## 0.0.6

### Patch Changes

- fix previous version not having latest changes

## 0.0.5

### Patch Changes

- enable staging config

## 0.0.4

### Patch Changes

- test publish workflow
- initial release

## 0.0.3

### Patch Changes

- initial release

## 0.0.2

### Patch Changes

- initial release
