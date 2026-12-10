import type { MagazineIssue, MagazinePeriodicity, Price } from "./magdb";

/**
 * The summary shows a fact only if MagDB has it for at least this share of the issues.
 * Otherwise, the summary would show the fact of a few issues as the fact of the magazine.
 */
const MIN_COVERAGE = 0.5;

export type IssuerRun = { name: string; firstYear: number | null; lastYear: number | null };

export type DatedPrice = { price: Price; year: number | null };

/** Facts about a magazine from the MagDB data of its issues, see `summarizeMagazine` */
export type MagazineSummary = {
    firstYear: number | null;
    lastYear: number | null;
    issueCount: number;
    specialIssueCount: number;
    periodicity: MagazinePeriodicity | null;
    /** The publishers in the order of their issues; empty if unknown */
    issuers: IssuerRun[];
    pageCount: { min: number; max: number } | null;
    /** The price of the first and of the last issue that has a price */
    prices: { first: DatedPrice; last: DatedPrice } | null;
    /** The name suffixes of the versions, such as "CD" and "DVD"; empty if there are fewer than two */
    editions: string[];
    /** The number of issues that we have, or null if MagDB does not know it */
    haveCount: number | null;
};

/** @param issues All issues of the magazine, in catalog order */
export function summarizeMagazine(issues: MagazineIssue[]): MagazineSummary {
    const covered = (has: (issue: MagazineIssue) => boolean) =>
        issues.length > 0 && issues.filter(has).length / issues.length >= MIN_COVERAGE;

    const years = issues.flatMap((issue) => issue.published_year ?? []);

    let periodicity: MagazinePeriodicity | null = null;
    if (covered((issue) => issue.periodicity !== null)) {
        const counts = new Map<MagazinePeriodicity, number>();
        for (const issue of issues) {
            if (issue.periodicity) {
                counts.set(issue.periodicity, (counts.get(issue.periodicity) ?? 0) + 1);
            }
        }
        periodicity = [...counts].sort((a, b) => b[1] - a[1])[0][0];
    }

    const issuers: IssuerRun[] = [];
    if (covered((issue) => !!issue.issuer)) {
        for (const issue of issues) {
            if (!issue.issuer) continue;
            const run = issuers.at(-1);
            const year = issue.published_year;
            if (run?.name === issue.issuer) {
                if (year !== null) {
                    run.firstYear = Math.min(run.firstYear ?? year, year);
                    run.lastYear = Math.max(run.lastYear ?? year, year);
                }
            } else {
                issuers.push({ name: issue.issuer, firstYear: year, lastYear: year });
            }
        }
    }

    const pageCounts = issues.flatMap((issue) => issue.page_count ?? []);
    const pageCount = covered((issue) => issue.page_count !== null)
        ? { min: Math.min(...pageCounts), max: Math.max(...pageCounts) }
        : null;

    const dated = (issue: MagazineIssue): DatedPrice | [] => {
        const price = issue.versions.flatMap((version) => version.prices ?? [])[0];
        return price ? { price, year: issue.published_year } : [];
    };
    const datedPrices = issues.flatMap(dated);
    const prices = covered((issue) => !Array.isArray(dated(issue)))
        ? { first: datedPrices[0], last: datedPrices.at(-1)! }
        : null;

    // Of each edition, the spelling of its first version, e.g. "CD" for "cd" and "CD"
    const editionCounts = new Map<string, { name: string; count: number }>();
    for (const version of issues.flatMap((issue) => issue.versions)) {
        if (!version.name_suffix) continue;
        const key = version.name_suffix.toLowerCase();
        const edition = editionCounts.get(key) ?? { name: version.name_suffix, count: 0 };
        edition.count++;
        editionCounts.set(key, edition);
    }
    const repeatedEditions = [...editionCounts.values()].filter(({ count }) => count > 1);
    const editions = repeatedEditions.length > 1 ? repeatedEditions.map(({ name }) => name) : [];

    const haveCount = covered((issue) => issue.versions.some((version) => version.status !== null))
        ? issues.filter((issue) => issue.versions.some((version) => version.status === "have"))
              .length
        : null;

    return {
        firstYear: years.length ? Math.min(...years) : null,
        lastYear: years.length ? Math.max(...years) : null,
        issueCount: issues.length,
        specialIssueCount: issues.filter((issue) => issue.is_special_issue).length,
        periodicity,
        issuers,
        pageCount,
        prices,
        editions,
        haveCount,
    };
}
