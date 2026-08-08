import { useEffect, useState } from 'react';
import { api, getErrorMessage } from '../../api/client';
import { Spinner } from '../Spinner';

interface Analytics {
  totalParticipants: number;
  totalAssessmentsStarted: number;
  totalAssessmentsCompleted: number;
  completionRate: number;
  giftAnalytics: { giftName: string; averageScore: number; evidenceLevelDistribution: Record<string, number>; sampleSize: number }[];
  confidenceLevelDistribution: Record<string, number>;
  reliability: { averageConsistencyFactor: number; averageReliabilityFactor: number; averageConfidenceScore: number };
}

export function AdminAnalyticsTab() {
  const [data, setData] = useState<Analytics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<Analytics>('/admin/analytics')
      .then((res) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!data)
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );

  const stats = [
    { label: 'Participants', value: data.totalParticipants },
    { label: 'Assessments started', value: data.totalAssessmentsStarted },
    { label: 'Assessments completed', value: data.totalAssessmentsCompleted },
    { label: 'Completion rate', value: `${data.completionRate}%` },
    { label: 'Avg. confidence score', value: `${data.reliability.averageConfidenceScore}/100` },
    { label: 'Avg. reliability factor', value: `${data.reliability.averageReliabilityFactor}/100` },
  ];

  return (
    <div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs text-slate-500">{s.label}</p>
            <p className="mt-1 text-xl font-bold text-slate-900">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Gift</th>
              <th className="px-4 py-3">Avg. Score</th>
              <th className="px-4 py-3">Sample Size</th>
              <th className="px-4 py-3">Evidence Level Distribution</th>
            </tr>
          </thead>
          <tbody>
            {data.giftAnalytics.map((g) => (
              <tr key={g.giftName} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium text-slate-800">{g.giftName}</td>
                <td className="px-4 py-3">{g.averageScore}</td>
                <td className="px-4 py-3">{g.sampleSize}</td>
                <td className="px-4 py-3 text-slate-600">
                  {Object.entries(g.evidenceLevelDistribution)
                    .map(([lvl, count]) => `${lvl}: ${count}`)
                    .join(', ') || '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-slate-600">Export all completed assessments as CSV.</p>
        <a
          href="/api/admin/export"
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Download CSV
        </a>
      </div>
    </div>
  );
}
