export default function Header() {
  return (
    <header className="border-b">
      <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
        <h1 className="text-3xl font-serif font-bold tracking-tight">Aeon</h1>

        <nav className="hidden md:flex gap-8 text-sm font-medium">
          <a className="hover:underline" href="#">
            Philosophy
          </a>
          <a className="hover:underline" href="#">
            Science
          </a>
          <a className="hover:underline" href="#">
            Psychology
          </a>
          <a className="hover:underline" href="#">
            Society
          </a>
          <a className="hover:underline" href="#">
            Culture
          </a>
        </nav>
      </div>
    </header>
  );
}
