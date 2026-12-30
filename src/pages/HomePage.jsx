import { useEffect, useState } from "react";
import GenreTabs from "../components/GenreTabs/GenreTabs.jsx";
import MovieCard from "../components/MovieCard/MovieCard";
import HeroSpotlight from "../components/HeroSpotlight/HeroSpotlight.jsx";
import { getAllMovies } from "../services/movieService.js";
import Loading from "../components/Loading/Loading.jsx";
import { useWatchlist } from "../context/watchlistContext";
import styles from "./HomePage.module.css";



function HomePage() {
  const [ movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedGenre, setSelectedGenre] = useState("All");
  const { savedIds, toggleSave } = useWatchlist();

  useEffect(()=> {
     getAllMovies()
      .then(setMovies)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  },[]);


  if (loading) {
    return <Loading count={12}/>
  };

  if (error) return <p className={styles.message}>Error: {error}</p>;
  if (movies.length === 0) return <p className={styles.message}>No movies found.</p>;

  const visibleMovies =
    selectedGenre === "All"
      ? movies
      : movies.filter((movie) => movie.genres?.includes(selectedGenre));

  return (
    <>
      {/* Pulled up under the fixed, transparent Navbar */}
      <div className={styles.hero}>
        <HeroSpotlight
          movies={movies.slice(0, 5)}
          savedIds={savedIds}
          // The hero gives back an id; toggleSave needs the whole movie
          onToggleSave={(id) => toggleSave(movies.find((m) => m.id === id))}
        />
      </div>

      {/* id="genres" is where the Navbar / Footer "Genres" links scroll to */}
      <section id="genres" aria-labelledby="browse-heading" className={styles.browse}>
        <div className={styles.browseHeader}>
          <p className={styles.eyebrow}>The Catalogue</p>
          <h2 id="browse-heading" className={styles.heading}>Browse by Genre</h2>
          <div className={styles.tabs}>
            <GenreTabs
              movies={movies}
              selected={selectedGenre}
              onSelect={setSelectedGenre}
              label="Filter films by genre"
            />
          </div>
        </div>

      <div className={styles.grid}>
        {visibleMovies.map((movie) => (
          <MovieCard
            key={movie.id}
            movie={movie}
            isSaved={savedIds.has(movie.id)}
            onToggleSave={() => toggleSave(movie)}
          />
        ))}
      </div>
      </section>
    </>
  );
}

export default HomePage;
