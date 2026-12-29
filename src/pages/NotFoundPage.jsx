import { Link } from "react-router";

function NotFoundPage() {
  return (
    <>
      <h1>Page not found</h1>
      <Link to="/">Go home</Link>
    </>
  );
}

export default NotFoundPage;
