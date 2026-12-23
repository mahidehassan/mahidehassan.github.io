import { Nav } from "./Nav";

export function Header() {
  return (
    <header className="header">
      <div className="wrap">
        <a className="name" href="/">Mahide<span className="full"> Hassan</span></a>
        <Nav />
      </div>
    </header>
  );
}
