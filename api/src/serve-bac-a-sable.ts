import * as express from "express";
import * as fs from "fs";
import * as path from "path";
import { NextFunction, Request, Response, Router } from "express";
import { NestExpressApplication } from "@nestjs/platform-express";
import { Logger } from "@nestjs/common";

const logger = new Logger("ServeBacASable");

export const BAC_A_SABLE_PATH = "/consultation/bac-a-sable";

/**
 * Sandbox of the Consultation v2: a static page where each visitor pastes their own API key.
 * Source: https://github.com/betagouv/api-projets-collectivites-bac-a-sable, copied into
 * `public/bac-a-sable` by `pnpm bac-a-sable:fetch <tag>` (the served version is in `VERSION`).
 *
 * Served as is, unlike `serveStaticWithMatomo`:
 * - no Matomo, no single-page fallback (a missing file is a 404, never `index.html`);
 * - no CSP header that would narrow the page's own (its meta tag allows geo.api.gouv.fr and the API
 *   Recherche d'entreprises; a header and a meta CSP both apply): only `frame-ancestors`, which a meta
 *   tag cannot set;
 * - not indexed.
 * Every path in the page is relative: without the trailing slash `assets/` would resolve outside the
 * sandbox, hence the redirect.
 */
export const bacASableRouter = (staticPath: string): Router => {
  const router = Router();
  router.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.setHeader("Content-Security-Policy", "frame-ancestors 'none'");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Content-Type-Options", "nosniff");
    next();
  });
  router.get("/", (req: Request, res: Response, next: NextFunction) => {
    const i = req.originalUrl.indexOf("?");
    const pathname = i < 0 ? req.originalUrl : req.originalUrl.slice(0, i);
    const query = i < 0 ? "" : req.originalUrl.slice(i); // the whole query string, from its first "?"
    if (!pathname.endsWith("/")) {
      // To the fixed path, never to a path taken from the request.
      res.redirect(301, `${BAC_A_SABLE_PATH}/${query}`);
      return;
    }
    next();
  });
  router.use(express.static(staticPath, { index: "index.html", maxAge: "1h", redirect: false }));
  return router;
};

export const serveBacASable = (app: NestExpressApplication) => {
  const staticPath = path.join(process.cwd(), "public", "bac-a-sable");

  if (!fs.existsSync(path.join(staticPath, "index.html"))) {
    logger.warn(`Sandbox not found at ${staticPath}: ${BAC_A_SABLE_PATH} is not served`);
    return;
  }

  app.use(BAC_A_SABLE_PATH, bacASableRouter(staticPath));
  logger.log(`Sandbox served from ${staticPath}`);
};
