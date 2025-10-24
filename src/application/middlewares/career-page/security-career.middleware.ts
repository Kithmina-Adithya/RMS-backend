import helmet from "helmet";

export const careerHelmet = helmet({
  contentSecurityPolicy: false, // disable CSP for now (can enable later)
  crossOriginEmbedderPolicy: false,
});
