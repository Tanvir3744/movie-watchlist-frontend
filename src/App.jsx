import { Outlet, useLocation } from "react-router";
import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";


const FULL_SCREEN_PAGES = ["/login", "/register"];

function App() {
  const { pathname } = useLocation();

  if (FULL_SCREEN_PAGES.includes(pathname)) {
    return <Outlet />;
  }

  return (
    // Column layout: main grows, so the footer stays at the bottom on short pages
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Navbar />
      <main style={{ flex: 1, paddingTop: 64 }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default App;
