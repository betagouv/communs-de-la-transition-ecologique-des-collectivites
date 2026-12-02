export const getApiUrl = (isStaging?: boolean, isDev = import.meta.env.DEV) => {
  if (isDev) return "http://localhost:3000";
  if (isStaging) return "https://staging.api.collectivites.beta.gouv.fr";
  return "https://api.collectivites.beta.gouv.fr";
};
