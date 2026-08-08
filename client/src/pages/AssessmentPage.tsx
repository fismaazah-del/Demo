import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, getErrorMessage } from '../api/client';
import type { AssessmentInProgressDto } from '../api/types';
import { Spinner } from '../components/Spinner';
import { LikertScale } from '../components/LikertScale';

export function AssessmentPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState<AssessmentInProgressDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const { data } = await api.get(`/assessments/${id}`);
        if (data.status === 'COMPLETED') {
          navigate(`/results/${id}`, { replace: true });
          return;
        }
        setAssessment(data);
        const firstUnanswered = data.questions.findIndex((q: { value: number | null }) => q.value === null);
        setIndex(firstUnanswered === -1 ? 0 : firstUnanswered);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner />
      </div>
    );
  }

  if (error || !assessment) {
    return <p className="mx-auto max-w-xl px-4 py-24 text-center text-red-600">{error ?? 'Assessment not found.'}</p>;
  }

  const question = assessment.questions[index];
  const answeredCount = assessment.questions.filter((q) => q.value !== null).length;
  const allAnswered = answeredCount === assessment.questions.length;

  async function handleAnswer(value: number) {
    if (!assessment) return;
    const updated = {
      ...assessment,
      questions: assessment.questions.map((q, i) => (i === index ? { ...q, value } : q)),
    };
    setAssessment(updated);
    setSaving(true);
    setError(null);
    try {
      await api.put(`/assessments/${assessment.id}/responses`, {
        responses: [{ questionId: question.questionId, value }],
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  function goNext() {
    setIndex((i) => Math.min(i + 1, assessment!.questions.length - 1));
  }
  function goPrev() {
    setIndex((i) => Math.max(i - 1, 0));
  }

  async function handleSubmit() {
    if (!assessment) return;
    setSubmitting(true);
    setError(null);
    try {
      await api.post(`/assessments/${assessment.id}/submit`);
      navigate(`/results/${assessment.id}`);
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  }

  const progressPct = Math.round((answeredCount / assessment.questions.length) * 100);

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-10">
      <div className="mb-6">
        <div className="flex justify-between text-xs text-slate-500">
          <span>
            Question {index + 1} of {assessment.questions.length}
          </span>
          <span>{answeredCount} answered</span>
        </div>
        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div className="h-full bg-brand-600 transition-all" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-lg font-medium text-slate-900">{question.text}</p>
        <div className="mt-6">
          <LikertScale value={question.value} onChange={handleAnswer} />
        </div>
        {saving && <p className="mt-3 text-xs text-slate-400">Saving...</p>}
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <button
          onClick={goPrev}
          disabled={index === 0}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
        >
          Back
        </button>

        {index < assessment.questions.length - 1 ? (
          <button
            onClick={goNext}
            className="rounded-lg bg-brand-700 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-800"
          >
            Next
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={!allAnswered || submitting}
            className="rounded-lg bg-brand-700 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-800 disabled:opacity-40"
          >
            {submitting ? 'Submitting...' : 'Submit assessment'}
          </button>
        )}
      </div>
      {!allAnswered && index === assessment.questions.length - 1 && (
        <p className="mt-3 text-center text-xs text-slate-500">Answer every question to submit.</p>
      )}
    </div>
  );
}
