"use client";

/** Shown when a whole section cannot load, for example while the backend is being restarted. */
export default function ErrorPage() {
  return (
    <main className="container page">
      <h1 className="display page-title">We’ll be right back</h1>
      <p>The store didn’t load. Please try again in a moment.</p>
      <button type="button" className="button" onClick={() => window.location.reload()}>Try again</button>
    </main>
  );
}
