import { Temporal } from "@js-temporal/polyfill";
import { getLocale } from "./paraglide/runtime";
import type { Post } from "$src/types";

export type PartialDate =
    | { type: "full"; date: Temporal.PlainDate }
    | { type: "year-month"; date: Temporal.PlainYearMonth }
    | { type: "year"; year: number };

export function parsePartialDate(
    day: number | null,
    month: number | null,
    year: number | null,
): PartialDate | null {
    if (day && month && year) {
        return { type: "full", date: Temporal.PlainDate.from({ year, month, day }) };
    } else if (month && year) {
        return { type: "year-month", date: Temporal.PlainYearMonth.from({ year, month }) };
    } else if (year) {
        return { type: "year", year };
    } else {
        return null;
    }
}

export function formatPartialDate(partialDate: PartialDate): string {
    const locale = getLocale();
    switch (partialDate.type) {
        case "full":
            if (locale === "cs") {
                return `${partialDate.date.day}. ${partialDate.date.month}. ${partialDate.date.year}`;
            } else {
                return partialDate.date.toString(); // YYYY-MM-DD
            }
        case "year-month":
            return `${localizedMonthName(partialDate.date.month)} ${partialDate.date.year}`;
        case "year":
            return `${partialDate.year}`;
    }
}

/** Parse a calendar_id string in YYYY-MM or MM/YYYY format into a PartialDate */
export function parseCalendarId(calendarId: string | null): PartialDate | null {
    if (!calendarId) return null;

    // Try YYYY-MM format
    const isoMatch = calendarId.match(/^(\d{4})-(\d{1,2})$/);
    if (isoMatch) {
        const year = parseInt(isoMatch[1], 10);
        const month = parseInt(isoMatch[2], 10);
        return { type: "year-month", date: Temporal.PlainYearMonth.from({ year, month }) };
    }

    // Try MM/YYYY format
    const slashMatch = calendarId.match(/^(\d{1,2})\/(\d{4})$/);
    if (slashMatch) {
        const month = parseInt(slashMatch[1], 10);
        const year = parseInt(slashMatch[2], 10);
        return { type: "year-month", date: Temporal.PlainYearMonth.from({ year, month }) };
    }

    return null;
}

export function localizedMonthName(month: number): string {
    const monthNames: { [key: string]: string[] } = {
        en: [
            "January",
            "February",
            "March",
            "April",
            "May",
            "June",
            "July",
            "August",
            "September",
            "October",
            "November",
            "December",
        ],
        cs: [
            "leden",
            "únor",
            "březen",
            "duben",
            "květen",
            "červen",
            "červenec",
            "srpen",
            "září",
            "říjen",
            "listopad",
            "prosinec",
        ],
    };
    const locale = getLocale();
    const names = monthNames[locale] || monthNames["en"];
    return names[month - 1] || "";
}

export function isPartialDateDifferentOrMorePrecise(
    date0: PartialDate,
    date1: PartialDate,
): boolean {
    if (date0.type != "full" && date1.type === "full") return true;
    if (date0.type != "year-month" && date1.type === "year-month") return true;

    if (date0.type === "year" && date1.type === "year") {
        return date0.year !== date1.year;
    }

    if (date0.type === "year-month" && date1.type === "year-month") {
        return date0.date.year !== date1.date.year || date0.date.month !== date1.date.month;
    }

    if (date0.type === "full" && date1.type === "full") {
        return (
            date0.date.year !== date1.date.year ||
            date0.date.month !== date1.date.month ||
            date0.date.day !== date1.date.day
        );
    }

    return false;
}
export function toPlainDateTime(
    date: Temporal.PlainDate | Temporal.PlainDateTime,
): Temporal.PlainDateTime {
    if (date instanceof Temporal.PlainDateTime) return date;
    return date.toPlainDateTime();
}

/** Post dates are shown as e.g. "7. 10. 2026" in all locales */
export function formatPostDate(date: Temporal.PlainDate | Temporal.PlainDateTime): string {
    return `${date.day}. ${date.month}. ${date.year}`;
}

const RELATIVE_TIME_UNITS = [
    ["year", 365 * 24 * 60 * 60],
    ["month", 30 * 24 * 60 * 60],
    ["week", 7 * 24 * 60 * 60],
    ["day", 24 * 60 * 60],
    ["hour", 60 * 60],
    ["minute", 60],
] as const;

/** A time relative to now, in the largest unit that fits, e.g. "2 hours ago" or "last month" */
export function formatRelativeTime(
    instant: Temporal.Instant,
    now: Temporal.Instant = Temporal.Now.instant(),
): string {
    const seconds = (instant.epochMilliseconds - now.epochMilliseconds) / 1000;
    const format = new Intl.RelativeTimeFormat(getLocale(), { numeric: "auto" });
    for (const [unit, unitSeconds] of RELATIVE_TIME_UNITS) {
        if (Math.abs(seconds) >= unitSeconds) {
            return format.format(Math.round(seconds / unitSeconds), unit);
        }
    }
    return format.format(0, "second");
}

/** A video length as shown on its thumbnail, e.g. "4:17:57" or "9:09" */
export function formatVideoDuration(seconds: number): string {
    const pad = (value: number) => String(value).padStart(2, "0");
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const rest = pad(seconds % 60);
    return hours ? `${hours}:${pad(minutes)}:${rest}` : `${minutes}:${rest}`;
}

/** The length of a whole playlist, e.g. "7 h 10 min" */
export function formatTotalDuration(seconds: number): string {
    const totalMinutes = Math.round(seconds / 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return hours ? `${hours} h ${minutes} min` : `${minutes} min`;
}

export const SITE_TIME_ZONE = "Europe/Prague";

/** When the site was built; `__BUILD_TIME__` is set in vite.config.ts */
export const BUILD_TIME = Temporal.Instant.from(__BUILD_TIME__)
    .toZonedDateTimeISO(SITE_TIME_ZONE)
    .toPlainDateTime();

export function isDateInPast(
    date: Temporal.PlainDate | Temporal.PlainDateTime,
    now = Temporal.Now.plainDateTimeISO(SITE_TIME_ZONE),
): boolean {
    return Temporal.PlainDateTime.compare(toPlainDateTime(date), now) <= 0;
}

/** Whether a post is publicly visible: marked as published, and its publication time has passed */
export function isPostPublished(post: Pick<Post, "published" | "date">): boolean {
    return !!post.published && (!post.date || isDateInPast(post.date));
}
