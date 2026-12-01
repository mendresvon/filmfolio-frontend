import apiClient from "./apiClient.js";
import { normalizeApiError } from "./apiErrors.js";

// watchlist functions

export const getWatchlists = async () => {
  try {
    const response = await apiClient.get("/watchlists");
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
};

export const createWatchlist = async (watchlistData) => {
  try {
    const response = await apiClient.post("/watchlists", watchlistData);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
};

export const updateWatchlist = async (id, watchlistData) => {
  try {
    const response = await apiClient.put(`/watchlists/${id}`, watchlistData);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
};

export const deleteWatchlist = async (id) => {
  try {
    const response = await apiClient.delete(`/watchlists/${id}`);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
};

// movie functions

export const addMovieToWatchlist = async (watchlistId, movieData) => {
  try {
    const response = await apiClient.post(`/watchlists/${watchlistId}/movies`, movieData);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
};

export const removeMovieFromWatchlist = async (watchlistId, movieId) => {
  try {
    const response = await apiClient.delete(`/watchlists/${watchlistId}/movies/${movieId}`);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
};

// search functions

export const searchMovies = async (query, { signal, page = 1 } = {}) => {
  try {
    const response = await apiClient.get("/movies/search", {
      params: { query, page },
      signal,
    });
    if (!Array.isArray(response.data)) {
      throw new Error("Invalid movie search response");
    }
    const totalPages = Number(response.headers?.["x-total-pages"]);
    return {
      movies: response.data,
      totalPages: Number.isInteger(totalPages) && totalPages >= 0 ? totalPages : 1,
    };
  } catch (error) {
    throw normalizeApiError(error);
  }
};

export const getWatchlistById = async (id) => {
  try {
    const response = await apiClient.get(`/watchlists/${id}`);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
};
