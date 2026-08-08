import { useEffect, useState } from 'react';
import { api, getErrorMessage } from '../../api/client';
import { Spinner } from '../Spinner';

interface Gift {
  id: string;
  name: string;
}

interface WeightRow {
  domain: 'SELF' | 'HISTORICAL' | 'EXTERNAL' | 'PRACTICAL';
  defaultWeight: number;
  effectiveWeight: number;
  isOverridden: boolean;
}

export function AdminWeightsTab() {
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [scope, setScope] = useState<string>(''); // '' = global default
  const [weights, setWeights] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    api.get<Gift[]>('/gifts').then((res) => setGifts(res.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    setMessage(null);
    const params = scope ? { giftId: scope } : {};
    api
      .get<WeightRow[]>('/admin/scoring-weights', { params })
      .then((res) => {
        const map: Record<string, number> = {};
        res.data.forEach((r) => {
          map[r.domain] = r.effectiveWeight;
        });
        setWeights(map);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [scope]);

  const sum = Object.values(weights).reduce((a, b) => a + b, 0);

  async function handleSave() {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await api.put('/admin/scoring-weights', {
        giftId: scope || null,
        weights: {
          SELF: weights.SELF ?? 0.25,
          HISTORICAL: weights.HISTORICAL ?? 0.25,
          EXTERNAL: weights.EXTERNAL ?? 0.25,
          PRACTICAL: weights.PRACTICAL ?? 0.25,
        },
      });
      setMessage('Weights saved.');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <label className="block text-sm font-medium text-slate-700">Apply weights to</label>
        <select
          value={scope}
          onChange={(e) => setScope(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">Global default (all gifts)</option>
          {gifts.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name} (override)
            </option>
          ))}
        </select>

        {loading ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : (
          <>
            <div className="mt-5 space-y-4">
              {(['SELF', 'HISTORICAL', 'EXTERNAL', 'PRACTICAL'] as const).map((domain) => (
                <div key={domain}>
                  <div className="flex justify-between text-sm">
                    <label className="font-medium text-slate-700">{domain}</label>
                    <span className="text-slate-500">{Math.round((weights[domain] ?? 0) * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={weights[domain] ?? 0.25}
                    onChange={(e) =>
                      setWeights((w) => ({ ...w, [domain]: parseFloat(e.target.value) }))
                    }
                    className="w-full accent-brand-600"
                  />
                </div>
              ))}
            </div>

            <p className={`mt-3 text-sm ${Math.abs(sum - 1) > 0.01 ? 'text-red-600' : 'text-slate-500'}`}>
              Total: {Math.round(sum * 100)}% (must equal 100%)
            </p>

            {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
            {message && <p className="mt-2 text-sm text-green-600">{message}</p>}

            <button
              onClick={handleSave}
              disabled={saving || Math.abs(sum - 1) > 0.01}
              className="mt-4 rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save weights'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
