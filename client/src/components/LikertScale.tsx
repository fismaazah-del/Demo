const LABELS = ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'];

export function LikertScale({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (value: number) => void;
}) {
  return (
    <div className="grid grid-cols-5 gap-2 sm:gap-3">
      {LABELS.map((label, idx) => {
        const optionValue = idx + 1;
        const selected = value === optionValue;
        return (
          <button
            key={optionValue}
            type="button"
            onClick={() => onChange(optionValue)}
            aria-pressed={selected}
            className={`flex flex-col items-center gap-2 rounded-xl border p-3 text-center transition ${
              selected
                ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-500'
                : 'border-slate-200 bg-white hover:border-brand-300 hover:bg-brand-50/40'
            }`}
          >
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                selected ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {optionValue}
            </span>
            <span className="text-[11px] leading-tight text-slate-500">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
