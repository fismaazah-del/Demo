import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import type { Gift } from '../api/types';
import { useAuthStore } from '../store/authStore';

export function LandingPage() {
  const [gifts, setGifts] = useState<Gift[]>([]);
  const { user } = useAuthStore();

  useEffect(() => {
    api.get<Gift[]>('/gifts').then((res) => setGifts(res.data));
  }, []);

  return (
    <div>
      <section className="bg-gradient-to-b from-brand-50 to-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-20 text-center">
          <p className="mb-3 inline-block rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-700">
            Discovery One: Gift Discovery
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900">
            Discover your God-given gifts through evidence, not guesswork.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
            The Purpose Discovery Platform never claims to reveal God's will. It gathers observable evidence
            across four permanent domains and translates it into a testable purpose hypothesis you can
            examine through Scripture, prayer, community, and service.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link
              to={user ? '/dashboard' : '/login'}
              className="rounded-lg bg-brand-700 px-6 py-3 font-semibold text-white shadow hover:bg-brand-800"
            >
              {user ? 'Go to your dashboard' : 'Start your Gift Discovery assessment'}
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 sm:px-6 py-16">
        <h2 className="text-center text-2xl font-bold text-slate-900">Four permanent evidence domains</h2>
        <p className="mx-auto mt-2 max-w-2xl text-center text-slate-600">
          Every gift must be supported by evidence from all four domains before a conclusion is drawn.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { name: 'Self Evidence', desc: 'Personal experience, natural tendency, enjoyment, confidence.' },
            { name: 'Historical Evidence', desc: 'Repeated patterns across childhood, teen years, and adulthood.' },
            { name: 'External Evidence', desc: 'Recognition and feedback from people who know you well.' },
            { name: 'Practical Evidence', desc: 'Observable results, fruit, and real impact.' },
          ].map((d) => (
            <div key={d.name} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-semibold text-brand-700">{d.name}</h3>
              <p className="mt-2 text-sm text-slate-600">{d.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-bold text-slate-900">Version One gift clusters</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {gifts.map((g) => (
              <div key={g.id} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-slate-900">{g.name}</h3>
                <p className="mt-2 text-sm text-slate-600">{g.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 sm:px-6 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-900">A working conclusion, not a final declaration</h2>
        <p className="mt-3 text-slate-600">
          Your report distinguishes identity, general Christian calling, roles, assignments, career, and a
          present purpose hypothesis - a testable working conclusion you can refine as more evidence
          accumulates through prayer, community, and continued service.
        </p>
      </section>
    </div>
  );
}
