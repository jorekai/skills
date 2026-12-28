import { afterEach, describe, expect, it, vi } from "vitest";

const PORTS = ["db", "storage", "jobs", "host", "auth", "mail", "analytics", "errors"];

describe("the health route", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("names the offline adapter for every port while no key is set", async () => {
    for (const port of PORTS) {
      vi.stubEnv(`${port.toUpperCase()}_URL`, "");
      vi.stubEnv(`${port.toUpperCase()}_KEY`, "");
    }
    const { GET } = await import("./route");
    const offline = Object.fromEntries(PORTS.map((port) => [port, "memory"]));
    expect(await GET().json()).toEqual({ ok: true, ports: offline });
  });
});
