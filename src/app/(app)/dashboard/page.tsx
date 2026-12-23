'use client';
export const instant = false;

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

type BatchRow = {
  id: string;
  batch_no: string;
  quantity: number;
  expiry_date: string;
  last_sold_date: string | null;
  status: string;
  risk_value: number;
  stores: { name: string; city: string } | null;
  skus: { sku_code: string; name: string } | null;
};

export default function DashboardPage() {
  const supabase = createClient();
  const [batches, setBatches] = useState<BatchRow[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      const { data, error } = await supabase
        .from('inventory_batches')
        .select(
          'id, batch_no, quantity, expiry_date, last_sold_date, status, risk_value, stores(name, city), skus(sku_code, name)'
        )
        .order('risk_value', { ascending: false });

      if (error) {
        setError(error.message);
      } else {
        setBatches((data as unknown as BatchRow[]) || []);
      }
      setLoading(false);
    }
    load();
  }, [supabase]);

  const atRisk = batches.filter((b) => b.status !== 'healthy');
  const totalRiskValue = atRisk.reduce((sum, b) => sum + Number(b.risk_value || 0), 0);
  const nearExpiryUnits = batches
    .filter((b) => b.status === 'near_expiry')
    .reduce((sum, b) => sum + Number(b.quantity || 0), 0);
  const deadUnits = batches
    .filter((b) => b.status === 'dead')
    .reduce((sum, b) => sum + Number(b.quantity || 0), 0);

  const cityMap: Record<string, number> = {};
  for (const b of atRisk) {
    const city = b.stores?.city || 'Unknown';
    cityMap[city] = (cityMap[city] || 0) + Number(b.risk_value || 0);
  }
  const chartData = Object.entries(cityMap).map(([city, value]) => ({
    city,
    value,
  }));

  const filtered =
    filter === 'all' ? batches : batches.filter((b) => b.status === filter);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Risk Overview</h2>
          <p className="text-sm text-slate-400">
            Track near-expiry and dead inventory value across your dark stores.
          </p>
        </div>
        <Link
          href="/upload"
          className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600"
        >
          + Upload CSV
        </Link>
      </div>

      {error && (
        <p className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
        </p>
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-400">Total ? at Risk</p>
          <p className="mt-2 text-2xl font-bold text-orange-400">
            ?{totalRiskValue.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-400">Near-Expiry Units</p>
          <p className="mt-2 text-2xl font-bold text-amber-400">
            {nearExpiryUnits.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-400">Dead SKU Units</p>
          <p className="mt-2 text-2xl font-bold text-red-400">
            {deadUnits.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-400">Total Batches</p>
          <p className="mt-2 text-2xl font-bold text-white">{batches.length}</p>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-slate-400">Loading inventory data...</p>
      ) : batches.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900 p-10 text-center">
          <p className="text-base font-medium text-white">No inventory uploaded yet</p>
          <p className="mt-1 text-sm text-slate-400">
            Upload your first CSV sheet to populate your risk dashboard.
          </p>
          <Link
            href="/upload"
            className="mt-5 inline-block rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
          >
            Go to Upload CSV
          </Link>
        </div>
      ) : (
        <>
          {/* City Bar Chart */}
          {chartData.length > 0 && (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="mb-4 text-sm font-semibold text-white">
                ? at Risk by City
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="city" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        color: '#f8fafc',
                      }}
                    />
                    <Bar dataKey="value" fill="#f97316" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {['all', 'expired', 'near_expiry', 'dead', 'healthy'].map((st) => (
              <button
                key={st}
                onClick={() => setFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition ${
                  filter === st
                    ? 'bg-orange-500 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>

          {/* Risk Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="border-b border-slate-800 bg-slate-950 text-slate-400">
                <tr>
                  <th className="p-3">SKU</th>
                  <th className="p-3">Store / City</th>
                  <th className="p-3">Batch</th>
                  <th className="p-3">Qty</th>
                  <th className="p-3">Expiry</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Risk Value</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b.id} className="border-b border-slate-800/60">
                    <td className="p-3 font-medium text-white">
                      {b.skus?.name || b.skus?.sku_code || '-'}
                    </td>
                    <td className="p-3">
                      {b.stores?.name} ({b.stores?.city})
                    </td>
                    <td className="p-3">{b.batch_no}</td>
                    <td className="p-3">{b.quantity}</td>
                    <td className="p-3">{b.expiry_date}</td>
                    <td className="p-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase ${
                          b.status === 'expired'
                            ? 'bg-red-500/20 text-red-400'
                            : b.status === 'near_expiry'
                            ? 'bg-amber-500/20 text-amber-400'
                            : b.status === 'dead'
                            ? 'bg-purple-500/20 text-purple-400'
                            : 'bg-emerald-500/20 text-emerald-400'
                        }`}
                      >
                        {b.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-3 text-right font-semibold text-white">
                      ?{Number(b.risk_value || 0).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
