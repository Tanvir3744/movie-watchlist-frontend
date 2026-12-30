import { createBrowserRouter } from "react-router";
import App from "./App.jsx";
import AuthProvider from "./context/authProvider.jsx";
import WatchlistProvider from "./context/watchlistProvider.jsx";
import HomePage from "./pages/HomePage.jsx";
import WatchlistPage from "./pages/WatchlistPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

export const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <AuthProvider>
        {/* Inside AuthProvider: the watchlist needs to know the user */}
        <WatchlistProvider>
          <App />
        </WatchlistProvider>
      </AuthProvider>
    ),
    children: [
      { index: true, element: <HomePage /> },
      { path: "watchlist", element: <WatchlistPage /> },
      { path: "login", element: <LoginPage /> },
      { path: "register", element: <RegisterPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
