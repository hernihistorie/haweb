// common

import type { LocalizedString } from "$src/types";
import type { Logo } from "./logo";

export const MAGDB_ORIGIN = "https://casopisy.herniarchiv.cz";
export const MAGDB_BASE_URL = `${MAGDB_ORIGIN}/public-magdb`;

export type IssueStatus = "have" | "dont_have" | "problems" | "existence_unconfirmed" | null;

export type MagazinePeriodicity =
    | "w" // weekly
    | "bw" // biweekly
    | "m" // monthly
    | "bm" // bimonthly
    | "q" // quarterly
    | "a" // annually
    | "np"; // non_periodical

export type MagDBFile = {
    path: string;
    thumbnail_path: string;
};

/** The MagDB file id in a file path such as /files/10126/GameStar_02_1999-02_p1.jpg */
export function magdbFileId(file: MagDBFile): number | null {
    const match = file.path.match(/^\/files\/(\d+)\//);
    return match ? Number(match[1]) : null;
}

export type Price = {
    value: number;
    currency: string;
};

// catalog (/public-magdb/catalog.yaml)

export type CatalogMagazine = {
    id: number;
    slug: string | null;
    title: string;
    description: string;
    logos?: Logo[];
    /** Years of the first and last issue, null when no issue has a year */
    first_year?: number | null;
    last_year?: number | null;
    issue_count?: number;
    /** Issues of which we have at least one version */
    have_count?: number;
    /** From the publisher of the most issues to the publisher of the fewest */
    issuers?: string[];
};

export type Catalog = {
    magazines: CatalogMagazine[];
};

// magazine detail (/public-magdb/catalog/magazine-detail/<id>.yaml)

export type MagazineVersion = {
    id: number;
    name_suffix: string;
    status: IssueStatus;
    cover_pages: MagDBFile[];
    index_pages: MagDBFile[];
    prices: Price[];
};

export type MagazineIssue = {
    id: number;
    current_magazine_name: string;
    issue_number: number | null;
    calendar_id: string | null;
    issue_title: string;
    is_special_issue: boolean;
    published_day: number | null;
    published_month: number | null;
    published_year: number | null;
    periodicity: MagazinePeriodicity | null;
    page_count: number | null;
    note: string | null;
    issuer: string | null;
    scan_url?: string | null;
    versions: MagazineVersion[];
};

/**
 * The short name of an issue, without the magazine name: the calendar id ("2/1999") or else the
 * issue number ("#1"), then the issue title if there is one ("speciál HoMM V", "7-8/2005 – #7+#8")
 */
export function issueLabel(
    issue: Pick<MagazineIssue, "calendar_id" | "issue_number" | "issue_title">,
): string {
    const number =
        issue.calendar_id ?? (issue.issue_number !== null ? `#${issue.issue_number}` : null);
    const title = issue.issue_title?.trim() || null;
    return [number, title].filter((part) => part !== null).join(" – ");
}

/** Lowercase ASCII words with hyphens between them: "speciál HoMM V" → "special-homm-v" */
function slugify(text: string): string {
    return text
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

/** The fields that identify an issue in its magazine */
export type IssueIdentity = Pick<
    MagazineIssue,
    "id" | "issue_number" | "issue_title" | "calendar_id"
>;

/**
 * The part of an issue page URL that identifies the issue in its magazine. In this order:
 * the issue number ("212"), the slug of the issue title ("special-homm-v", "7-8" from "#7+#8"),
 * the slug of the calendar id ("5-2002"), the MagDB id ("id-1047").
 * The build fails if two issues of one magazine get the same segment.
 */
export function issueUrlSegment(issue: IssueIdentity): string {
    if (issue.issue_number !== null) return String(issue.issue_number);
    for (const text of [issue.issue_title, issue.calendar_id]) {
        const slug = slugify(text ?? "");
        if (slug) return slug;
    }
    return `id-${issue.id}`;
}

/**
 * The path of an issue page, without the language prefix
 * @param magazineId The magazine's slug, or its id if it has no slug
 */
export function issuePath(magazineId: string | number, issue: IssueIdentity): string {
    return `/magazines/catalog/${magazineId}/issues/${issueUrlSegment(issue)}/`;
}

export type MagazineLinks = {
    archive_org: string | null;
    oldgames_sk: string | null;
    ndk_cz: string | null;
    dikda_sk: string | null;
    level_archiv: string | null;
    wikipedia: string | null;
    wikidata: string | null;
    arbitrary: string | null;
    arbitrary_title: string | null;
};

export type MagazineInfo = {
    id: number;
    slug: string | null;
    title: string;
    description: { cs: string | null; en: string | null };
    blurb: { cs: string | null; en: string | null };
    links: MagazineLinks;
    url_issue_scan_template: string | null;
    logos?: Logo[];
};

// /** year as string (e.g. "2024"), "Speciály" for special issues, or "null" for unknown */
// export type IssueYear = `${number}` | "Speciály" | "null";
export type IssueYear = string;

/** The URL segments of the groups in `issues_by_year` that are not years */
const YEAR_GROUP_URL_SEGMENTS: Record<IssueYear, string> = {
    Speciály: "specials",
    None: "other",
};

/** The URL segment of a group in `issues_by_year`: "1994", "specials" or "other" */
export function yearUrlSegment(year: IssueYear): string {
    return YEAR_GROUP_URL_SEGMENTS[year] ?? year;
}

/** True if the text can be the URL segment of a group in `issues_by_year` */
export function isYearUrlSegment(text: string): boolean {
    return /^\d{4}$/.test(text) || Object.values(YEAR_GROUP_URL_SEGMENTS).includes(text);
}

/** The name of a group in `issues_by_year`, as a title: "1994", "Speciály" */
export function yearLabel(year: IssueYear): LocalizedString {
    if (year === "Speciály") return { cs: "Speciály", en: "Special issues" };
    if (year === "None") return { cs: "Zbytek", en: "The rest" };
    return year;
}

/**
 * The path of a magazine page, without the language prefix
 * @param magazineId The magazine's slug, or its id if it has no slug
 * @param year The group in `issues_by_year` that the page shows
 */
export function magazinePath(magazineId: string | number, year?: IssueYear | null): string {
    return `/magazines/catalog/${magazineId}/${year ? `${yearUrlSegment(year)}/` : ""}`;
}

export type IssuesByYear = Record<IssueYear, MagazineIssue[]>;

export type MagazineDetail = {
    magazine: MagazineInfo;
    issues_by_year?: IssuesByYear;
};

// miss list (/public-magdb/miss-list.yaml)

export type MissingIssue = {
    magazine_issue: string;
    name_suffix: string;
    status: IssueStatus;
};

export type MissListMagazine = {
    id: number;
    slug: string | null;
    title: string;
    logos?: Logo[];
    missing_issues: MissingIssue[];
};

export type MissList = {
    magazines: MissListMagazine[];
};
