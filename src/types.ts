import { Temporal } from "@js-temporal/polyfill";
import type { Picture } from "vite-imagetools";
import type { SeriesSlug } from "./data/series";
import type { Talk } from "./data/talk";
import type { Stream, Video } from "./data/video";

export type LanguageCode = "cs" | "sk" | "en";

export type LocalizedString =
    string | ({ cs: string } | { en: string }) | { cs: string; en: string };

type Gender = "M" | "F";

export interface Image {
    url: string;
    alt?: string;
    details_url?: string;
    license_text?: string;
}

export interface Person {
    name: string;
    /**
     * The name as sorted, surname first, e.g. "Stárek Čuňas František". By default, the last word
     * of the name goes first.
     */
    sort_name?: string;
    shortname?: string;
    color?: string;
    photo?: Image;
    bio?: LocalizedString;
    bio_short?: LocalizedString;
    birth_year?: string;
    birth_place?: string;
    gender?: Gender;
}

export interface Language {
    code: LanguageCode;
    name: LocalizedString;
}

/** A "hidden" interview shows only in dev. In production, its page gives 404. */
export type InterviewStatus =
    | "in-progress"
    | "being-transcribed"
    | "request-only"
    | "unavailable-for-duration"
    | "published"
    | "hidden";

export interface InterviewData {
    slug: string;
    lang: string;
    title: LocalizedString;
    /** One-line description of the narrator */
    blurb?: LocalizedString;
    audio_file?: string;
    audio_duration?: number;
    narrator: Person;
    interview: {
        type?: "interview" | "questionnaire";
        date: Temporal.PlainDate;
        publication_date?: Temporal.PlainDate;
        english_translation_publication_date?: Temporal.PlainDate;
        place?: LocalizedString;
        interviewer?: Person;
        interviewers?: Person[];
        length?: string;
        languages?: Language[];
        project?: Project;
        informed_agreement?: boolean;
        transcriber?: Person;
        redaction?: Person;
        verifier?: Person;
    };
    status: InterviewStatus;
    available_date?: Temporal.PlainDate;
    tags: string[] | undefined;
}

export interface AssetData {
    id?: string;
    name: string;
    picture: Image;
    primary_dump_path?: string;
    primary_dump_size?: number;
    primary_document_path?: string;
    description: string | null;
    inventory_url: string;
}

/** An enhanced image, with a placeholder if it's imported with `&enhanced&placeholder` */
export type PlaceholderPicture = Picture & {
    /** Tiny version of the image as a data URI, see `placeholderStyle()` */
    placeholder?: string;
};

export interface Project {
    name: LocalizedString;
    fullname?: LocalizedString;
    type?: "project" | "fond";
    url?: string;
    /** Image for listings and link previews */
    image?: PlaceholderPicture;
    /** Wide banner image for the project page; falls back to `image` */
    bannerImage?: PlaceholderPicture;
    /** Which part of the banner stays visible when it's cropped, as in CSS `object-position` */
    bannerPosition?: string;
    /** Thin strip behind the project's name in its menu; falls back to the banner */
    menuImage?: Picture;
    description?: LocalizedString;
    /** Year shown on the timeline; projects without one aren't on it */
    year?: number;
    /**
     * Show in the header's projects menu. Not for projects with their own header item, as the
     * projects menu would be highlighted on their pages too.
     */
    inMenu?: boolean;
    /**
     * Until this date (midnight, Prague time), the project is left out of the menu, boxes, timeline
     * and search, though its pages are up. Its pages must use `#lib/server/release.js` for search.
     */
    releaseDate?: Temporal.PlainDate | Temporal.PlainDateTime;
    /** Not released yet and without a release date: left out as with a future `releaseDate` */
    draft?: boolean;
}

export type PostKind = "news" | "article" | "video";

interface PostBase {
    id: number;
    slug: string;
    image?: string;
    published?: boolean;
    /** Has its page before it's published, reachable only by its address: it stays out of the
     * listings, the feed and the search index, and is marked as a draft */
    unlisted?: boolean;
    title: LocalizedString;
    date?: Temporal.PlainDate | Temporal.PlainDateTime;
    english_translation_date?: Temporal.PlainDate | Temporal.PlainDateTime;
    author: Author;
    description_html?: LocalizedString;
    bufferPostId?: string;
    /** The hashtags of the social media post, without "#". The site does not show them. */
    hashtags?: string[];
}

export interface NewsPost extends PostBase {
    kind: "news";
}

export interface ArticlePost extends PostBase {
    kind: "article";
}

/** A single video */
export interface VideoPost extends PostBase {
    kind: "video";
    video: Video;
    stream?: undefined;
    /**
     * Set when the post is a talk.
     * The post author is the speaker, and the post date is the date of the talk.
     */
    talk?: Talk;
}

/** A playlist of videos, listed among the videos */
export interface StreamPost extends PostBase {
    kind: "video";
    stream: Stream;
    video?: undefined;
    talk?: undefined;
}

export type Post = NewsPost | ArticlePost | VideoPost | StreamPost;

export type PostOfKind<K extends PostKind> = Extract<Post, { kind: K }>;

/** See `publicationKinds` in `src/lib/publications.ts` */
export type PublicationKind = "bachelors-thesis";

/** A work published elsewhere, which we link to */
export interface Publication {
    /** Also its directory under `src/data/publications/`, and its address once it has a page */
    slug: string;
    kind: PublicationKind;
    title: LocalizedString;
    /** For citations in running text */
    shortTitle?: LocalizedString;
    authors: Author[];
    /** Where it was published or submitted */
    institution?: LocalizedString;
    date: Temporal.PlainDate;
    url: string;
    language: Language;
    pages?: number;
    /** The first page */
    cover: PlaceholderPicture;
}

export interface PostSeries {
    slug: SeriesSlug;
    title: LocalizedString;
    description?: LocalizedString;
    posts: Post[];
}

export interface Author {
    slug: string;
    name: LocalizedString;
    nameGenitive: string;
    bio?: LocalizedString;
    image?: Image;
    youtubeChannelURL?: string;
    isDefault?: boolean;
}
