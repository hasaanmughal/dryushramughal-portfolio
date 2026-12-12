"use client";
import Link from "next/link";
export default function PublicError({ reset }: { reset: () => void }) {
  return (
    <main id="main-content" className="container page-main">
      <div className="page-intro">
        <span className="eyebrow">A brief interruption</span>
        <h1>Let’s try that again.</h1>
        <p>We couldn’t load this page. Please try again in a moment.</p>
      </div>
      <div className="form-actions">
        <button onClick={reset}>Try again</button>
        <Link className="button button-outline" href="/">
          Back to home
        </Link>
      </div>
    </main>
  );
}
