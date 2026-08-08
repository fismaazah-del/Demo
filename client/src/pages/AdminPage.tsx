import { useState } from 'react';
import { AdminAnalyticsTab } from '../components/admin/AdminAnalyticsTab';
import { AdminQuestionsTab } from '../components/admin/AdminQuestionsTab';
import { AdminWeightsTab } from '../components/admin/AdminWeightsTab';
import { AdminGiftsTab } from '../components/admin/AdminGiftsTab';

const TABS = ['Analytics', 'Questions', 'Scoring Weights', 'Gifts'] as const;
type Tab = (typeof TABS)[number];

export function AdminPage() {
  const [tab, setTab] = useState<Tab>('Analytics');

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
      <div className="mt-6 flex gap-1 border-b border-slate-200">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-t-lg px-4 py-2 text-sm font-medium transition ${
              tab === t
                ? 'border-b-2 border-brand-600 text-brand-700'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'Analytics' && <AdminAnalyticsTab />}
        {tab === 'Questions' && <AdminQuestionsTab />}
        {tab === 'Scoring Weights' && <AdminWeightsTab />}
        {tab === 'Gifts' && <AdminGiftsTab />}
      </div>
    </div>
  );
}
