export function countCorrect(text, typed) {
  let correct = 0;
  for (let index = 0; index < typed.length; index++) {
    if (typed[index] === text[index]) correct++;
  }
  return correct;
}

export function calculateMetrics(text, typed, strokes, mistakes, milliseconds) {
  const correct = countCorrect(text, typed);
  const minutes = Math.max(milliseconds, 1000) / 60000;

  return {
    speed: Math.round(correct / minutes),
    accuracy: strokes === 0 ? 100 : Math.round((strokes - mistakes) / strokes * 100),
    mistakes,
  };
}

