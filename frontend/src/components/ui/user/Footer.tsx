export default function Footer() {
  return (
    <footer className="mt-24 border-t">
      <div className="mx-auto max-w-7xl px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-12 gap-x-10 text-sm text-zinc-600">
        {/* LEFT LINKS */}
        <div className="lg:col-span-7 grid grid-cols-2 md:grid-cols-3">
          <a href="#" className="hover:underline">
            Essays
          </a>
          <a href="#" className="hover:underline">
            About
          </a>
          <a href="#" className="hover:underline">
            RSS Feed
          </a>

          <a href="#" className="hover:underline">
            Videos
          </a>
          <a href="#" className="hover:underline">
            Contact
          </a>
          <a href="#" className="hover:underline">
            Donate
          </a>

          <a href="#" className="hover:underline">
            Support
          </a>
          <a href="#" className="hover:underline">
            Community Guidelines
          </a>
        </div>

        {/* RIGHT NEWSLETTER */}
        <div className="lg:col-span-5">
          <h3 className="text-xl font-serif font-semibold text-zinc-900">
            Sign up to our newsletter
          </h3>

          <p className="mt-2 text-sm">Updates on everything new at Aeon.</p>

          <input
            type="email"
            placeholder="Your email address"
            className="mt-4 w-full border px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-zinc-400"
          />

          <div className="mt-4 flex items-center gap-6 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" className="h-4 w-4" />
              Daily
            </label>

            <label className="flex items-center gap-2">
              <input type="checkbox" className="h-4 w-4" />
              Weekly
            </label>
          </div>

          <button className="mt-6 inline-flex items-center gap-2 bg-red-700 px-6 py-3 text-white font-medium hover:bg-red-800">
            Subscribe →
          </button>

          <p className="mt-4 text-xs">
            See our{" "}
            <a href="#" className="underline">
              newsletter privacy policy
            </a>
            .
          </p>
        </div>
      </div>

      {/* BOTTOM LEGAL */}
      <div className="border-t">
        <div className="mx-auto max-w-7xl px-6 py-6 text-xs text-zinc-500 space-y-2">
          <p>
            © Aeon Media Group Ltd. 2012–2026.{" "}
            <a href="#" className="underline">
              Privacy Policy
            </a>
            .{" "}
            <a href="#" className="underline">
              Terms of Use
            </a>
            .
          </p>
          <p>
            Aeon is published by registered charity Aeon Media Group Ltd in
            association with Aeon America, a 501(c)(3) charity.
          </p>
        </div>
      </div>
    </footer>
  );
}
