/**
 * Pure, side-effect-free helpers for working with job postings.
 *
 * These operate on plain `Job[]` arrays (already loaded from the content
 * collection by the calling page) so they can be unit tested without the Astro
 * content runtime or a database.
 */
import type { Job } from '../types/job';

/** Return jobs sorted by posted date, newest first (does not mutate input). */
export function sortByNewest(jobs: Job[]): Job[] {
    return [...jobs].sort(
        (a, b) => new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime(),
    );
}

/**
 * Filter jobs by department and location without mutating the input.
 *
 * Values within each selection are alternatives; both nonempty selections
 * must match. An empty selection does not restrict that field.
 *
 * @param jobs - Jobs in their desired display order.
 * @param departments - Selected department values.
 * @param locations - Selected location values.
 * @returns Matching jobs in their original order.
 */
export function filterJobs(
    jobs: Job[],
    departments: string[],
    locations: string[],
): Job[] {
    return jobs.filter(
        (job) =>
            (departments.length === 0 || departments.includes(job.department)) &&
            (locations.length === 0 || locations.includes(job.location)),
    );
}

/**
 * Format an ISO-8601 date as a human-readable posted date,
 * e.g. "January 5, 2027". Falls back to the raw value if unparseable.
 */
export function formatPostedDate(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return iso;
    }
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
    });
}
