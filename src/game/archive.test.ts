import { expect, test } from 'vitest';
import { Archive } from './archive';

test('discoveries are idempotent and each event unlocks its matching record', () => {
  const archive = new Archive();
  expect(archive.progress).toBe(0);
  archive.discover('inspect-repair-notes');
  archive.discover('inspect-repair-notes');
  expect(archive.progress).toBe(1);
  expect(archive.entries.map(entry => entry.discovered)).toEqual([true, false, false]);
  archive.discover('solve-aqueduct-mechanism');
  archive.discover('recover-guardian-record');
  expect(archive.progress).toBe(3);
});
