import styles from "./GenreTabs.module.css";


function GenreTabs({ movies, selected, onSelect, label = "Filter by genre" }) {
  const counts = {};
  for (const movie of movies) {
    for (const genre of movie.genres ?? []) {
      counts[genre] = (counts[genre] ?? 0) + 1;
    }
  }

  const genres = Object.keys(counts).sort(
    (a, b) => counts[b] - counts[a] || a.localeCompare(b),
  );
  const tabs = [{ name: "All", count: movies.length }, ...genres.map((g) => ({ name: g, count: counts[g] }))];

  return (
    <div role="group" aria-label={label} className={styles.tabs}>
      {tabs.map(({ name, count }) => {
        const active = name === selected;
        return (
          <button
            key={name}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(name)}
            className={`${styles.tab} ${active ? styles.active : ""}`}
          >
            <span>{name}</span>
            <span className={styles.count}>{count}</span>
          </button>
        );
      })}
    </div>
  );
}

export default GenreTabs;
