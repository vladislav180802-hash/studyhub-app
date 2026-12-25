export const cefrLevels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const level = value => cefrLevels.includes(value) ? value : '';
function numeric(value, name) {
  if (value === '' || value === null || value === undefined) return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0.5 || n > 9 || !Number.isInteger(n * 2)) throw new Error(`${name}: укажи значение от 0,5 до 9 с шагом 0,5.`);
  return n;
}
export function parseProfile(raw = {}) {
  const profile = {
    currentLevel: level(raw.currentLevel), minimumLevel: level(raw.minimumLevel), targetLevel: level(raw.targetLevel),
    minimumIelts: numeric(raw.minimumIelts, 'Минимальный IELTS'), targetIeltsFrom: numeric(raw.targetIeltsFrom, 'Цель IELTS от'), targetIeltsTo: numeric(raw.targetIeltsTo, 'Цель IELTS до'),
    year: String(raw.year ?? '').trim(), field: String(raw.field ?? '').trim().slice(0, 100), learningStage: String(raw.learningStage ?? '').trim().slice(0, 100)
  };
  if (profile.minimumLevel && profile.targetLevel && cefrLevels.indexOf(profile.minimumLevel) > cefrLevels.indexOf(profile.targetLevel)) throw new Error('Минимальный уровень CEFR не может быть выше целевого.');
  if ((profile.targetIeltsFrom === null) !== (profile.targetIeltsTo === null)) throw new Error('Укажи обе границы цели IELTS или оставь обе пустыми.');
  if (profile.targetIeltsFrom !== null && profile.targetIeltsFrom > profile.targetIeltsTo) throw new Error('Нижняя граница цели IELTS не может быть выше верхней.');
  if (profile.minimumIelts !== null && profile.targetIeltsFrom !== null && profile.minimumIelts > profile.targetIeltsFrom) throw new Error('Минимальный IELTS не может быть выше нижней границы цели.');
  if (profile.year && (!/^\d{4}$/.test(profile.year) || Number(profile.year) < 1900 || Number(profile.year) > 2100)) throw new Error('Год должен содержать четыре цифры.');
  return profile;
}
export function progressToTarget(band, profile) {
  if (band === null || !Number.isFinite(band) || !profile?.targetIeltsTo) return null;
  return Math.max(0, Math.min(100, Math.round(band / profile.targetIeltsTo * 100)));
}
