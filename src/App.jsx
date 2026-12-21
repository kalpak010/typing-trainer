import { useState } from 'react';
import { defaultSettings, languageNames } from './data';
import { loadSettings, saveSettings, useClearHistory, useHistory } from './storage';
import { Training } from './Training';
import { Options, timeOptions, languageOptions, Metric } from './ui';

const pages = [
  { id: 'training', label: 'Тренировка' },
  { id: 'statistics', label: 'Статистика' },
  { id: 'settings', label: 'Настройки' },
];

function Header({ page, setPage }) {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <button className="brand" type="button" onClick={() => setPage('training')}>
          Ритм<span className="brand-dot">.</span>
        </button>
        <nav className="nav" aria-label="Разделы">
          {pages.map((item) => (
            <button type="button" key={item.id} aria-current={page === item.id ? 'page' : undefined}
              onClick={() => setPage(item.id)}>
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}

function Statistics({ history, isPending, isError, openTraining }) {
  const best = Math.max(0, ...history.map((item) => item.speed));
  const sumAccuracy = history.reduce((sum, item) => sum + item.accuracy, 0);
  const average = history.length ? Math.round(sumAccuracy / history.length) : '—';
  const recent = history.slice(0, 7).reverse();
  const chartMax = Math.max(1, ...recent.map((item) => item.speed));

  return (
    <>
      <div className="page-heading">
        <h1>Статистика</h1>
      </div>
      <div className="summary">
        <Metric label="Лучшая скорость" value={best} unit="зн/мин" icon="↗" tone="speed" />
        <Metric label="Средняя точность" value={average} unit="%" icon="◎" tone="accuracy" />
        <Metric label="Всего попыток" value={history.length} icon="▥" tone="neutral" />
      </div>
      {isError && <p className="message error" role="alert">Не удалось загрузить историю.</p>}
      {isPending && <p className="message">Загружаем историю…</p>}
      {!isPending && !isError && history.length === 0 && (
        <section className="panel empty">
          <h2>Пока нет результатов</h2>
          <p>Закончи тренировку, чтобы увидеть результат.</p>
          <button type="button" className="primary" onClick={openTraining}>К тренировке →</button>
        </section>
      )}
      {history.length > 0 && (
        <>
          <section className="panel chart-panel">
            <h2>Скорость по попыткам</h2>
            <p className="muted hint">До 7 последних попыток · зн/мин</p>
            <div className="chart" role="group" aria-label="Скорость за последние попытки">
              {recent.map((item, index) => (
                <div className="bar-column" key={item.id}>
                  <div className="bar-track">
                    <div className="bar" style={{ height: item.speed / chartMax * 100 + '%' }}>
                      <span>{item.speed}</span>
                    </div>
                  </div>
                  <span className="bar-label">№ {history.length - recent.length + index + 1}</span>
                </div>
              ))}
            </div>
          </section>
          <section className="panel history-panel">
            <h2>История попыток</h2>
            <div className="table-scroll">
              <table>
                <thead><tr><th>Дата</th><th>Язык</th><th>Лимит</th><th>Скорость</th><th>Точность</th><th>Ошибки</th></tr></thead>
                <tbody>
                  {history.map((item) => (
                    <tr key={item.id}>
                      <td>{new Date(item.id).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })}</td>
                      <td>{languageNames[item.language]}</td>
                      <td>{item.duration} с</td>
                      <td><strong>{item.speed}</strong> зн/мин</td>
                      <td>{item.accuracy}%</td>
                      <td>{item.mistakes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </>
  );
}

function Settings({ settings, updateSettings, settingsError, canClear }) {
  const [confirmClear, setConfirmClear] = useState(false);
  const clearHistory = useClearHistory();

  return (
    <>
      <div className="page-heading">
        <h1>Настройки</h1>
      </div>
      <section className="panel settings-panel">
        <h2>Параметры тренировки</h2>
        <div className="settings-row">
          <div><h3>Язык текста</h3><p>Раскладку переключай на устройстве.</p></div>
          <Options label="Язык текста" options={languageOptions} value={settings.language}
            onChange={(language) => updateSettings({ ...settings, language })} />
        </div>
        <div className="settings-row">
          <h3>Длительность</h3>
          <Options label="Длительность" options={timeOptions} value={settings.duration}
            onChange={(duration) => updateSettings({ ...settings, duration })} />
        </div>
        <button type="button" className="secondary" onClick={() => updateSettings(defaultSettings)}>
          Сбросить настройки
        </button>
        {settingsError && <p className="message error" role="alert">Браузер не сохранил настройки.</p>}
      </section>
      <section className="panel settings-panel">
        <h2>История</h2>
        <p className="muted">Результаты хранятся в этом браузере.</p>
        <div className="actions">
          {!confirmClear && (
            <button type="button" className="danger" disabled={!canClear}
              onClick={() => setConfirmClear(true)}>Очистить историю</button>
          )}
          {confirmClear && (
            <>
              <span className="muted">Удалить все результаты?</span>
              <button type="button" className="danger" disabled={clearHistory.isPending}
                onClick={() => clearHistory.mutate(undefined, { onSuccess: () => setConfirmClear(false) })}>Удалить</button>
              <button type="button" className="secondary" onClick={() => setConfirmClear(false)}>Отмена</button>
            </>
          )}
        </div>
        {clearHistory.isError && <p className="message error" role="alert">Не удалось очистить историю.</p>}
      </section>
    </>
  );
}

export default function App() {
  const [page, setPage] = useState('training');
  const [settings, setSettings] = useState(loadSettings);
  const [settingsError, setSettingsError] = useState(false);
  const { data: history = [], isPending, isError } = useHistory();

  function updateSettings(nextSettings) {
    setSettings(nextSettings);
    try {
      saveSettings(nextSettings);
      setSettingsError(false);
    } catch {
      setSettingsError(true);
    }
  }

  return (
    <>
      <Header page={page} setPage={setPage} />
      <main className="shell main">
        {page === 'training' && (
          <>
            <div className="page-heading">
              <h1>Тренировка печати</h1>
              <p>Выбери язык и время, затем набери текст.</p>
            </div>
            <Training settings={settings} />
          </>
        )}
        {page === 'statistics' && (
          <Statistics history={history} isPending={isPending} isError={isError}
            openTraining={() => setPage('training')} />
        )}
        {page === 'settings' && (
          <Settings settings={settings} updateSettings={updateSettings}
            settingsError={settingsError} canClear={history.length > 0 || isError} />
        )}
      </main>
      <footer className="shell footer">
        <span className="footer-brand">Ритм<span className="brand-dot">.</span></span>
        <span>Тренажёр скорости печати</span>
      </footer>
    </>
  );
}

