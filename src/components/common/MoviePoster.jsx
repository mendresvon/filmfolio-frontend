import React, { useState } from "react";
import { FiFilm } from "react-icons/fi";

const MoviePoster = ({ path, title, className }) => {
  const [failedPath, setFailedPath] = useState(null);

  if (!path || failedPath === path) {
    return (
      <div
        className={`${className} flex items-center justify-center bg-white/10 text-white/60`}
        role="img"
        aria-label={`${title} (no poster)`}
      >
        <FiFilm className="text-2xl" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={`https://image.tmdb.org/t/p/w500${path}`}
      alt={title}
      className={className}
      loading="lazy"
      onError={() => setFailedPath(path)}
    />
  );
};

export default MoviePoster;
