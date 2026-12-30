import { Fragment } from "react";
import { Play, Trash2 } from "lucide-react";
import FilmPoster from "../FilmPoster/FilmPoster.jsx";
import styles from "./WatchlistCard.module.css";

function formatRuntime(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
}


function WatchlistCard({ movie, onRemove, onOpen }) {
  const { id, title, description, posterUrl, releaseDate, runtime, genres = [] } = movie;
  const year = releaseDate ? new Date(releaseDate).getUTCFullYear() : null;

  // FilmPoster's field names
  const posterMovie = { id, title, year, posterImage: posterUrl };

  // e.g. "Drama · 2019 · 2h 12m" (skips whatever is missing)
  const meta = [genres[0], year, runtime ? formatRuntime(runtime) : null].filter(Boolean);

  return (
    <article className={styles.card}>
      <button
        type="button"
        onClick={() => onOpen?.(movie, false)}
        aria-label={`Open ${title}`}
        className={styles.posterButton}
      >
        <FilmPoster
          movie={posterMovie}
          variant="poster"
          showPlateTitle={!posterUrl}
          className={styles.poster}
        />
      </button>

      <div className={styles.body}>
        <div>
          <p className={styles.meta}>
            {meta.map((part, i) => (
              <Fragment key={i}>
                {i > 0 && <span aria-hidden="true">·</span>}
                <span className={part === genres[0] ? styles.genre : styles.number}>{part}</span>
              </Fragment>
            ))}
          </p>

          <button
            type="button"
            onClick={() => onOpen?.(movie, false)}
            className={styles.titleButton}
          >
            {title}
          </button>

          {movie.director && <p className={styles.credit}>Directed by {movie.director}</p>}

          {description && <p className={styles.logline}>{description}</p>}
        </div>

        <div className={styles.footer}>
          <div className={styles.mainActions}>
            <button
              type="button"
              onClick={() => onOpen?.(movie, true)}
              className={`${styles.action} ${styles.preview}`}
            >
              <Play className={styles.playIcon} aria-hidden="true" />
              <span>Preview</span>
            </button>
            <button
              type="button"
              onClick={() => onOpen?.(movie, false)}
              className={`${styles.action} ${styles.details}`}
            >
              Details
            </button>
          </div>

          <button
            type="button"
            onClick={() => onRemove?.(movie)}
            aria-label={`Remove ${title} from watchlist`}
            className={`${styles.action} ${styles.remove}`}
          >
            <Trash2 className={styles.trashIcon} aria-hidden="true" />
            <span>Remove</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export default WatchlistCard;
