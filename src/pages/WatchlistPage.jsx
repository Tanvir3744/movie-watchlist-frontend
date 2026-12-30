import { Navigate } from "react-router";
import MovieCard from "../components/MovieCard/MovieCard";
import Loading from "../components/Loading/Loading.jsx";
import { useAuth } from "../context/authContext";
import { useWatchlist } from "../context/watchlistContext";
import styles from "./HomePage.module.css"; // same grid + message styles as Home

function WatchlistPage() {
  const { user, checking } = useAuth();
  const { items, loading, toggleSave } = useWatchlist();

  // Still asking the server who is logged in
  if (checking) return <Loading variant="spinner" label="Checking your session" />;

  // Not logged in → login page, then back here afterwards
  if (!user) return <Navigate to="/login" state={{ from: "/watchlist" }} replace />;

  if (loading) return <Loading count={4} label="Loading your watchlist" />;

  if (items.length === 0) {
    return <p className={styles.message}>Your watchlist is empty. Save a film from the Home page.</p>;
  }

  return (
    <div className={styles.grid}>
      {items.map((item) => (
        <MovieCard
          key={item.id}
          movie={item.movie}
          isSaved
          onToggleSave={() => toggleSave(item.movie)}
        />
      ))}
    </div>
  );
}

export default WatchlistPage;
