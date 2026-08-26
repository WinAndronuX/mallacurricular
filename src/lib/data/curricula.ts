import { getCurriculumId, safeParseCurriculum, type Curriculum } from '../schema/curriculum';

export interface CurriculumEntry {
  id: string;
  curriculum: Curriculum;
}

const modules = import.meta.glob('/src/data/**/*.json', { eager: true }) as Record<
  string,
  { default: unknown }
>;

export const curricula: CurriculumEntry[] = Object.entries(modules)
  .map(([path, mod]): CurriculumEntry | null => {
    const result = safeParseCurriculum(mod.default);
    if (!result.success) {
      console.error(`Invalid curriculum data at ${path}:`, result.error.format());
      return null;
    }
    return { id: getCurriculumId(result.data), curriculum: result.data };
  })
  .filter((entry): entry is CurriculumEntry => entry !== null)
  .sort((a, b) => a.curriculum.program.name.localeCompare(b.curriculum.program.name));
