
export async function getAllMovies () {
    const res = await fetch("/api/movies?limit=100");

    if(!res.ok){
       throw new Error(`Failed to load movies (${res.status})`);
    };

    const movie = await res.json();
    return movie.data;
}