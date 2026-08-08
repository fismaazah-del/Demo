import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, getErrorMessage } from '../api/client';
import { Spinner } from '../components/Spinner';
import { useAuthStore } from '../store/authStore';

interface AssessmentSummary {
  id: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
  startedAt: string;
  completedAt: string | null;
  topGift: { name: string; evidenceLevel: string } | null;
  confidence: { score: number; level: string } | null;
}

export function DashboardPage() {
  const { user } = useAuthStore();
  const [assessments, setAssessments] = useState<AssessmentSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get<AssessmentSummary[]>('/assessments');
      setAssessments(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const inProgress = assessments.find((a) => a.status === 'IN_PROGRESS');
  const completed = assessments.filter((a) => a.status === 'COMPLETED');

  async function handleStart() {
    setStarting(true);
    setError(null);
    try {
      const { data } = await api.post<{ id: string }>('/assessments');
      navigate(`/assessment/${data.id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setStarting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12">
      <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name}</h1>
      <p className="mt-1 text-slate-600">Discovery One: Gift Discovery</p>

      {loading ? (
        <div className="mt-10 flex justify-center">
          <Spinner />
        </div>
      ) : (
        <>
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            {inProgress ? (
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-semibold text-slate-900">You have an assessment in progress</h2>
                  <p className="text-sm text-slate-600">Pick up where you left off.</p>
                </div>
                <button
                  onClick={() => navigate(`/assessment/${inProgress.id}`)}
                  className="rounded-lg bg-brand-700 px-5 py-2.5 font-semibold text-white hover:bg-brand-800"
                >
                  Resume assessment
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-semibold text-slate-900">Start a new Gift Discovery assessment</h2>
                  <p className="text-sm text-slate-600">40 questions, about 15-20 minutes.</p>
                </div>
                <button
                  onClick={handleStart}
                  disabled={starting}
                  className="rounded-lg bg-brand-700 px-5 py-2.5 font-semibold text-white hover:bg-brand-800 disabled:opacity-50"
                >
                  {starting ? 'Starting...' : 'Start assessment'}
                </button>
              </div>
            )}
            {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
          </div>

          <div className="mt-10">
            <h2 className="text-lg font-semibold text-slate-900">Past reports</h2>
            {completed.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">No completed assessments yet.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {completed.map((a) => (
                  <li
                    key={a.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div>
                      <p className="font-medium text-slate-900">
                        {a.topGift ? `Top gift: ${a.topGift.name}` : 'Completed assessment'}
                      </p>
                      <p className="text-xs text-slate-500">
                        Completed {a.completedAt ? new Date(a.completedAt).toLocaleDateString() : ''}
                        {a.confidence ? ` - ${a.confidence.level.replace('_', ' ')} confidence` : ''}
                      </p>
                    </div>
                    <button
                      onClick={() => navigate(`/results/${a.id}`)}
                      className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      View report
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}
