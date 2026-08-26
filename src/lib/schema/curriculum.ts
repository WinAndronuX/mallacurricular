/**
 * Universal curriculum schema.
 *
 * Designed to represent degree programs ("mallas curriculares") from any
 * university in the world, regardless of local naming conventions
 * (semester/trimester/quarter, credit systems, prerequisite rules, etc).
 *
 * A single curriculum file describes one program (e.g. a Bachelor's degree)
 * offered by one department/faculty of one institution.
 */
import { z } from 'zod';

/** ISO 3166-1 alpha-2 country code, lowercase (e.g. "mx", "us", "es"). */
export const CountryCodeSchema = z
  .string()
  .regex(/^[a-z]{2}$/, 'Must be a lowercase ISO 3166-1 alpha-2 code');

/** How academic terms are divided at this institution. */
export const TermUnitSchema = z.enum([
  'semester',
  'trimester',
  'quarter',
  'year',
  'block',
]);
export type TermUnit = z.infer<typeof TermUnitSchema>;

/** Credit accounting system used to weigh courses. Institutions vary widely. */
export const CreditSystemSchema = z.enum([
  'ects', // European Credit Transfer System
  'us-credit-hour', // United States Carnegie unit / credit hour
  'uk-cats', // UK Credit Accumulation and Transfer Scheme
  'sats', // Sistema de Asignación y Transferencia de Créditos Académicos (Mexico)
  'other',
]);
export type CreditSystem = z.infer<typeof CreditSystemSchema>;

/** Whether a course is required or elective. */
export const CourseKindSchema = z.enum(['mandatory', 'elective']);
export type CourseKind = z.infer<typeof CourseKindSchema>;

/** A learner's progress state for a given course. */
export const CourseStatusSchema = z.enum([
  'approved',
  'failed',
  'in-progress',
  'pending',
]);
export type CourseStatus = z.infer<typeof CourseStatusSchema>;

/** Relation a prerequisite course must satisfy relative to the learner's state. */
export const CourseRelationSchema = z.enum([
  'passed', // must be approved
  'taken', // must have been attempted (approved or failed)
  'in-progress', // must be at least currently in-progress (or already taken)
]);
export type CourseRelation = z.infer<typeof CourseRelationSchema>;

/**
 * A single prerequisite requirement. Modeled as a discriminated union so new
 * requirement kinds can be added without breaking existing data.
 */
export const PrerequisiteSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('course'),
    courseId: z.string(),
    relation: CourseRelationSchema,
  }),
  z.object({
    type: z.literal('term-group-complete'),
    groupId: z.string(),
  }),
  z.object({
    type: z.literal('credits-threshold'),
    minCredits: z.number().nonnegative(),
  }),
  z.object({
    type: z.literal('credits-percentage'),
    minPercent: z.number().min(0).max(100),
  }),
  z.object({
    type: z.literal('custom'),
    description: z.string(),
  }),
]);
export type Prerequisite = z.infer<typeof PrerequisiteSchema>;

/**
 * A named group of terms treated as a unit for gating purposes (e.g. UANL's
 * "Primer Ciclo" requiring semesters 1-2 to be fully approved before
 * unlocking semester 3+). Optional — most curricula won't need it.
 */
export const TermGroupSchema = z.object({
  id: z.string(),
  name: z.string(),
  termNumbers: z.array(z.number().int().positive()).min(1),
});
export type TermGroup = z.infer<typeof TermGroupSchema>;

/** A single course/subject within the curriculum. */
export const CourseSchema = z.object({
  id: z.string(),
  /** Institution-specific area/department code, e.g. "ACFB", "CS", "MATH". */
  areaCode: z.string().optional(),
  code: z.string().optional(),
  name: z.string(),
  credits: z.number().nonnegative(),
  termNumber: z.number().int().positive(),
  kind: CourseKindSchema,
  prerequisites: z.array(PrerequisiteSchema).default([]),
});
export type Course = z.infer<typeof CourseSchema>;

/** Degree level awarded upon completion. */
export const DegreeLevelSchema = z.enum([
  'associate',
  'bachelor',
  'master',
  'doctorate',
  'diploma',
  'other',
]);
export type DegreeLevel = z.infer<typeof DegreeLevelSchema>;

export const InstitutionSchema = z.object({
  code: z.string(),
  name: z.string(),
});
export type Institution = z.infer<typeof InstitutionSchema>;

export const FacultySchema = z.object({
  code: z.string(),
  name: z.string(),
});
export type Faculty = z.infer<typeof FacultySchema>;

export const ProgramInfoSchema = z.object({
  code: z.string(),
  name: z.string(),
  degreeLevel: DegreeLevelSchema,
  /** BCP 47 language tag of instruction, e.g. "es", "en-US". */
  languageOfInstruction: z.string(),
});
export type ProgramInfo = z.infer<typeof ProgramInfoSchema>;

/**
 * Rules constraining how far ahead a student may enroll in courses relative
 * to the lowest term they still have pending (i.e. not yet approved and not
 * currently in-progress). Optional — most curricula won't restrict this.
 */
export const AdvancementRulesSchema = z.object({
  /**
   * Maximum number of terms ahead of the lowest pending term a student may
   * enroll in. E.g. if the lowest pending course is in term 3 and
   * `maxTermsAhead` is 2, courses up to term 5 may be enrolled in, but not
   * term 6+. `undefined`/absent means no limit.
   */
  maxTermsAhead: z.number().int().positive().optional(),
  /**
   * If true, a student may enroll in courses from more advanced terms even
   * if enrollable courses remain in their lowest pending term, as long as
   * those enrollable courses are not required to unlock the more advanced
   * ones (e.g. having enrolled in all enrollable term-6 courses unlocks
   * advancing into term 7, even with unenrolled/failed term-6 courses still
   * pending). If false, all enrollable courses in every lower term must be
   * enrolled before advancing. Defaults to false.
   */
  allowAdvancingBeyondPendingTerm: z.boolean().default(false),
});
export type AdvancementRules = z.infer<typeof AdvancementRulesSchema>;

/** Top-level curriculum document. */
export const CurriculumSchema = z.object({
  schemaVersion: z.literal('1.0'),
  country: CountryCodeSchema,
  institution: InstitutionSchema,
  faculty: FacultySchema,
  program: ProgramInfoSchema,
  creditSystem: CreditSystemSchema,
  termUnit: TermUnitSchema,
  totalTerms: z.number().int().positive(),
  totalCredits: z.number().nonnegative(),
  termGroups: z.array(TermGroupSchema).default([]),
  advancementRules: AdvancementRulesSchema.optional(),
  courses: z.array(CourseSchema).min(1),
});
export type Curriculum = z.infer<typeof CurriculumSchema>;

export function parseCurriculum(data: unknown): Curriculum {
  return CurriculumSchema.parse(data);
}

export function safeParseCurriculum(data: unknown) {
  return CurriculumSchema.safeParse(data);
}

/** Stable identity for a curriculum, used as its storage/routing key. */
export function getCurriculumId(curriculum: Curriculum): string {
  return `${curriculum.country}-${curriculum.institution.code}-${curriculum.faculty.code}-${curriculum.program.code}`;
}
