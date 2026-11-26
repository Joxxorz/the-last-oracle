import { expect, test } from 'vitest';
import { getExit, zoneExits, type ZoneId } from './zones';

test('every exit has a return route and spawns outside exit activation range', () => {
  for (const zone of Object.keys(zoneExits) as ZoneId[]) {
    for (const exit of zoneExits[zone]) {
      expect(getExit(zone, exit)).toBe(exit);
      expect(zoneExits[exit.to].some(candidate => candidate.to === zone)).toBe(true);
      expect(getExit(exit.to, exit.arrival)).toBeUndefined();
    }
  }
});
