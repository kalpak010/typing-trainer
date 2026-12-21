import { useEffect, useState } from 'react';
import { randomText } from './data';
import { calculateMetrics } from './metrics';
import { useSaveResult } from './storage';
import { Options, timeOptions, languageOptions, Metric } from './ui';

function Passage({ text, typed }) {
  useEffect(() => {
    const passage = document.getElementById('typing-passage');
    if (!passage || passage.scrollHeight <= passage.clientHeight) return;

    const currentLetter = document.getElementById('current-letter');
    if (!currentLetter) return;

    const letterTop = currentLetter.offsetTop;
    const letterBottom = letterTop + currentLetter.offsetHeight;
    const visibleBottom = passage.scrollTop + passage.clientHeight;

    // Прокручиваем только текст, когда следующая буква выходит из видимой части.
    if (letterTop < passage.scrollTop || letterBottom > visibleBottom) {
      passage.scrollTop = Math.max(0, letterTop - passage.clientHeight / 3);
    }
  }, [text, typed]);

  // Переносим только целые слова, раскрашиваем отдельные буквы.
  let position = 0;
  const words = text.split(' ');

  return (
    <label id="typing-passage" className="passage" htmlFor="typing-field">
      {words.map((word, wordIndex) => {
        const first = position;
        const hasSpace = wordIndex < words.length - 1;
        const characters = hasSpace ? word + ' ' : word;
        position += characters.length;
        return (
          <span className="word" key={first}>
            {characters.split('').map((letter, offset) => {
              const index = first + offset;
              let state = '';
              if (index < typed.length) state = typed[index] === letter ? 'correct' : 'incorrect';
              if (index === typed.length) state = 'current';
              return (
                <span key={index} id={state === 'current' ? 'current-letter' : undefined} className={state}>
                  {letter}
                </span>
              );
            })}
          </span>
        );
      })}
    </label>
  );
}

function Attempt({ text, duration, language, onNewText, onRestart, onLanguage, onDuration }) {
  const [typed, setTyped] = useState('');
  const [strokes, setStrokes] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState(null);
  const { mutate: saveResult, isError: saveFailed } = useSaveResult();

  const limit = duration * 1000;
  const remaining = Math.ceil((limit - elapsed) / 1000);
  const isRunning = startedAt > 0 && !result;
  const metrics = result || calculateMetrics(text, typed, strokes, mistakes, elapsed);
  const progress = Math.round(typed.length / text.length * 100);

  function finishAttempt(value, count, errors, milliseconds) {
    const finalResult = {
      ...calculateMetrics(text, value, count, errors, milliseconds),
      id: Date.now(),
      language,
      duration,
    };
    setElapsed(milliseconds);
    setResult(finalResult);
    saveResult(finalResult);
  }

  useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => {
      const currentElapsed = Date.now() - startedAt;
      if (currentElapsed >= limit) {
        clearInterval(timer);
        finishAttempt(typed, strokes, mistakes, limit);
      } else {
        setElapsed(currentElapsed);
      }
    }, 100);

    return () => clearInterval(timer);
  }, [isRunning, startedAt, limit, typed, strokes, mistakes, text, language, duration, saveResult]);

  function handleTyping(event) {
    const value = event.target.value;
    const now = Date.now();
    const milliseconds = startedAt ? now - startedAt : 0;

    if (result) return;
    if (milliseconds >= limit) {
      finishAttempt(typed, strokes, mistakes, limit);
      return;
    }

    // При удалении меняется текст, а счётчики остаются прежними.
    if (value.length < typed.length && typed.startsWith(value)) {
      setTyped(value);
      return;
    }

    if (value.length !== typed.length + 1) return;

    // Если курсор сдвинули, всё равно добавляем новую букву в конец попытки.
    let index = 0;
    while (index < typed.length && value[index] === typed[index]) {
      index++;
    }
    const newLetter = value[index];
    const nextValue = typed + newLetter;

    if (!startedAt) setStartedAt(now);
    const nextStrokes = strokes + 1;
    const nextMistakes = mistakes + (newLetter === text[typed.length] ? 0 : 1);

    setTyped(nextValue);
    setStrokes(nextStrokes);
    setMistakes(nextMistakes);
    setElapsed(milliseconds);

    if (nextValue.length === text.length) finishAttempt(nextValue, nextStrokes, nextMistakes, milliseconds);
  }

  return (
    <div className="training-layout">
      <section className="panel training">
        <div className="training-heading">
          <h2>Текст для набора</h2>
          <div className="timer" aria-label={'Осталось ' + remaining + ' секунд'}>
            <span aria-hidden="true">◷</span> {String(remaining).padStart(2, '0')} <small>с</small>
          </div>
        </div>
        <div className="training-controls">
          <Options label="Язык попытки" options={languageOptions} value={language}
            onChange={onLanguage} disabled={isRunning} />
          <Options label="Длительность попытки" options={timeOptions} value={duration}
            onChange={onDuration} disabled={isRunning} />
        </div>
        {!result ? (
          <>
            <Passage text={text} typed={typed} />
            <input id="typing-field" className="typing-input" value={typed}
              aria-label="Поле ввода текста" placeholder="Начни печатать здесь…"
              autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
              maxLength={text.length} onChange={handleTyping}
              onPaste={(event) => event.preventDefault()} onDrop={(event) => event.preventDefault()} />
          </>
        ) : (
          <div className="result" role="status">
            <span className="result-icon" aria-hidden="true">✓</span>
            <h3>Попытка завершена</h3>
            <p>{result.speed} зн/мин · точность {result.accuracy}%</p>
          </div>
        )}
        <div className="progress-track" role="progressbar" aria-label="Напечатанная часть текста"
          aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
          <div className="progress" style={{ width: progress + '%' }}></div>
        </div>
        <div className="training-footer">
          <span className="muted">{typed.length} из {text.length} знаков</span>
          <div className="actions">
            {startedAt > 0 && <button className="secondary" type="button" onClick={onRestart}>Сначала</button>}
            <button className="primary" type="button" onClick={onNewText}>
              {result ? 'Ещё попытка' : 'Новый текст'} <span aria-hidden="true">↻</span>
            </button>
          </div>
        </div>
        {saveFailed && <p className="message error" role="alert">Не удалось сохранить результат.</p>}
      </section>
      <aside className="training-aside" aria-label="Показатели тренировки">
        <section className="panel metrics">
          <h2>{result ? 'Итог попытки' : 'Текущая попытка'}</h2>
          <Metric label="Скорость" value={strokes ? metrics.speed : '—'} unit="зн/мин" icon="↗" tone="speed" />
          <Metric label="Точность" value={strokes ? metrics.accuracy : '—'} unit="%" icon="◎" tone="accuracy" />
          <Metric label="Ошибки" value={metrics.mistakes} icon="×" tone="neutral" />
        </section>
        <section className="tip">
          <h2><span aria-hidden="true">↳</span> Во время набора</h2>
          <p>Таймер включается с первым символом. Ошибки можно исправить клавишей <kbd>Backspace</kbd>.</p>
        </section>
      </aside>
    </div>
  );
}

export function Training({ settings }) {
  const [duration, setDuration] = useState(settings.duration);
  const [language, setLanguage] = useState(settings.language);
  const [text, setText] = useState(() => randomText(settings.language));
  const [attempt, setAttempt] = useState(0);

  function newText(nextLanguage) {
    setLanguage(nextLanguage);
    setText(randomText(nextLanguage, text));
    setAttempt(attempt + 1);
  }

  return (
    <Attempt key={attempt} text={text} duration={duration} language={language}
      onRestart={() => setAttempt(attempt + 1)}
      onNewText={() => newText(language)}
      onDuration={(nextDuration) => {
        if (nextDuration === duration) return;
        setDuration(nextDuration);
        setAttempt(attempt + 1);
      }}
      onLanguage={(nextLanguage) => {
        if (nextLanguage !== language) newText(nextLanguage);
      }} />
  );
}

