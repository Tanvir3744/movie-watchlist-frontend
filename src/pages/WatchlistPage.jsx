import { useState } from "react";
import { Link, Navigate } from "react-router";
import { ArrowLeft } from "lucide-react";
import GenreTabs from "../components/GenreTabs/GenreTabs.jsx";
import WatchlistCard from "../components/WatchlistCard/WatchlistCard.jsx";
import Loading from "../components/Loading/Loading.jsx";
import { useAuth } from "../context/authContext";
import { useWatchlist } from "../context/watchlistContext";
import styles from "./WatchlistPage.module.css";

// 754 → "12h 34m"
function formatTotal(minutes) {
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}

function WatchlistPage() {
  const { user, checking } = useAuth();
  const { items, loading, toggleSave } = useWatchlist();
  const [selectedGenre, setSelectedGenre] = useState("All");

  // Still asking the server who is logged in
  if (checking) return <Loading variant="spinner" label="Checking your session" />;
  
  // Not logged in → login page, then back here afterwards
  if (!user) return <Navigate to="/login" state={{ from: "/watchlist" }} replace />;

  if (loading) return <Loading count={10} label="Loading your watchlist" />;

  const savedMovies = items.map((item) => item.movie);

  // If the last film of the chosen genre was removed, fall back to "All"
  const activeGenre = savedMovies.some((m) => m.genres?.includes(selectedGenre))
    ? selectedGenre
    : "All";

  const visibleItems =
    activeGenre === "All"
      ? items
      : items.filter((item) => item.movie.genres?.includes(activeGenre));

  // Tabs only help when the saved films span more than one genre
  const showTabs = new Set(savedMovies.flatMap((m) => m.genres ?? [])).size > 1;

  const totalMinutes = items.reduce((sum, item) => sum + (item.movie?.runtime ?? 0), 0);

  console.log(totalMinutes)

  return (
    <div className={styles.page}>
      <Link to="/" className={styles.back}>
        <ArrowLeft size={14} aria-hidden="true" />
        Back to Home
      </Link>

      <header className={styles.header}>
        <p className={styles.eyebrow}>Personal Queue</p>
        {user.username && <p className={styles.greeting}>Hi, {user.username}</p>}
        <h1 className={styles.title}>Your Watchlist</h1>
        {items.length > 0 && (
          <p className={styles.summary}>
            {items.length} saved {items.length === 1 ? "film" : "films"}
            {totalMinutes > 0 && ` · ${formatTotal(totalMinutes)} total runtime`}
          </p>
        )}
      </header>

      {items.length === 0 ? (
        <div className={styles.empty}>
          <h2 className={styles.emptyTitle}>No films saved yet</h2>
          <p className={styles.emptyText}>
            Tap the bookmark on any film to keep it here for later.
          </p>
          <Link to="/" className={styles.emptyButton}>
            Browse films
          </Link>
        </div>
      ) : (
        <>
          {showTabs && (
            <div className={styles.tabs}>
              <GenreTabs
                movies={savedMovies}
                selected={activeGenre}
                onSelect={setSelectedGenre}
                label="Filter watchlist by genre"
              />
            </div>
          )}

          <div className={styles.grid}>
          {visibleItems.map((item) => (
            <WatchlistCard
              key={item.id}
              movie={item.movie}
              // toggleSave on a saved movie deletes it (by watchlist item id):
              // the card disappears at once and comes back if the request fails.
              onRemove={() => toggleSave(item.movie)}
            />
          ))}
          </div>
        </>
      )}
    </div>
  );
}

export default WatchlistPage;
