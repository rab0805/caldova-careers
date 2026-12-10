import { describe, it, expect } from 'vitest';
import { filterJobs, sortByNewest, formatPostedDate } from './jobs';
import type { Job } from '../types/job';

/** Create a job fixture with optional department and location overrides. */
function makeJob(
    slug: string,
    postedDate: string,
    department = 'Technology',
    location = 'Remote',
): Job {
    return {
        slug,
        title: `Role ${slug}`,
        department,
        location,
        type: 'Full-time',
        remote: true,
        postedDate,
        summary: 'A role.',
    };
}

describe('sortByNewest', () => {
    it('orders jobs by posted date, newest first', () => {
        const jobs = [
            makeJob('a', '2027-01-01'),
            makeJob('b', '2027-03-15'),
            makeJob('c', '2027-02-10'),
        ];
        expect(sortByNewest(jobs).map((j) => j.slug)).toEqual(['b', 'c', 'a']);
    });

    it('does not mutate the input array', () => {
        const jobs = [makeJob('a', '2027-01-01'), makeJob('b', '2027-03-15')];
        const original = jobs.map((j) => j.slug);
        sortByNewest(jobs);
        expect(jobs.map((j) => j.slug)).toEqual(original);
    });
});

describe('filterJobs', () => {
    const jobs = [
        makeJob('frontend', '2027-01-03', 'Technology', 'Remote'),
        makeJob('platform', '2027-01-02', 'Technology', 'Woodinville, WA, USA'),
        makeJob('security', '2027-01-01', 'Security', 'Mumbai, India'),
        makeJob('finance', '2026-12-31', 'Finance', 'Woodinville, WA, USA'),
    ];

    it('filters by one or more departments when no locations are selected', () => {
        expect(filterJobs(jobs, ['Technology', 'Security'], []).map((job) => job.slug)).toEqual([
            'frontend',
            'platform',
            'security',
        ]);
    });

    it('filters by one or more locations when no departments are selected', () => {
        expect(
            filterJobs(jobs, [], ['Remote', 'Mumbai, India']).map((job) => job.slug),
        ).toEqual(['frontend', 'security']);
    });

    it('combines departments and locations with AND while matching values within each with OR', () => {
        expect(
            filterJobs(
                jobs,
                ['Technology', 'Security'],
                ['Remote', 'Mumbai, India'],
            ).map((job) => job.slug),
        ).toEqual(['frontend', 'security']);
    });

    it('returns all jobs when no filters are selected and an empty array when none match', () => {
        expect(filterJobs(jobs, [], [])).toEqual(jobs);
        expect(filterJobs(jobs, ['Security'], ['Woodinville, WA, USA'])).toEqual([]);
        expect(filterJobs([], [], [])).toEqual([]);
    });

    it('does not mutate the input array', () => {
        const original = [...jobs];
        filterJobs(jobs, ['Finance'], []);
        expect(jobs).toEqual(original);
    });
});

describe('formatPostedDate', () => {
    it('formats an ISO date as a readable string', () => {
        expect(formatPostedDate('2027-01-05')).toBe('January 5, 2027');
    });

    it('returns the raw value when the date is unparseable', () => {
        expect(formatPostedDate('not-a-date')).toBe('not-a-date');
    });
});
