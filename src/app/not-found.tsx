import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main">
      <h1>This page does not exist.</h1>
      <p>The link may be old, or the address may have a typo.</p>
      <Link href="/">Go to the home page</Link>
    </main>
  );
}
