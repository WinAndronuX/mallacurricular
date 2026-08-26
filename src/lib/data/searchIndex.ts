import { curricula, type CurriculumEntry } from './curricula';

export interface CurriculumSearchEntry {
  id: string;
  entry: CurriculumEntry;
  searchText: string;
  country: string;
  institutionCode: string;
  institutionName: string;
  facultyCode: string;
  facultyName: string;
  programCode: string;
  programName: string;
  degreeLevel: string;
}

const DIACRITICS_PATTERN = /[̀-ͯ]/g;

export function normalize(value: string): string {
  return value.normalize('NFD').replace(DIACRITICS_PATTERN, '').toLowerCase().trim();
}

export const searchIndex: CurriculumSearchEntry[] = curricula.map((entry) => {
  const c = entry.curriculum;
  const searchText = normalize(
    [
      c.program.name,
      c.program.code,
      c.institution.name,
      c.institution.code,
      c.faculty.name,
      c.faculty.code,
      c.country,
    ].join(' '),
  );
  return {
    id: entry.id,
    entry,
    searchText,
    country: c.country,
    institutionCode: c.institution.code,
    institutionName: c.institution.name,
    facultyCode: c.faculty.code,
    facultyName: c.faculty.name,
    programCode: c.program.code,
    programName: c.program.name,
    degreeLevel: c.program.degreeLevel,
  };
});

export interface FacetOption {
  value: string;
  label: string;
}

function uniqueFacets(entries: CurriculumSearchEntry[], key: (e: CurriculumSearchEntry) => [string, string]): FacetOption[] {
  const seen = new Map<string, string>();
  for (const entry of entries) {
    const [value, label] = key(entry);
    if (!seen.has(value)) seen.set(value, label);
  }
  return [...seen.entries()]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

export function getCountryFacets(): FacetOption[] {
  return uniqueFacets(searchIndex, (e) => [e.country, e.country.toUpperCase()]);
}

export function getInstitutionFacets(country: string | null): FacetOption[] {
  const scoped = country ? searchIndex.filter((e) => e.country === country) : searchIndex;
  return uniqueFacets(scoped, (e) => [e.institutionCode, e.institutionName]);
}

export function getFacultyFacets(country: string | null, institutionCode: string | null): FacetOption[] {
  const scoped = searchIndex.filter(
    (e) => (!country || e.country === country) && (!institutionCode || e.institutionCode === institutionCode),
  );
  return uniqueFacets(scoped, (e) => [e.facultyCode, e.facultyName]);
}

export interface SearchFilters {
  query: string;
  country: string | null;
  institutionCode: string | null;
  facultyCode: string | null;
}

export function searchCurricula(filters: SearchFilters): CurriculumSearchEntry[] {
  const q = normalize(filters.query);
  return searchIndex.filter((e) => {
    if (filters.country && e.country !== filters.country) return false;
    if (filters.institutionCode && e.institutionCode !== filters.institutionCode) return false;
    if (filters.facultyCode && e.facultyCode !== filters.facultyCode) return false;
    if (q && !e.searchText.includes(q)) return false;
    return true;
  });
}
