export const archiveEntries = {
  'repair-notes': {
    title: 'Workshop Repair Notes',
    description: 'The workshop’s instructions for reassembling a damaged Relic.',
  },
  'aqueduct-mechanism': {
    title: 'Aqueduct Mechanism',
    description: 'A record of the mechanism that regulates the old aqueduct.',
  },
  'guardian-record': {
    title: 'Guardian Record',
    description: 'A record concerning the guardian of the old aqueduct.',
  },
} as const;

export type ArchiveEntryId = keyof typeof archiveEntries;
export type DiscoveryEvent = 'inspect-repair-notes' | 'solve-aqueduct-mechanism' | 'recover-guardian-record';

const entryForEvent: Record<DiscoveryEvent, ArchiveEntryId> = {
  'inspect-repair-notes': 'repair-notes',
  'solve-aqueduct-mechanism': 'aqueduct-mechanism',
  'recover-guardian-record': 'guardian-record',
};

export class Archive {
  private readonly discoveries = new Set<ArchiveEntryId>();

  discover(event: DiscoveryEvent): void {
    this.discoveries.add(entryForEvent[event]);
  }

  get progress(): number {
    return this.discoveries.size;
  }

  get entries() {
    return (Object.keys(archiveEntries) as ArchiveEntryId[]).map(id => ({
      id,
      ...archiveEntries[id],
      discovered: this.discoveries.has(id),
    }));
  }
}
