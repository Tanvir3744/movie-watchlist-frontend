import { useEffect, useState } from "react";
import MovieCard from "../components/MovieCard/MovieCard";
import HeroSpotlight from "../components/HeroSpotlight/HeroSpotlight.jsx";
import { getAllMovies } from "../services/movieService.js";
import Loading from "../components/Loading/Loading.jsx";
import styles from "./HomePage.module.css";



function HomePage() {
  const [ movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  return (
    <>
      {/* Pulled up under the fixed, transparent Navbar */}
      <div className={styles.hero}>
        <HeroSpotlight movies={movies.slice(0, 5)} />
      </div>

      <div className={styles.grid}>
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </>
  );
}

export default HomePage;
