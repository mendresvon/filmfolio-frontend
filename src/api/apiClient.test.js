import assert from "node:assert/strict";
import { test } from "node:test";

test("uses the production API only on the public FilmFolio origin by default", async () => {
  const originalLocation = Object.getOwnPropertyDescriptor(globalThis, "location");

  try {
    for (const [name, origin, expected] of [
      ["development", "http://localhost:5173", "/api"],
      ["preview", "https://filmfolio-preview.vercel.app", "/api"],
      ["production", "https://filmfolio-mu.vercel.app", "https://filmfolio-backend-844640170690.asia-east1.run.app/api"],
    ]) {
      Object.defineProperty(globalThis, "location", { configurable: true, value: { origin } });
      const { default: client } = await import(`./apiClient.js?${name}`);
      assert.equal(client.defaults.baseURL, expected, name);
    }
  } finally {
    if (originalLocation) {
      Object.defineProperty(globalThis, "location", originalLocation);
    } else {
      delete globalThis.location;
    }
  }
});
