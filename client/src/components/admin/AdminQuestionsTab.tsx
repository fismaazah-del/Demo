import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { api, getErrorMessage } from '../../api/client';
import { Spinner } from '../Spinner';

interface Gift {
  id: string;
  key: string;
  name: string;
}

interface AdminQuestion {
  id: string;
  text: string;
  isReverseScored: boolean;
  isActive: boolean;
  gift: { id: string; key: string; name: string };
  domain: string;
}

const DOMAINS = ['SELF', 'HISTORICAL', 'EXTERNAL', 'PRACTICAL'];

export function AdminQuestionsTab() {
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [questions, setQuestions] = useState<AdminQuestion[]>([]);
  const [total, setTotal] = useState(0);
  const [giftFilter, setGiftFilter] = useState('');
  const [domainFilter, setDomainFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newGiftId, setNewGiftId] = useState('');
  const [newDomain, setNewDomain] = useState('SELF');
  const [newText, setNewText] = useState('');
  const [newReverse, setNewReverse] = useState(false);
  const [creating, setCreating] = useState(false);

  async function loadQuestions() {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string> = {};
      if (giftFilter) params.giftId = giftFilter;
      if (domainFilter) params.domain = domainFilter;
      if (activeFilter) params.active = activeFilter;
      const { data } = await api.get('/admin/questions', { params });
      setQuestions(data.questions);
      setTotal(data.total);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    api.get<Gift[]>('/gifts').then((res) => {
      setGifts(res.data);
      if (res.data[0]) setNewGiftId(res.data[0].id);
    });
  }, []);

  useEffect(() => {
    loadQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [giftFilter, domainFilter, activeFilter]);

  async function toggleActive(q: AdminQuestion) {
    await api.patch(`/admin/questions/${q.id}`, { isActive: !q.isActive });
    loadQuestions();
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      await api.post('/admin/questions', {
        giftId: newGiftId,
        domain: newDomain,
        text: newText,
        isReverseScored: newReverse,
      });
      setNewText('');
      setNewReverse(false);
      loadQuestions();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCreating(false);
    }
  }

  return (
    <div>
      <form
        onSubmit={handleCreate}
        className="mb-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h2 className="font-semibold text-slate-900">Add a new question</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <select
            value={newGiftId}
            onChange={(e) => setNewGiftId(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {gifts.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
          <select
            value={newDomain}
            onChange={(e) => setNewDomain(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {DOMAINS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={newReverse} onChange={(e) => setNewReverse(e.target.checked)} />
            Reverse-scored
          </label>
        </div>
        <textarea
          required
          minLength={10}
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="Question text..."
          className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          rows={2}
        />
        <button
          type="submit"
          disabled={creating || !newGiftId}
          className="mt-3 rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800 disabled:opacity-50"
        >
          {creating ? 'Adding...' : 'Add question'}
        </button>
      </form>

      <div className="mb-4 flex flex-wrap gap-3">
        <select value={giftFilter} onChange={(e) => setGiftFilter(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">All gifts</option>
          {gifts.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
        <select value={domainFilter} onChange={(e) => setDomainFilter(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">All domains</option>
          {DOMAINS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <select value={activeFilter} onChange={(e) => setActiveFilter(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">Active + inactive</option>
          <option value="true">Active only</option>
          <option value="false">Inactive only</option>
        </select>
        <span className="self-center text-sm text-slate-500">{total} question(s)</span>
      </div>

      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner />
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Question</th>
                <th className="px-4 py-3">Gift</th>
                <th className="px-4 py-3">Domain</th>
                <th className="px-4 py-3">Reverse</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {questions.map((q) => (
                <tr key={q.id} className="border-t border-slate-100">
                  <td className="max-w-md px-4 py-3 text-slate-700">{q.text}</td>
                  <td className="px-4 py-3 text-slate-600">{q.gift.name}</td>
                  <td className="px-4 py-3 text-slate-600">{q.domain}</td>
                  <td className="px-4 py-3 text-slate-600">{q.isReverseScored ? 'Yes' : ''}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${q.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                      {q.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleActive(q)} className="text-brand-600 hover:underline">
                      {q.isActive ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
