import { crateColors } from '../theme/crateColors';
import { cratePlaceLabel } from './cratePlaceLabel';
import type { CrateAttempt, CrateItem } from './crateTypes';

function escapeCratePage(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function renderCrateRecordPage(input: {
  crates: readonly CrateItem[];
  stackCrates: readonly CrateItem[];
  loadLimit: number;
  stackWeight: number;
  lineMarkedOver: boolean;
  attempts: readonly CrateAttempt[];
}): string {
  const placeLines = input.crates
    .slice()
    .sort((a, b) => a.weight - b.weight)
    .map((crate) => {
      const place = cratePlaceLabel(crate, input.stackCrates);
      return `<li><span>Weight ${escapeCratePage(String(crate.weight))}</span><em>${escapeCratePage(place)}</em></li>`;
    })
    .join('');

  const attemptLines =
    input.attempts.length === 0
      ? '<p class="empty">No lifts recorded yet.</p>'
      : `<ul>${input.attempts
          .slice(0, 24)
          .map((row) => {
            const result = row.seated ? 'Seated on the stack' : 'Stayed on the floor — crossed the line';
            return `<li><span>Lift ${escapeCratePage(String(row.weight))}</span><em>${escapeCratePage(result)}</em></li>`;
          })
          .join('')}</ul>`;

  const lineState = input.lineMarkedOver
    ? `Load line ${input.loadLimit} is marked over.`
    : `Load line ${input.loadLimit} is clear.`;
  const stackLine =
    input.stackWeight === 0
      ? 'The stack is empty.'
      : `Stack holds ${input.stackWeight} under the line.`;

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
  body { margin: 0; padding: 24px 20px 48px; background: ${crateColors.field}; color: ${crateColors.mark}; font-family: sans-serif; }
  h1 { font-size: 28px; margin: 0 0 8px; }
  .lead { color: ${crateColors.warm}; font-size: 16px; line-height: 1.4; margin: 0 0 6px; }
  h2 { font-size: 13px; letter-spacing: 0.4px; text-transform: uppercase; color: ${crateColors.accent}; margin: 22px 0 0; }
  ul { list-style: none; padding: 0; margin: 0; }
  li { padding: 10px 0; border-top: 1px solid rgba(224,112,32,0.35); font-size: 17px; }
  em { font-style: normal; display: block; margin-top: 2px; color: ${crateColors.warm}; font-size: 13px; }
  .empty { color: ${crateColors.warm}; }
</style>
</head>
<body>
  <h1>Crate record</h1>
  <p class="lead">${escapeCratePage(stackLine)}</p>
  <p class="lead">${escapeCratePage(lineState)}</p>
  <h2>Where each crate sits</h2>
  <ul>${placeLines}</ul>
  <h2>Lifts</h2>
  ${attemptLines}
</body>
</html>`;
}
