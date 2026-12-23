import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Navbar */}
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-2xl font-bold tracking-tight">
            <span className="text-white">SKU</span>
            <span className="text-orange-500">veliq</span>
          </Link>
          <div className="flex items-center gap-4 text-sm font-medium">
            <a href="#features" className="text-slate-300 hover:text-white">
              Features
            </a>
            <a href="#pricing" className="text-slate-300 hover:text-white">
              Pricing
            </a>
            <Link
              href="/login"
              className="rounded-lg border border-slate-700 px-4 py-2 text-slate-200 transition hover:border-slate-500 hover:text-white"
            >
              Sign In
            </Link>
            <Link
              href="/login"
              className="rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white transition hover:bg-orange-600"
            >
              Start Free Trial
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-5xl px-6 py-20 text-center">
        <div className="mb-6 inline-block rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-1 text-xs font-medium text-orange-400">
          SKU + Value + Intelligence for D2C &amp; Quick-Commerce
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
          Stop losing margin to <br />
          <span className="text-orange-500">dead &amp; near-expiry stock.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base text-slate-400 sm:text-lg">
          Upload your dark-store inventory CSV and instantly spot batches within 45 days
          of expiry or SKUs with no sales for 30+ days—before they turn into write-offs.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/login"
            className="rounded-xl bg-orange-500 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:bg-orange-600"
          >
            Start 14-Day Free Trial
          </Link>
          <a
            href="#features"
            className="rounded-xl border border-slate-700 px-7 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
          >
            See How It Works
          </a>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-lg font-semibold text-white">1. Upload Any CSV</h3>
            <p className="mt-2 text-sm text-slate-400">
              Drop in your Blinkit, Zepto, Instamart, or warehouse stock sheet. No ERP
              integration required to get started.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-lg font-semibold text-white">2. Auto-Flag Risk</h3>
            <p className="mt-2 text-sm text-slate-400">
              Every batch is automatically tagged as Expired, Near-Expiry (&le;45 days),
              Dead (&ge;30 days idle), or Healthy with exact ₹ risk value.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-lg font-semibold text-white">3. Clear Before Write-Off</h3>
            <p className="mt-2 text-sm text-slate-400">
              Prioritize high-value batches by city and dark store so your ops team can
              bundle, discount, or liquidate on time.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-5xl px-6 py-16 text-center">
        <h2 className="text-3xl font-bold text-white">Simple Monthly Pricing</h2>
        <p className="mt-2 text-sm text-slate-400">
          Every brand gets its own isolated workspace. Start with a 14-day free trial.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-left">
            <h3 className="text-lg font-semibold text-white">Starter</h3>
            <p className="mt-2 text-3xl font-bold text-white">
              &#8377;2,999 <span className="text-sm font-normal text-slate-400">/ month</span>
            </p>
            <ul className="mt-6 space-y-2 text-sm text-slate-300">
              <li>&bull; Up to 1,000 SKUs tracked</li>
              <li>&bull; Unlimited CSV uploads</li>
              <li>&bull; Near-expiry &amp; dead SKU auto-flagging</li>
            </ul>
            <Link
              href="/login"
              className="mt-8 block rounded-lg border border-slate-700 py-2.5 text-center text-sm font-semibold text-white transition hover:border-orange-500"
            >
              Start Free Trial
            </Link>
          </div>
          <div className="rounded-2xl border border-orange-500/60 bg-slate-900 p-8 text-left shadow-lg shadow-orange-500/10">
            <h3 className="text-lg font-semibold text-orange-400">Growth</h3>
            <p className="mt-2 text-3xl font-bold text-white">
              &#8377;7,999 <span className="text-sm font-normal text-slate-400">/ month</span>
            </p>
            <ul className="mt-6 space-y-2 text-sm text-slate-300">
              <li>&bull; Unlimited SKUs &amp; dark stores</li>
              <li>&bull; City-wise risk breakdown &amp; analytics</li>
              <li>&bull; Team access &amp; export manifests</li>
            </ul>
            <Link
              href="/login"
              className="mt-8 block rounded-lg bg-orange-500 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-orange-600"
            >
              Start Free Trial
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-800 py-8 text-center text-xs text-slate-500">
        &copy; 2026 Skuveliq. SKU Value Intelligence.
      </footer>
    </div>
  );
}
