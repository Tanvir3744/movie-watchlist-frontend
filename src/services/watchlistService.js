import { request } from "./api";

export const getWatchlist = async () => (await request("/watchlist/get-watchlist")).data;


// The deployed backend's validator requires userId and status in the body.
// (A newer backend ignores them and takes the user from the session instead.)
export const addToWatchlist = async (movieId, userId) => (
    await request("/watchlist/create-watchlist", {
      method: "POST",
      body: { movieId, userId, status: "PLANNED" },
    })
  ).data;

export const removeFromWatchlist = async (itemId) => request(`/watchlist/delete-watchlist/${itemId}`, { method: "DELETE" });
