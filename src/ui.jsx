import { durations, languageNames } from './data';

export function Options({ options, value, onChange, label, disabled }) {
  return (
    <div className="options" role="group" aria-label={label}>
      {options.map((option) => (
        <button key={option.value} type="button" disabled={disabled}
          aria-pressed={option.value === value} onClick={() => onChange(option.value)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

export const timeOptions = durations.map((duration) => ({ value: duration, label: duration + ' с' }));
export const languageOptions = Object.keys(languageNames).map((language) => ({
  value: language, label: languageNames[language],
}));

export function Metric({ label, value, unit, icon, tone }) {
  return (
    <div className="metric">
      <span className={'metric-icon ' + tone} aria-hidden="true">{icon}</span>
      <div>
        <div className="metric-label">{label}</div>
        <strong>{value}</strong> {unit && <span className="unit">{unit}</span>}
      </div>
    </div>
  );
}


