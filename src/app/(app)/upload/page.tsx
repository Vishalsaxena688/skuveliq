'use client';

import { useState } from 'react';
import Papa from 'papaparse';
import { createClient } from '@/lib/supabase/client';

type CsvRow = {
  store_name: string;
  city: string;
  sku_code: string;
  sku_name: string;
  category?: string;
  batch_no: string;
  quantity: string | number;
  cost_price: string | number;
  mrp?: string | number;
  expiry_date: string;
  last_sold_date?: string;
};

function classifyBatch(expiryDateStr: string, lastSoldDateStr?: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const expiryDate = new Date(expiryDateStr);
  const diffExpiryDays = Math.ceil(
    (expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffExpiryDays <= 0) return 'expired';
  if (diffExpiryDays <= 45) return 'near_expiry';

  if (lastSoldDateStr) {
    const lastSold = new Date(lastSoldDateStr);
    const diffDeadDays = Math.ceil(
      (today.getTime() - lastSold.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diffDeadDays >= 30) return 'dead';
  }

  return 'healthy';
}

export default function UploadPage() {
  const supabase = createClient();
  const [rows, setRows] = useState<CsvRow[]>([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [uploading, setUploading] = useState(false);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setStatusMsg('');
    setErrorMsg('');

    Papa.parse<CsvRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        setRows(results.data);
        setStatusMsg(`Loaded ${results.data.length} rows ready to import.`);
      },
      error: (err) => {
        setErrorMsg(`CSV parse error: ${err.message}`);
      },
    });
  }

  async function handleImport() {
    if (rows.length === 0) return;
    setUploading(true);
    setErrorMsg('');
    setStatusMsg('');

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Not signed in.');

      const { data: membership, error: memErr } = await supabase
        .from('org_members')
        .select('org_id')
        .eq('user_id', user.id)
        .limit(1)
        .single();

      if (memErr || !membership) {
        throw new Error(memErr ? memErr.message : 'No org_members row returned for user ' + user.id);
      }

      const orgId = membership.org_id;
      let imported = 0;

      for (const row of rows) {
        if (!row.store_name || !row.sku_code || !row.expiry_date) continue;

        const qty = Number(row.quantity) || 0;
        const cost = Number(row.cost_price) || 0;
        const mrp = Number(row.mrp) || cost;

        // 1. Find or create store
        let { data: store } = await supabase
          .from('stores')
          .select('id')
          .eq('org_id', orgId)
          .eq('name', row.store_name.trim())
          .maybeSingle();

        if (!store) {
          const { data: newStore, error: storeErr } = await supabase
            .from('stores')
            .insert({
              org_id: orgId,
              name: row.store_name.trim(),
              city: (row.city || 'Unknown').trim(),
            })
            .select('id')
            .single();
          if (storeErr) throw storeErr;
          store = newStore;
        }

        // 2. Find or create SKU
        let { data: sku } = await supabase
          .from('skus')
          .select('id')
          .eq('org_id', orgId)
          .eq('sku_code', row.sku_code.trim())
          .maybeSingle();

        if (!sku) {
          const { data: newSku, error: skuErr } = await supabase
            .from('skus')
            .insert({
              org_id: orgId,
              sku_code: row.sku_code.trim(),
              name: (row.sku_name || row.sku_code).trim(),
              category: row.category?.trim() || null,
              cost_price: cost,
              mrp,
            })
            .select('id')
            .single();
          if (skuErr) throw skuErr;
          sku = newSku;
        }

        // 3. Auto-flag and insert batch
        const status = classifyBatch(row.expiry_date.trim(), row.last_sold_date?.trim());
        const riskValue = qty * cost;

        const { error: batchErr } = await supabase.from('inventory_batches').insert({
          org_id: orgId,
          store_id: store.id,
          sku_id: sku.id,
          batch_no: (row.batch_no || 'BATCH-1').trim(),
          quantity: qty,
          expiry_date: row.expiry_date.trim(),
          last_sold_date: row.last_sold_date?.trim() || null,
          status,
          risk_value: riskValue,
        });

        if (batchErr) throw batchErr;
        imported++;
      }

      setStatusMsg(`Success! Imported and auto-flagged ${imported} inventory batches.`);
      setRows([]);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Upload Inventory CSV</h2>
        <p className="mt-1 text-sm text-slate-400">
          Upload your dark-store export to automatically flag near-expiry (45 days),
          expired, and dead SKUs (no sales for 30+ days).
        </p>
      </div>

      <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900 p-8 text-center">
        <input
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          className="mx-auto block text-sm text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-orange-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-orange-600"
        />
        <p className="mt-3 text-xs text-slate-500">
          Required columns: store_name, city, sku_code, sku_name, batch_no, quantity,
          cost_price, expiry_date (optional: category, mrp, last_sold_date)
        </p>
      </div>

      {errorMsg && (
        <p className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {errorMsg}
        </p>
      )}
      {statusMsg && (
        <p className="rounded-lg bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          {statusMsg}
        </p>
      )}

      {rows.length > 0 && (
        <div className="space-y-4">
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="border-b border-slate-800 bg-slate-950 text-slate-400">
                <tr>
                  <th className="p-3">Store</th>
                  <th className="p-3">SKU</th>
                  <th className="p-3">Qty</th>
                  <th className="p-3">Cost (₹)</th>
                  <th className="p-3">Expiry</th>
                  <th className="p-3">Status Preview</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 10).map((r, i) => (
                  <tr key={i} className="border-b border-slate-800/60">
                    <td className="p-3">{r.store_name}</td>
                    <td className="p-3">{r.sku_name || r.sku_code}</td>
                    <td className="p-3">{r.quantity}</td>
                    <td className="p-3">₹{r.cost_price}</td>
                    <td className="p-3">{r.expiry_date}</td>
                    <td className="p-3 font-medium uppercase text-orange-400">
                      {classifyBatch(r.expiry_date, r.last_sold_date)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            onClick={handleImport}
            disabled={uploading}
            className="rounded-lg bg-orange-500 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:opacity-50"
          >
            {uploading ? 'Importing to Supabase...' : `Import ${rows.length} Batches`}
          </button>
        </div>
      )}
    </div>
  );
}

