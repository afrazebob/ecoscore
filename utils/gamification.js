export const XP_PER_CHECKIN = 50;
export const POINTS_PER_BENEFIT = 200;
export const HOURS_PER_BENEFIT = 1; // extension hours per 200 points (adjust if the instructor defines another value)
export const WATER_LITERS_PER_KG = 28;

const LEVELS = [
  { minimum: 0, name: 'Separador Consciente', icon: 'leaf-outline' },
  { minimum: 200, name: 'Guardião Ecológico', icon: 'shield-checkmark' },
  { minimum: 500, name: 'Herói da Reciclagem', icon: 'trophy' },
];

export function getLevel(points) {
  const reached = LEVELS.filter((n) => points >= n.minimum);
  return reached[reached.length - 1];
}

export function getNextLevel(points) {
  return LEVELS.find((n) => n.minimum > points) || null;
}

export function calculateImpact(totalKg) {
  return {
    wasteKg: Number(totalKg || 0).toFixed(1),
    waterLiters: Math.round(Number(totalKg || 0) * WATER_LITERS_PER_KG),
  };
}

export function getBenefitProgress(points) {
  const currentPoints = points % POINTS_PER_BENEFIT;
  return { currentPoints, target: POINTS_PER_BENEFIT, fraction: currentPoints / POINTS_PER_BENEFIT };
}

export function getExtensionHours(points) {
  return Math.floor(points / POINTS_PER_BENEFIT) * HOURS_PER_BENEFIT;
}
