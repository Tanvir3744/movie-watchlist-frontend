
export async function getAllMovies () {
    // Relative URL: Vite's proxy (vite.config.js) forwards /api to the backend.
    // The full Vercel URL is blocked by the browser (the backend has no CORS headers).
    const res = await fetch("/api/movies?limit=100");

    if(!res.ok){
       throw new Error(`Failed to load movies (${res.status})`);
    };

    const movie = await res.json();
    return movie.data;
}