import type { TermGroup } from '../schema/curriculum';

export type HeaderSegment =
  | { kind: 'group'; group: TermGroup; span: number }
  | { kind: 'term'; termNumber: number };

/**
 * Builds a left-to-right sequence of header segments for the term grid:
 * contiguous term-group banners (e.g. "First Cycle" spanning terms 1-2)
 * interleaved with plain single-term slots for terms outside any group.
 */
export function buildHeaderSegments(termGroups: TermGroup[], totalTerms: number): HeaderSegment[] {
  const groupByFirstTerm = new Map<number, TermGroup>();
  const coveredTerms = new Set<number>();

  for (const group of termGroups) {
    const sorted = [...group.termNumbers].sort((a, b) => a - b);
    const first = sorted[0];
    groupByFirstTerm.set(first, { ...group, termNumbers: sorted });
    for (const t of sorted) coveredTerms.add(t);
  }

  const segments: HeaderSegment[] = [];
  let term = 1;
  while (term <= totalTerms) {
    const group = groupByFirstTerm.get(term);
    if (group) {
      segments.push({ kind: 'group', group, span: group.termNumbers.length });
      term += group.termNumbers.length;
    } else if (!coveredTerms.has(term)) {
      segments.push({ kind: 'term', termNumber: term });
      term += 1;
    } else {
      // Term belongs to a group but isn't its first term (out-of-order data); skip.
      term += 1;
    }
  }

  return segments;
}
