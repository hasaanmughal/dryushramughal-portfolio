import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main-content" className="not-found">
      <span className="eyebrow">404 · Page not found</span>
      <h1>A different direction.</h1>
      <p>This page may have moved or is not available.</p>
      <Link className="button" href="/">
        Back to the portfolio
      </Link>
    </main>
  );
}
