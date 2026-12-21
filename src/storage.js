import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { defaultSettings, durations, languageNames } from './data';

const historyKey = 'ritm-history';
const settingsKey = 'ritm-settings';
const historyQueryKey = ['history'];

function readHistory() {
  const saved = localStorage.getItem(historyKey);
  let history;
  try {
    history = JSON.parse(saved);
  } catch {
    return [];
  }
  if (!Array.isArray(history)) return [];

  return history.filter((item) => item &&
    Number.isFinite(item.id) &&
    Number.isFinite(item.speed) &&
    Number.isFinite(item.accuracy)
  );
}

export function useHistory() {
  return useQuery({
    queryKey: historyQueryKey,
    queryFn: readHistory,
    retry: false,
  });
}

export function useSaveResult() {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (result) => {
      const updatedHistory = [result, ...readHistory()];
      localStorage.setItem(historyKey, JSON.stringify(updatedHistory));
      return updatedHistory;
    },
    onSuccess: (updatedHistory) => client.setQueryData(historyQueryKey, updatedHistory),
  });
}

export function useClearHistory() {
  const client = useQueryClient();

  return useMutation({
    mutationFn: () => {
      localStorage.removeItem(historyKey);
      return [];
    },
    onSuccess: (emptyHistory) => client.setQueryData(historyQueryKey, emptyHistory),
  });
}

export function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(settingsKey)) || defaultSettings;
    const validLanguage = Object.keys(languageNames).includes(saved.language);
    const validDuration = durations.includes(saved.duration);
    return {
      language: validLanguage ? saved.language : defaultSettings.language,
      duration: validDuration ? saved.duration : defaultSettings.duration,
    };
  } catch {
    return defaultSettings;
  }
}

export function saveSettings(settings) {
  localStorage.setItem(settingsKey, JSON.stringify(settings));
}

