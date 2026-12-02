import { test } from "node:test";
import assert from "node:assert/strict";
import apiClient from "./apiClient.js";
import { searchMovies } from "./watchlistService.js";

test("search sends the query and page and returns movie data with the page count", async () => {
  const originalGet = apiClient.get;
  const controller = new AbortController();
  let captured;
  apiClient.get = async (...args) => {
    captured = args;
    return { data: [{ id: 1, title: "A & B" }], headers: { "x-total-pages": "3" } };
  };

  try {
    const result = await searchMovies("A & B#cut", { signal: controller.signal, page: 2 });
    assert.deepEqual(result, { movies: [{ id: 1, title: "A & B" }], totalPages: 3 });
    assert.equal(captured[0], "/movies/search");
    assert.deepEqual(captured[1].params, { query: "A & B#cut", page: 2 });
    assert.equal(captured[1].signal, controller.signal);
  } finally {
    apiClient.get = originalGet;
  }
});

test("search works with the earlier API response without pagination headers", async (t) => {
  t.mock.method(apiClient, "get", async () => ({ data: [] }));
  assert.deepEqual(await searchMovies("Arrival"), { movies: [], totalPages: 1 });
});
