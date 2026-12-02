import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  getWatchlistById,
  searchMovies,
  addMovieToWatchlist,
  removeMovieFromWatchlist,
} from "../api/watchlistService";
import Loader from "../components/common/Loader";
import Card from "../components/common/Card";
import MoviePoster from "../components/common/MoviePoster";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiCheckCircle,
  FiLoader,
  FiMinusCircle,
  FiPlusCircle,
  FiSearch,
} from "react-icons/fi";
import { useDebounce } from "../hooks/useDebounce";
import Input from "../components/common/Input";

const WatchlistDetailPage = () => {
  const { id } = useParams();
  const [watchlist, setWatchlist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [searchPage, setSearchPage] = useState(1);
  const [searchTotalPages, setSearchTotalPages] = useState(null);
  const [searchAttempt, setSearchAttempt] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [movieChange, setMovieChange] = useState(null);
  const movieChangeInProgress = useRef(false);
  const [feedback, setFeedback] = useState(null);

  const searchTerm = searchQuery.trim();
  const debouncedSearchQuery = useDebounce(searchTerm, 500);

  useEffect(() => {
    if (!feedback) return undefined;

    const timeoutId = window.setTimeout(() => setFeedback(null), 3000);
    return () => window.clearTimeout(timeoutId);
  }, [feedback]);

  useEffect(() => {
    const fetchWatchlist = async () => {
      try {
        const data = await getWatchlistById(id);
        setWatchlist(data);
      } catch {
        setError("Watchlist not found or you do not have permission to view it.");
      } finally {
        setLoading(false);
      }
    };
    fetchWatchlist();
  }, [id]);

  // Cancel the previous request and ignore stale results when the query changes.
  useEffect(() => {
    if (!debouncedSearchQuery || searchTerm !== debouncedSearchQuery) {
      setSearchResults(null);
      setSearchError(null);
      setIsSearching(false);
      return undefined;
    }

    const controller = new AbortController();
    setSearchResults(null);
    setSearchError(null);
    setIsSearching(true);

    searchMovies(debouncedSearchQuery, { signal: controller.signal, page: searchPage })
      .then((data) => {
        if (!controller.signal.aborted) {
          setSearchResults(data.movies);
          setSearchTotalPages(data.totalPages);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setSearchError(err?.msg || err?.message || "Search failed. Please try again.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsSearching(false);
      });

    return () => controller.abort();
  }, [debouncedSearchQuery, searchTerm, searchPage, searchAttempt]);

  const hasCurrentSearch = searchTerm === debouncedSearchQuery;

  const handleAddMovie = async (movie) => {
    const isAlreadyAdded = watchlist.movies.some(
      (watchlistMovie) => String(watchlistMovie.movieId) === String(movie.id)
    );
    if (isAlreadyAdded || movieChangeInProgress.current) return;

    movieChangeInProgress.current = true;
    setMovieChange({ id: String(movie.id), action: "add" });
    try {
      const movieData = {
        movieId: movie.id,
        movieTitle: movie.title,
        posterPath: movie.posterPath,
      };
      const updatedMoviesList = await addMovieToWatchlist(id, movieData);
      setWatchlist((prev) => ({
        ...prev,
        movies: updatedMoviesList,
      }));
      setFeedback({
        type: "success",
        message: `Added “${movie.title}” to your list.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err?.msg || err?.message || "Failed to add movie. Please try again.",
      });
    } finally {
      movieChangeInProgress.current = false;
      setMovieChange(null);
    }
  };

  const handleRemoveMovie = async (movieToRemove) => {
    if (movieChangeInProgress.current) return;

    movieChangeInProgress.current = true;
    setMovieChange({ id: String(movieToRemove.movieId), action: "remove" });
    try {
      await removeMovieFromWatchlist(id, movieToRemove.movieId);
      setWatchlist((prev) => ({
        ...prev,
        movies: prev.movies.filter((movie) => movie.movieId !== movieToRemove.movieId),
      }));
      setFeedback({
        type: "success",
        message: `Removed “${movieToRemove.movieTitle}” from your list.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err?.msg || err?.message || "Failed to remove movie. Please try again.",
      });
    } finally {
      movieChangeInProgress.current = false;
      setMovieChange(null);
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <Loader />
      </div>
    );
  if (error) return <div className="flex justify-center items-center min-h-[50vh] text-error">{error}</div>;

  return (
    <div className="flex justify-center items-start pt-8 min-h-[80vh]">
      <Card className="w-full max-w-[1000px] py-8 px-12 max-md:py-6 max-md:px-4">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-text-primary no-underline mb-8 transition-colors hover:text-text-headings">
          <FiArrowLeft /> Back to Dashboard
        </Link>
        <h1 className="font-netflix text-7xl max-md:text-4xl font-bold text-text-headings mb-12 max-md:mb-8 text-center tracking-wide">{watchlist.name}</h1>

        {watchlist.description && (
          <p className="text-text-primary text-lg text-center max-w-[600px] mx-auto -mt-8 mb-12 opacity-80 leading-relaxed">
            {watchlist.description}
          </p>
        )}

        <div className="mb-16 relative flex items-center gap-4">
          <div className="relative w-full">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-text-primary opacity-50 text-xl pointer-events-none z-10" />
            <Input
              type="text"
              name="movie-search"
              aria-label="Search movies"
              value={searchQuery}
              onChange={(e) => {
                const nextQuery = e.target.value;
                if (nextQuery.trim() !== searchTerm) {
                  setSearchPage(1);
                  setSearchTotalPages(null);
                }
                setSearchQuery(nextQuery);
              }}
              placeholder="Search for a movie to add..."
              className="!mb-0"
              style={{ paddingLeft: "3rem" }}
            />
          </div>
          {isSearching && <Loader />}
        </div>

        {hasCurrentSearch && searchError && (
          <div className="mb-8 text-center">
            <p className="text-error" role="alert">{searchError}</p>
            <button type="button" className="mt-2 underline" onClick={() => setSearchAttempt((attempt) => attempt + 1)}>
              Try again
            </button>
          </div>
        )}

        {hasCurrentSearch && searchResults?.length === 0 && (
          <p className="mb-8 text-center" role="status">No movies found.</p>
        )}

        {hasCurrentSearch && Boolean(searchResults?.length) && (
          <>
            <h2 className="text-2xl max-md:text-xl font-medium text-text-headings mb-8 pb-4 border-b border-glass-border">Search Results</h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] max-md:grid-cols-[repeat(auto-fill,minmax(100px,1fr))] gap-6 max-md:gap-4 mb-12 pb-8 border-b border-glass-border">
              {searchResults.map((movie) => {
                const isAdded = watchlist.movies.some(
                  (watchlistMovie) => String(watchlistMovie.movieId) === String(movie.id)
                );
                const isAdding = movieChange?.action === "add" && movieChange.id === String(movie.id);

                return (
                  <div key={movie.id} className="relative rounded-lg overflow-hidden transition-all duration-300 cursor-pointer hover:scale-105 hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] group">
                    <MoviePoster
                      path={movie.posterPath}
                      title={movie.title}
                      className="w-full aspect-[2/3] object-cover"
                    />
                    <div className="absolute bottom-0 left-0 right-0 py-4 px-2 bg-gradient-to-t from-black/95 via-black/50 to-transparent flex justify-between items-end opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 [@media(any-pointer:coarse)]:opacity-100">
                      <h3 className="text-white text-sm font-medium m-0 leading-tight">{movie.title}</h3>
                      <button
                        type="button"
                        aria-label={isAdded ? `${movie.title} is already in this list` : `Add ${movie.title} to this list`}
                        aria-busy={isAdding}
                        disabled={isAdded || Boolean(movieChange)}
                        className={`min-h-11 min-w-11 inline-flex items-center justify-center rounded-full border border-white/40 bg-black/40 text-2xl cursor-pointer transition-all shrink-0 ml-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-default ${isAdded ? "text-[#4ade80]" : "text-white/80 hover:text-[#4ade80] hover:scale-110"}`}
                        onClick={() => handleAddMovie(movie)}
                      >
                        {isAdding ? <FiLoader className="animate-spin" aria-hidden="true" /> : isAdded ? <FiCheckCircle aria-hidden="true" /> : <FiPlusCircle aria-hidden="true" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {hasCurrentSearch && (searchPage > 1 || searchTotalPages > 1) && (
          <nav aria-label="Movie search pages" className="mb-8 flex items-center justify-center gap-4">
            <button type="button" disabled={isSearching || searchPage === 1} onClick={() => setSearchPage(searchPage - 1)} className="rounded-lg border border-glass-border px-3 py-2 disabled:opacity-40">
              Previous
            </button>
            <span>Page {searchPage}</span>
            <button type="button" disabled={isSearching || searchPage >= searchTotalPages} onClick={() => setSearchPage(searchPage + 1)} className="rounded-lg border border-glass-border px-3 py-2 disabled:opacity-40">
              Next
            </button>
          </nav>
        )}

        <h2 className="text-2xl max-md:text-xl font-medium text-text-headings mb-8 pb-4 border-b border-glass-border">Movies in this list</h2>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] max-md:grid-cols-[repeat(auto-fill,minmax(100px,1fr))] gap-6 max-md:gap-4">
          {watchlist.movies.length > 0 ? (
            watchlist.movies.map((movie, index) => (
              <motion.div
                key={movie._id}
                className="relative rounded-lg overflow-hidden transition-all duration-300 cursor-pointer hover:scale-105 hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] group"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}>
                <MoviePoster
                  path={movie.posterPath}
                  title={movie.movieTitle}
                  className="w-full aspect-[2/3] object-cover"
                />
                <div className="absolute bottom-0 left-0 right-0 py-4 px-2 bg-gradient-to-t from-black/95 via-black/50 to-transparent flex justify-between items-end opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 [@media(any-pointer:coarse)]:opacity-100">
                  <h3 className="text-white text-sm font-medium m-0 leading-tight">{movie.movieTitle}</h3>
                  <button
                    type="button"
                    aria-label={`Remove ${movie.movieTitle} from this list`}
                    disabled={Boolean(movieChange)}
                    aria-busy={movieChange?.action === "remove" && movieChange.id === String(movie.movieId)}
                    className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-full border border-white/40 bg-black/40 text-2xl text-white/80 cursor-pointer transition-all shrink-0 ml-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white hover:text-[#f87171] hover:scale-110 disabled:opacity-50"
                    onClick={() => handleRemoveMovie(movie)}
                  >
                    <FiMinusCircle aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            ))
          ) : (
            <p className="col-span-full text-center py-16 text-text-primary opacity-70">
              This watchlist is empty. Use the search bar above to add some movies!
            </p>
          )}
        </div>
      </Card>

      {feedback && (
        createPortal(
          <div
            className={`fixed left-1/2 z-[1100] flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-3 rounded-xl border bg-black/90 px-4 py-3 text-sm shadow-xl backdrop-blur-md ${feedback.type === "success" ? "border-[#4ade80]/50 text-white" : "border-[#f87171]/50 text-white"}`}
            style={{ bottom: "calc(1rem + env(safe-area-inset-bottom))" }}
            role={feedback.type === "success" ? "status" : "alert"}
            aria-atomic="true"
          >
            {feedback.type === "success" ? (
              <FiCheckCircle className="shrink-0 text-[#4ade80]" aria-hidden="true" />
            ) : (
              <FiAlertCircle className="shrink-0 text-[#f87171]" aria-hidden="true" />
            )}
            <span className="break-words">{feedback.message}</span>
          </div>,
          document.body
        )
      )}
    </div>
  );
};

export default WatchlistDetailPage;
