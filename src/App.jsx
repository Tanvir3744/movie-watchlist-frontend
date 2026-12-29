import { Outlet, useLocation } from "react-router";
import Navbar from "./components/Navbar/Navbar";


const FULL_SCREEN_PAGES = ["/login", "/register"];

function App() {
  const { pathname } = useLocation();

  if (FULL_SCREEN_PAGES.includes(pathname)) {
    return <Outlet />;
  }

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: 64 }}>
        <Outlet />
      </main>
    </>
  );
}

export default App;
