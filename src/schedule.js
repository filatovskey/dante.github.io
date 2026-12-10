// Только подтверждённые данные. Пустые поля — не утверждение о действующих группах.
// category: 'amateur' | 'professional' | null (категория ещё не подтверждена).
// sessions: [{ days: ['Пн', 'Ср'], start: '18:00', end: '19:00' }]
export const scheduleCategories = [
  { id: 'all', label: 'Все группы' },
  { id: 'amateur', label: 'Любители' },
  { id: 'professional', label: 'Профессиональная подготовка' },
];
export const schedules = [
  { id: 'junior', name: 'Младшая группа', age: '', category: null, sessions: [] },
  { id: 'middle', name: 'Средняя группа', age: '', category: null, sessions: [] },
  { id: 'senior', name: 'Старшая группа', age: '', category: null, sessions: [] },
];
export function filterSchedule(groups, category) {
  return category === 'all' ? groups : groups.filter(group => group.category === category);
}
export function categoryLabel(category) {
  return scheduleCategories.find(item => item.id === category && item.id !== 'all')?.label || 'Категория уточняется';
}
