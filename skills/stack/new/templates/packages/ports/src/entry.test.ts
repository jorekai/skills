// Each port's entry point picks its adapter from the environment: the offline one while both keys
// are empty, the wired one as soon as one is set. The wired one is a stand-in here, so no vendor
// module loads and no account is needed.
import { afterEach, describe, expect, it, vi } from "vitest";

const entries: Record<string, () => Promise<Record<string, unknown>>> = {
  db: () => import("./db/index"),
  storage: () => import("./storage/index"),
  jobs: () => import("./jobs/index"),
  host: () => import("./host/index"),
  auth: () => import("./auth/index"),
  mail: () => import("./mail/index"),
  analytics: () => import("./analytics/index"),
  errors: () => import("./errors/index"),
};

const standIn = { standIn: true };

async function load(port: string, key: string): Promise<unknown> {
  vi.resetModules();
  vi.stubEnv(`${port.toUpperCase()}_URL`, "");
  vi.stubEnv(`${port.toUpperCase()}_KEY`, key);
  vi.doMock(`./${port}/wired`, () => ({ wired: () => standIn }));
  return (await entries[port]?.())?.[port];
}

describe.each(Object.keys(entries))("the %s entry point", (port) => {
  afterEach(() => vi.unstubAllEnvs());

  it("hands out the offline adapter while both keys are empty", async () => {
    const adapter = await load(port, "");
    expect(adapter).toBeDefined();
    expect(adapter).not.toBe(standIn);
  });

  it("hands out the wired adapter once a key is set", async () => {
    expect(await load(port, "k")).toBe(standIn);
  });
});
