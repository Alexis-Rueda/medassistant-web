const BADGE_CLASS: Record<string, string> = {
  MILD: 'badge badge-success',
  MODERATE: 'badge badge-warning',
  SEVERE: 'badge badge-error',
  LOW: 'badge badge-success',
  MEDIUM: 'badge badge-warning',
  HIGH: 'badge badge-error',
  EMERGENCY: 'badge badge-error',
};

export function severityBadgeClass(value: string): string {
  return BADGE_CLASS[value] ?? 'badge badge-outline';
}
