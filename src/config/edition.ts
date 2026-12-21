/**
 * The conference edition this site presents.
 *
 * Once an edition has ended the site becomes its archive: public pages render from the
 * snapshot in `src/data/editions/<year>`, and nothing can be bought. Start the next
 * edition by updating these values and the copy; admin tools always read live data.
 */
export const edition: { year: number; hasEnded: boolean; archivedOn: string } = {
  year: 2026,
  hasEnded: true,
  /** Date the archive was frozen, reported to search engines as the last change. */
  archivedOn: '2026-12-21',
};
