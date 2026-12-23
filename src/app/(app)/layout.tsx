export const dynamic = 'force-dynamic';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <aside className="flex w-64 flex-col border-r border-slate-800 bg-slate-900 p-5">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight">
            <span className="text-white">SKU</span>
            <span className="text-orange-500">veliq</span>
          </h1>
          <p className="text-xs text-slate-400">Value Intelligence</p>
        </div>

        <nav className="flex-1 space-y-2 text-sm font-medium">
          <Link
            href="/dashboard"
            className="block rounded-lg px-3 py-2 text-slate-200 transition hover:bg-slate-800 hover:text-white"
          >
            Dashboard
          </Link>
          <Link
            href="/upload"
            className="block rounded-lg px-3 py-2 text-slate-200 transition hover:bg-slate-800 hover:text-white"
          >
            Upload CSV
          </Link>
        </nav>

        <div className="border-t border-slate-800 pt-4 text-xs text-slate-400">
          <p className="truncate">{user.email}</p>
          <Link
            href="/login"
            className="mt-2 inline-block text-orange-400 hover:underline"
          >
            Switch Account
          </Link>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-8">{children}</main>
    </div>
  );
}
