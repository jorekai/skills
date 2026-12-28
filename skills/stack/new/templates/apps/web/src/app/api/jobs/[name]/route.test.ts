// The jobs port is a stand-in: JOBS_KEY also wires the port, and no scheduler belongs in a test.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const run = vi.hoisted(() => vi.fn());
vi.mock("@app/ports/jobs", () => ({ jobs: { run } }));

async function call(secret: string, authorization?: string): Promise<Response> {
  vi.stubEnv("JOBS_KEY", secret);
  const { POST } = await import("./route");
  const headers: Record<string, string> = authorization ? { authorization } : {};
  const request = new Request("http://localhost/api/jobs/sweep", { method: "POST", headers });
  return POST(request, { params: Promise.resolve({ name: "sweep" }) });
}

describe("the jobs route", () => {
  beforeEach(() => {
    vi.resetModules();
    run.mockClear();
  });
  afterEach(() => vi.unstubAllEnvs());

  it("refuses every caller while no secret is set", async () => {
    expect((await call("", "Bearer ")).status).toBe(403);
    expect(run).not.toHaveBeenCalled();
  });

  it("refuses a caller without the secret", async () => {
    expect((await call("s3cret")).status).toBe(403);
    expect((await call("s3cret", "Bearer other")).status).toBe(403);
    expect(run).not.toHaveBeenCalled();
  });

  it("runs the named job for the scheduler", async () => {
    const response = await call("s3cret", "Bearer s3cret");
    expect(await response.json()).toEqual({ ran: "sweep" });
    expect(run).toHaveBeenCalledWith("sweep");
  });
});
