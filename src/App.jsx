import { Outlet, useLocation } from "react-router";
import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";
import { useWatchlist } from "./context/watchlistContext";


const FULL_SCREEN_PAGES = ["/login", "/register"];

function App() {
  const { pathname } = useLocation();
  const { count } = useWatchlist(); // works because App is inside WatchlistProvider

  if (FULL_SCREEN_PAGES.includes(pathname)) {
    return <Outlet />;
  }

  return (
    // Column layout: main grows, so the footer stays at the bottom on short pages
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Navbar watchlistCount={count} />
      <main style={{ flex: 1, paddingTop: 64 }}>
        <Outlet />
      </main>
      <Footer watchlistCount={count} />
    </div>
  );
}

export default App;
