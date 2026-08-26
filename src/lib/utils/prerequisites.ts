import type { Course, Curriculum, CourseStatus, Prerequisite } from '../schema/curriculum';

export interface PrerequisiteCheckResult {
  prerequisite: Prerequisite;
  satisfied: boolean;
}

export interface CourseEvaluation {
  isUnlocked: boolean;
  checks: PrerequisiteCheckResult[];
}

export type ProgressMap = Record<string, CourseStatus>;

export function isTermGroupComplete(
  curriculum: Curriculum,
  groupId: string,
  progress: ProgressMap,
): boolean {
  const group = curriculum.termGroups.find((g) => g.id === groupId);
  if (!group) return false;
  const termSet = new Set(group.termNumbers);
  const groupCourses = curriculum.courses.filter((c) => termSet.has(c.termNumber));
  if (groupCourses.length === 0) return false;
  return groupCourses.every((c) => progress[c.id] === 'approved');
}

export function getTotalPassedCredits(curriculum: Curriculum, progress: ProgressMap): number {
  return curriculum.courses.reduce((total, course) => {
    return progress[course.id] === 'approved' ? total + course.credits : total;
  }, 0);
}

function checkPrerequisite(
  curriculum: Curriculum,
  prerequisite: Prerequisite,
  progress: ProgressMap,
): boolean {
  switch (prerequisite.type) {
    case 'term-group-complete':
      return isTermGroupComplete(curriculum, prerequisite.groupId, progress);
    case 'credits-percentage': {
      const current = getTotalPassedCredits(curriculum, progress);
      const required = Math.ceil(curriculum.totalCredits * (prerequisite.minPercent / 100));
      return current >= required;
    }
    case 'credits-threshold': {
      const current = getTotalPassedCredits(curriculum, progress);
      return current >= prerequisite.minCredits;
    }
    case 'course': {
      const status = progress[prerequisite.courseId];
      switch (prerequisite.relation) {
        case 'passed':
          return status === 'approved';
        case 'taken':
          return status === 'approved' || status === 'failed';
        case 'in-progress':
          return status === 'approved' || status === 'failed' || status === 'in-progress';
      }
      break;
    }
    case 'custom':
      return false;
  }
}

function isPrerequisitesSatisfied(
  curriculum: Curriculum,
  course: Course,
  progress: ProgressMap,
): boolean {
  return course.prerequisites.every((prerequisite) =>
    checkPrerequisite(curriculum, prerequisite, progress),
  );
}

function isPending(status: CourseStatus | undefined): boolean {
  return status !== 'approved' && status !== 'in-progress';
}

/**
 * Lowest term number that still has a course pending (not approved and not
 * in-progress). `undefined` when nothing is pending (every course has been
 * approved or is in-progress).
 */
function getLowestPendingTerm(curriculum: Curriculum, progress: ProgressMap): number | undefined {
  const pendingTerms = curriculum.courses
    .filter((c) => isPending(progress[c.id]))
    .map((c) => c.termNumber);
  return pendingTerms.length > 0 ? Math.min(...pendingTerms) : undefined;
}

/**
 * Applies `curriculum.advancementRules` (if any) on top of a course's own
 * prerequisites: caps how many terms ahead of the lowest pending term a
 * student may enroll in, and optionally requires every currently-enrollable
 * course in the intervening terms to already be enrolled before advancing.
 */
export function checkAdvancementRules(
  curriculum: Curriculum,
  course: Course,
  progress: ProgressMap,
): boolean {
  const rules = curriculum.advancementRules;
  if (!rules) return true;

  const lowestPendingTerm = getLowestPendingTerm(curriculum, progress);
  if (lowestPendingTerm === undefined || course.termNumber <= lowestPendingTerm) return true;

  if (
    rules.maxTermsAhead !== undefined &&
    course.termNumber - lowestPendingTerm > rules.maxTermsAhead
  ) {
    return false;
  }

  if (!rules.allowAdvancingBeyondPendingTerm) {
    const blockingIntervening = curriculum.courses.some(
      (c) =>
        c.termNumber >= lowestPendingTerm &&
        c.termNumber < course.termNumber &&
        isPending(progress[c.id]) &&
        isPrerequisitesSatisfied(curriculum, c, progress),
    );
    if (blockingIntervening) return false;
  }

  return true;
}

export function evaluateCourse(
  curriculum: Curriculum,
  course: Course,
  progress: ProgressMap,
): CourseEvaluation {
  const checks = course.prerequisites.map((prerequisite) => ({
    prerequisite,
    satisfied: checkPrerequisite(curriculum, prerequisite, progress),
  }));
  const prerequisitesSatisfied = checks.every((check) => check.satisfied);
  const isUnlocked =
    prerequisitesSatisfied && checkAdvancementRules(curriculum, course, progress);
  return { isUnlocked, checks };
}

export function getDependentCourses(curriculum: Curriculum, courseId: string): Course[] {
  return curriculum.courses.filter((course) =>
    course.prerequisites.some((p) => p.type === 'course' && p.courseId === courseId),
  );
}

export function getDirectPrerequisiteCourseIds(course: Course): string[] {
  return course.prerequisites
    .filter((p): p is Extract<Prerequisite, { type: 'course' }> => p.type === 'course')
    .map((p) => p.courseId);
}

/**
 * Breadth-first traversal of the prerequisite graph, walking backward from
 * `courseId` through direct course prerequisites to collect the full chain
 * of courses that must be taken before it (including the course itself).
 */
export function getPrerequisiteChain(curriculum: Curriculum, courseId: string): Set<string> {
  const visited = new Set<string>([courseId]);
  const queue: string[] = [courseId];

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const current = curriculum.courses.find((c) => c.id === currentId);
    if (!current) continue;

    for (const prereqId of getDirectPrerequisiteCourseIds(current)) {
      if (!visited.has(prereqId)) {
        visited.add(prereqId);
        queue.push(prereqId);
      }
    }
  }

  return visited;
}
