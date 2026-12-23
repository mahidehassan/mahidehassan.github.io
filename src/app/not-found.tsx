import type { Metadata } from "next";
import { Header } from "@/components/Header";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="wrap missing">
        <h1>There’s nothing in this cup.</h1>
        <p>This page doesn’t exist. The link may be old, or the address may have a typo.</p>
        <a className="button main" href="/">Go to the home page</a>
      </main>
    </>
  );
}
