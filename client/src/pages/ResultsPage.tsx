import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api, getErrorMessage } from '../api/client';
import type { AssessmentResultsDto } from '../api/types';
import { Spinner } from '../components/Spinner';
import { GiftRankingChart } from '../components/GiftRankingChart';
import { DomainRadarChart } from '../components/DomainRadarChart';
import { ConfidenceGauge } from '../components/ConfidenceGauge';

const LEVEL_LABEL: Record<string, string> = {
  WEAK: 'Weak Evidence',
  EMERGING: 'Emerging Evidence',
  STRONG: 'Strong Evidence',
  EXCEPTIONAL: 'Exceptional Evidence',
};

export function ResultsPage() {
  const { id } = useParams<{ id: string }>();
  const [results, setResults] = useState<AssessmentResultsDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [emailStatus, setEmailStatus] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<AssessmentResultsDto>(`/assessments/${id}/results`)
      .then((res) => setResults(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleEmail() {
    setEmailStatus('Sending...');
    try {
      const { data } = await api.post(`/assessments/${id}/report/email`);
      setEmailStatus(data.delivered ? 'Report emailed.' : 'Report generated (email delivery is not configured in this environment).');
    } catch (err) {
      setEmailStatus(getErrorMessage(err));
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner />
      </div>
    );
  }

  if (error || !results) {
    return <p className="mx-auto max-w-xl px-4 py-24 text-center text-red-600">{error ?? 'Results not found.'}</p>;
  }

  const sortedGifts = [...results.giftResults].sort((a, b) => a.rank - b.rank);

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gift Discovery Report</h1>
          <p className="text-sm text-slate-500">
            {results.participant.name} - Completed{' '}
            {results.completedAt ? new Date(results.completedAt).toLocaleDateString() : ''}
          </p>
        </div>
        <div className="flex gap-2">
          <a
            href={`/api/assessments/${id}/report`}
            className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
          >
            Download PDF
          </a>
          <button
            onClick={handleEmail}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Email report
          </button>
        </div>
      </div>
      {emailStatus && <p className="mt-2 text-sm text-slate-500">{emailStatus}</p>}

      <div className="mt-6 rounded-xl border border-brand-100 bg-brand-50/60 p-5 text-sm text-slate-700">
        This report never claims to reveal God's will. It summarizes observable evidence and offers a
        testable purpose hypothesis for you to examine through Scripture, prayer, community, and service.
      </div>

      <section className="mt-8 grid gap-6 sm:grid-cols-[1fr_auto]">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-slate-900">Gift Rankings</h2>
          <div className="mt-4 h-56">
            <GiftRankingChart giftResults={results.giftResults} />
          </div>
        </div>
        {results.confidence && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-2 self-start font-semibold text-slate-900">Purpose Confidence</h2>
            <ConfidenceGauge score={results.confidence.score} level={results.confidence.level} />
          </div>
        )}
      </section>

      {results.confidence && (
        <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-700">{results.confidence.explanation}</p>
        </section>
      )}

      <section className="mt-10">
        <h2 className="text-xl font-bold text-slate-900">Evidence by Gift</h2>
        <div className="mt-4 space-y-6">
          {sortedGifts.map((gift) => (
            <div key={gift.giftKey} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-semibold text-slate-900">
                  #{gift.rank} {gift.giftName}
                </h3>
                <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
                  {LEVEL_LABEL[gift.evidenceLevel]}
                </span>
              </div>

              <div className="mt-4 grid gap-6 sm:grid-cols-[220px_1fr]">
                <div className="h-48">
                  <DomainRadarChart domainAverages={gift.domainAverages} />
                </div>
                <div>
                  <p className="text-sm text-slate-700">{gift.inference.narrative}</p>
                  {gift.inference.exemplars.length > 0 && (
                    <p className="mt-2 text-xs italic text-slate-500">
                      Examples: {gift.inference.exemplars.join(', ')}
                      {gift.inference.exemplarDisclaimer && (
                        <span className="mt-1 block not-italic text-slate-400">{gift.inference.exemplarDisclaimer}</span>
                      )}
                    </p>
                  )}
                  <ul className="mt-4 space-y-1.5 text-sm">
                    {gift.inference.domainEvidence.map((d) => (
                      <li key={d.domain} className="flex gap-2">
                        <span
                          className={`mt-0.5 h-2 w-2 flex-shrink-0 rounded-full ${
                            d.isSupporting ? 'bg-brand-600' : 'bg-slate-300'
                          }`}
                        />
                        <span className="text-slate-600">
                          <strong className="text-slate-800">{d.domain}: </strong>
                          {d.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {gift.shadowStrengths && (
                <div className="mt-5 rounded-lg bg-amber-50 p-4">
                  <h4 className="text-sm font-semibold text-amber-800">Shadow Strengths</h4>
                  <p className="mt-1 text-sm text-amber-900">{gift.shadowStrengths.summary}</p>
                  <ul className="mt-3 space-y-2">
                    {gift.shadowStrengths.risks.map((r) => (
                      <li key={r.name} className="text-sm text-amber-900">
                        <strong>{r.name}:</strong> {r.description}
                        <br />
                        <span className="text-amber-700">Develop: {r.developmentAdvice}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">Purpose Hypothesis</h2>
        <p className="mt-3 text-sm text-slate-700">{results.purposeHypothesis}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {results.frameworkDistinctions.map((d) => (
            <div key={d.term} className="rounded-lg bg-slate-50 p-3">
              <p className="text-sm font-semibold text-slate-800">{d.term}</p>
              <p className="text-xs text-slate-600">{d.explanation}</p>
            </div>
          ))}
        </div>
      </section>

      {results.suggestedExpressions && (
        <section className="mt-10 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            Suggested Expressions ({results.suggestedExpressions.giftName})
          </h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            <PlanBlock title="Ministry Expressions" items={results.suggestedExpressions.ministryExpressions} />
            <PlanBlock title="Professional Expressions" items={results.suggestedExpressions.professionalExpressions} />
            <PlanBlock title="Volunteer Expressions" items={results.suggestedExpressions.volunteerExpressions} />
            <PlanBlock title="Leadership Opportunities" items={results.suggestedExpressions.leadershipOpportunities} />
          </div>
        </section>
      )}

      {results.actionPlan && (
        <section className="mt-10 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">Automatic Action Plan</h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            <PlanBlock title="30-Day Growth Plan" items={results.actionPlan.thirtyDay} />
            <PlanBlock title="90-Day Growth Plan" items={results.actionPlan.ninetyDay} />
            <PlanBlock title="Recommended Books" items={results.actionPlan.books} />
            <PlanBlock title="Recommended Courses" items={results.actionPlan.courses} />
            <PlanBlock title="Mentors to Seek Out" items={results.actionPlan.mentors} />
            <PlanBlock title="Serving Opportunities" items={results.actionPlan.servingOpportunities} />
            <PlanBlock title="Reflection Questions" items={results.actionPlan.reflectionQuestions} />
            <PlanBlock title="Prayer Focus" items={results.actionPlan.prayerFocus} />
            <PlanBlock title="Evidence Collection Plan" items={results.actionPlan.evidenceCollectionPlan} />
            <PlanBlock title="Accountability Recommendations" items={results.actionPlan.accountabilityRecommendations} />
          </div>
        </section>
      )}
    </div>
  );
}

function PlanBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
      <ul className="mt-2 space-y-1 text-sm text-slate-600">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2">
            <span className="text-brand-500">-</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
