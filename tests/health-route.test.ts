import { describe, expect, it } from "vitest";
import { GET } from "../src/app/api/health/route";

describe("health route", () => {
  it("reports a deployment-ready service without exposing internals", async () => {
    const response = await GET();

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({ status: "ok" });
  });
});
