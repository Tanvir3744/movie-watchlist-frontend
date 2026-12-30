import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { WatchlistContext } from "./watchlistContext";
import { useAuth } from "./authContext";
import * as watchlistService from "../services/watchlistService";

const EMPTY = [];

function WatchlistProvider({ children }) {
  const { user, checking } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [data, setData] = useState({ userId: null, items: EMPTY });

  const items = user && data.userId === user.id ? data.items : EMPTY;
  const loading = Boolean(user) && data.userId !== user.id;

  const setItems = (next) =>
    setData((current) => ({
      ...current,
      items: typeof next === "function" ? next(current.items) : next,
    }));

  const pending = useRef(new Set());

  useEffect(() => {
    if (!user) return; // logged out: `items` above is already empty
    let cancelled = false; // ignore the answer if the user changed meanwhile
    watchlistService
      .getWatchlist()
      .then((list) => !cancelled && setData({ userId: user.id, items: list }))
      .catch(() => !cancelled && setData({ userId: user.id, items: EMPTY }));
    return () => {
      cancelled = true;
    };
  }, [user]);

  const savedIds = useMemo(() => new Set(items.map((item) => item.movieId)), [items]);
  const itemIdByMovieId = useMemo(
    () => new Map(items.map((item) => [item.movieId, item.id])),
    [items]
  );

  const goToLogin = () => navigate("/login", { state: { from: location.pathname } });

  const toggleSave = async (movie) => {
    if (!movie || checking) return; // still asking /me → wait
    if (!user) {
      goToLogin();
      return;
    }
    if (pending.current.has(movie.id)) return;
    pending.current.add(movie.id);

    const previous = items; // kept so we can undo

    try {
      if (savedIds.has(movie.id)) {
        const itemId = itemIdByMovieId.get(movie.id);
        setItems((current) => current.filter((item) => item.movieId !== movie.id));
        await watchlistService.removeFromWatchlist(itemId);
      } else {
        setItems((current) => [{ id: `temp-${movie.id}`, movieId: movie.id, movie }, ...current]);
        const created = await watchlistService.addToWatchlist(movie.id, user.id);
        setItems((current) =>
          current.map((item) => (item.movieId === movie.id ? { ...created, movie } : item))
        );
      }
    } catch (err) {
      if (err.status === 409) return; // already in the watchlist on the server: keep the ✓
      setItems(previous);
      if (err.status === 401) goToLogin(); 
    } finally {
      pending.current.delete(movie.id);
    }
  };

  const value = { items, savedIds, loading, toggleSave, count: items.length };

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>;
}

export default WatchlistProvider;
