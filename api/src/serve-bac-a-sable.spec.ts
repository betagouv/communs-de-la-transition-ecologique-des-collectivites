import express, { Request, Response } from "express";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import request from "supertest";
import { BAC_A_SABLE_PATH, bacASableRouter } from "./serve-bac-a-sable";

describe("bacASableRouter", () => {
  let dir: string;
  let app: express.Express;

  beforeAll(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "bac-a-sable-"));
    fs.mkdirSync(path.join(dir, "assets"));
    fs.writeFileSync(path.join(dir, "index.html"), "<!doctype html><title>Bac à sable</title>");
    fs.writeFileSync(path.join(dir, "assets", "app.js"), "export {};");
    app = express();
    app.use(BAC_A_SABLE_PATH, bacASableRouter(dir));
    app.use((_req: Request, res: Response) => {
      res.status(404).send("not found");
    });
  });

  afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

  it("redirects to the trailing slash, because every path of the page is relative", async () => {
    const res = await request(app).get(BAC_A_SABLE_PATH);
    expect(res.status).toBe(301);
    expect(res.headers.location).toBe(`${BAC_A_SABLE_PATH}/`);
  });

  it("keeps the query string when it redirects", async () => {
    const res = await request(app).get(`${BAC_A_SABLE_PATH}?a=1&b=2?c=3`);
    expect(res.headers.location).toBe(`${BAC_A_SABLE_PATH}/?a=1&b=2?c=3`);
  });

  it("serves the page unindexed, with no CSP header but frame-ancestors", async () => {
    const res = await request(app).get(`${BAC_A_SABLE_PATH}/`);
    expect(res.status).toBe(200);
    expect(res.text).toContain("Bac à sable");
    expect(res.headers["x-robots-tag"]).toBe("noindex, nofollow");
    expect(res.headers["content-security-policy"]).toBe("frame-ancestors 'none'");
    expect(res.headers["referrer-policy"]).toBe("no-referrer");
  });

  it("serves the assets with their own type", async () => {
    const res = await request(app).get(`${BAC_A_SABLE_PATH}/assets/app.js`);
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/javascript/);
  });

  it("answers 404 for a missing file instead of the page", async () => {
    const res = await request(app).get(`${BAC_A_SABLE_PATH}/assets/absent.js`);
    expect(res.status).toBe(404);
    expect(res.text).not.toContain("Bac à sable");
  });
});
