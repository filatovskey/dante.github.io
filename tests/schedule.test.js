import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(new URL('../data/schedule.js', import.meta.url), 'utf8'), context);
const { filterSchedule, categoryLabel, schedules } = context.window.USPEH_SCHEDULE;
const fixtures = [{ id: 'a', category: 'amateur' }, { id: 'p', category: 'professional' }, { id: 'pending', category: null }];
test('фильтры показывают только выбранную категорию', () => {
  assert.deepEqual(filterSchedule(fixtures, 'amateur').map(x => x.id), ['a']);
  assert.deepEqual(filterSchedule(fixtures, 'professional').map(x => x.id), ['p']);
  assert.equal(filterSchedule(fixtures, 'all').length, 3);
});
test('добавление и удаление группы не требует изменений фильтра', () => {
  assert.equal(filterSchedule([...fixtures, { id: 'extra', category: 'amateur' }], 'amateur').length, 2);
  assert.deepEqual(filterSchedule(fixtures.filter(x => x.id !== 'p'), 'professional'), []);
});
test('у групп уникальные ID и допустимые категории; неизвестная категория не подменяется', () => {
  assert.equal(new Set(schedules.map(group => group.id)).size, schedules.length);
  for (const group of schedules) { assert.ok([null, 'amateur', 'professional'].includes(group.category)); assert.ok(Array.isArray(group.sessions)); }
  assert.equal(categoryLabel(null), 'Категория уточняется');
});
