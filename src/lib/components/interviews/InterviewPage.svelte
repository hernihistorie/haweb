<script lang="ts">
    import type { Snippet } from "svelte";
    import ProjectName from "#lib/components/project/ProjectName.svelte";

    import type { InterviewData } from "$src/types";
    import { tocCrawler } from "#lib/components/TableOfContents/crawler.js";
    import Interview from "./Interview.svelte";
    import InterviewAudio from "#lib/components/interviews/InterviewAudio.svelte";
    import TableOfContents from "#lib/components/TableOfContents/TableOfContents.svelte";
    import NameWithShortname from "$src/lib/components/interviews/NameWithShortname.svelte";
    import Loc from "#lib/components/Loc.svelte";
    import { getLocale, localizeHref } from "#lib/paraglide/runtime.js";
    import { loc } from "#lib/loc.js";
    import { absoluteUrl, htmlToText } from "#lib/site.js";
    import BulletPoint from "#lib/components/BulletPoint.svelte";
    import { tocStore } from "../TableOfContents/stores";
    import InterviewStatusCapsule from "./InterviewStatusCapsule.svelte";
    import PersonImage from "./PersonImage.svelte";

    interface Props {
        data: InterviewData;
        toc?: boolean;
        /** The interview text itself */
        content?: Snippet;
        /** Extra <dt>/<dd> pairs at the end of the interview's details */
        meta?: Snippet;
    }

    // Renamed because `content` is also the name of the snippet passed to <Interview> below
    const { data, toc = true, content: interviewContent, meta: interviewMeta }: Props = $props();
</script>

<svelte:head>
    <meta property="og:title" content={loc(data.title)} />
    <meta
        property="og:article:author"
        content={loc({ cs: "Herní archiv", en: "Czechoslovak Game Archive" })}
    />
    <meta property="og:type" content="article" />
    {#if data.interview.publication_date}
        <meta
            property="og:article:published_time"
            content={data.interview.publication_date.toString()}
        />
    {/if}
    {#if getLocale() === "en" && data.interview.english_translation_publication_date}
        <!-- scripts/build_site_indexes.ts reads it for the sitemap -->
        <meta
            property="og:article:modified_time"
            content={data.interview.english_translation_publication_date.toString()}
        />
    {/if}
    {#if data.narrator.bio}
        <meta property="og:description" content={htmlToText(loc(data.narrator.bio))} />
    {/if}
    {#if data.narrator.photo?.url}
        <meta
            property="og:image"
            content={absoluteUrl(data.narrator.photo.url)}
            data-image={data.narrator.photo.url}
            data-pagefind-filter="image[data-image]"
        />
    {/if}
    <meta property="og:locale" content={getLocale()} />
</svelte:head>

<Interview title={data.title} stickySide class="interview-page" published={true}>
    {#snippet side()}
        <div class="side">
            {#if data.narrator.photo}
                <PersonImage
                    image={data.narrator.photo}
                    sepia={data.status !== "published"}
                    alt={data.narrator.name}
                    width="260px"
                />
            {/if}
            <div>
                <strong>
                    {data.narrator.name}
                </strong>
            </div>
            {#if data.interview.project}
                <ProjectName project={data.interview.project} full class="return-link" />
            {/if}

            {#if toc}
                {#if $tocStore.length}
                    <hr />
                {/if}

                <TableOfContents />
            {/if}
        </div>
    {/snippet}
    {#snippet content()}
        <article>
            <a href={localizeHref("/interviews")} class="return-link">
                <Loc cs="Rozhovory Herního archivu" en="Czechoslovak Game Archive Interviews" />
            </a>
            {#if data.interview.project}
                <BulletPoint />
                <ProjectName project={data.interview.project} full class="return-link" />
            {/if}
            <h2>
                <Loc text={data.title} />
                <InterviewStatusCapsule status={data.status} />
            </h2>
            {#if data.audio_file}
                <InterviewAudio {data} />
            {/if}
            <dl>
                <dt>
                    <Loc>
                        {#snippet cs()}
                            Jméno {data.narrator.gender == "M" ? "narátora" : "narátorky"}
                        {/snippet}
                        {#snippet en()}
                            Narrator's name
                        {/snippet}
                    </Loc>
                </dt>
                <dd><NameWithShortname person={data.narrator} /></dd>

                {#if data.narrator.birth_year}
                    <dt><Loc cs="Ročník narození" en="Year of birth" /></dt>
                    <dd>{data.narrator.birth_year}</dd>
                {/if}

                {#if data.narrator.birth_place}
                    <dt><Loc cs="Místo narození" en="Place of birth" /></dt>
                    <dd><Loc text={data.narrator.birth_place} /></dd>
                {/if}

                <dt><Loc cs="Datum rozhovoru" en="Interview date" /></dt>
                <dd>{data.interview.date.toLocaleString("cs-CZ")}</dd>

                {#if data.interview.place}
                    <dt><Loc cs="Místo rozhovoru" en="Interview place" /></dt>
                    <dd><Loc text={data.interview.place} /></dd>
                {/if}

                {#if data.interview.interviewers}
                    <dt><Loc cs="Jméno tazatelů" en="Interviewers' names" /></dt>
                    <dd>
                        {#each data.interview.interviewers as person, i}
                            {#if i > 0},<br />{/if}
                            <NameWithShortname {person} />
                        {/each}
                    </dd>
                {/if}

                {#if data.interview.interviewer}
                    <dt><Loc cs="Jméno tazatele" en="Interviewer's name" /></dt>
                    <dd><NameWithShortname person={data.interview.interviewer} /></dd>
                {/if}

                {#if data.interview.length}
                    <dt><Loc cs="Délka rozhovoru" en="Interview length" /></dt>
                    <dd>{data.interview.length}</dd>
                {/if}

                {#if data.interview.languages}
                    {#if getLocale() == "cs" && data.interview.languages.length == 1 && data.interview.languages[0].code == "cs"}
                        <!-- Do not show anything if the interview is only in Czech and the page is in Czech -->
                    {:else}
                        <dt>
                            {#if data.interview.languages.length == 1}
                                <Loc cs="Jazyk rozhovoru" en="Interview language" />
                            {:else}
                                <Loc cs="Jazyky rozhovoru" en="Interview languages" />
                            {/if}
                        </dt>
                        <dd>
                            {#each data.interview.languages as language, i}
                                {#if i > 0},{/if}
                                <Loc text={language.name} />
                            {/each}
                        </dd>
                    {/if}
                {/if}

                {#if data.interview.project}
                    <dt><Loc cs="Projekt" en="Project" /></dt>
                    <dd>
                        {#if data.interview.project}
                            <ProjectName project={data.interview.project} />
                        {/if}
                    </dd>
                {/if}

                {#if data.interview.transcriber}
                    <dt><Loc cs="Přepis" en="Transcription" /></dt>
                    <dd>{data.interview.transcriber.name}</dd>
                {/if}

                {#if data.interview.redaction}
                    <dt><Loc cs="Redakce" en="Redaction" /></dt>
                    <dd>{data.interview.redaction.name}</dd>
                {/if}

                {#if data.interview.publication_date}
                    <dt><Loc cs="Datum uveřejnění" en="Publication date" /></dt>
                    <dd>
                        {data.interview.publication_date.toLocaleString(
                            getLocale() == "cs" ? "cs-CZ" : "en-GB",
                        )}
                    </dd>
                {/if}

                {#if data.interview.english_translation_publication_date && getLocale() == "en"}
                    <dt><Loc cs="…anglického překladu" en="…of English translation" /></dt>
                    <dd>
                        {data.interview.english_translation_publication_date.toLocaleString(
                            getLocale() == "cs" ? "cs-CZ" : "en-GB",
                        )}
                    </dd>
                {/if}

                <!-- Extra <dt>/<dd> pairs at the end of the interview's details -->
                {@render interviewMeta?.()}
            </dl>

            {#if data.narrator.bio}
                <p><Loc text={data.narrator.bio} /></p>
            {/if}

            {#if data.interview.redaction}
                <p>
                    <Loc>
                        {#snippet cs()}
                            Poznámka: Text níže je upravená verze kompletního přepisu rozhovoru.
                            Pokud máte z výzkumných nebo jiných důvodů zájem o kompletní přepis,
                            napište na <a href="mailto:info@hernihistorie.cz"
                                >info@hernihistorie.cz</a
                            >
                            nebo
                            <a href="mailto:rudolf.suchy@hernihistorie.cz"
                                >rudolf.suchy@hernihistorie.cz</a
                            >.
                        {/snippet}
                        {#snippet en()}
                            Note: The text below is an edited version of the complete interview
                            transcript. If you are interested in the full transcript for research or
                            other purposes, please contact us at <a
                                href="mailto:info@hernihistorie.cz">info@hernihistorie.cz</a
                            >
                            or
                            <a href="mailto:rudolf.suchy@hernihistorie.cz"
                                >rudolf.suchy@hernihistorie.cz</a
                            >.
                        {/snippet}
                    </Loc>
                </p>
            {/if}

            <hr />

            {#if data.status != "published"}
                <p>
                    <em>
                        {#if data.status === "in-progress"}
                            <Loc>
                                {#snippet cs()}
                                    Tento rozhovor teprve prochází přepisem a úpravou. Pokud máte
                                    zájem o audio záznam pro badatelské, umělecké nebo úřední účely,
                                    nebo s námi chcete spolupracovat na dokončení jeho přepisu tak
                                    nás prosím <a href={localizeHref("/contact")}>kontaktujte</a>.
                                {/snippet}
                                {#snippet en()}
                                    This interview is currently being transcribed and edited. If you
                                    are interested in an audio recording for research, artistic, or
                                    official purposes, or if you would like to collaborate with us
                                    to complete the transcript, please reach out to us through <a
                                        href={localizeHref("/contact")}>our contacts</a
                                    >.
                                {/snippet}
                            </Loc>
                        {:else if data.status === "being-transcribed"}
                            <Loc>
                                {#snippet cs()}
                                    Tento rozhovor teprve prochází přepisem a úpravou. Pokud máte
                                    zájem o audio záznam pro badatelské, umělecké nebo úřední účely,
                                    nebo s námi chcete spolupracovat na dokončení jeho přepisu tak
                                    nás prosím <a href={localizeHref("/contact")}>kontaktujte</a>.
                                {/snippet}
                                {#snippet en()}
                                    This interview is currently being transcribed and edited. If you
                                    are interested in an audio recording for research, artistic, or
                                    official purposes, or if you would like to collaborate with us
                                    to complete the transcript, please reach out to us through <a
                                        href={localizeHref("/contact")}>our contacts</a
                                    >.
                                {/snippet}
                            </Loc>
                        {:else if data.status === "request-only"}
                            <Loc>
                                {#snippet cs()}
                                    Tento rozhovor není v současnosti veřejně dostupný. Pokud máte
                                    zájem o rozhovor pro badatelské, umělecké nebo úřední účely, tak
                                    nás prosím kontaktujte na <a
                                        href="mailto:rudolf.suchy@hernihistorie.cz"
                                        >rudolf.suchy@hernihistorie.cz</a
                                    >
                                {/snippet}
                                {#snippet en()}
                                    This interview is currently not available. If you are interested
                                    in access for research, artistic, or official purposes, please
                                    reach out to us through <a
                                        href="mailto:rudolf.suchy@hernihistorie.cz"
                                        >rudolf.suchy@hernihistorie.cz</a
                                    >
                                {/snippet}
                            </Loc>
                        {:else if data.status === "unavailable-for-duration"}
                            <Loc>
                                {#snippet cs()}
                                    {#if data.available_date}
                                        Publikace a zpřístupnění tohoto rozhovoru bude umožněna po
                                        datu
                                        {data.available_date.toLocaleString("cs-CZ")}.
                                    {:else}
                                        Publikace a zpřístupnění tohoto rozhovoru bude umožněna
                                        teprve v budoucnosti.
                                    {/if}
                                {/snippet}
                                {#snippet en()}
                                    {#if data.available_date}
                                        The publication and access of this interview will be enabled
                                        after
                                        {data.available_date.toLocaleString("en-GB")}.
                                    {:else}
                                        The publication and access of this interview will be enabled
                                        in the future.
                                    {/if}
                                {/snippet}
                            </Loc>
                        {:else if data.status === "hidden"}
                            <Loc
                                cs="Tento rozhovor je skrytý. Zobrazuje se jen ve vývojové verzi webu."
                                en="This interview is hidden. Only the development version of the site shows it."
                            />
                        {/if}
                    </em>
                </p>
            {/if}

            <article id="tocTarget" use:tocCrawler={{ mode: "generate" }}>
                {@render interviewContent?.()}
            </article>

            <hr />

            {#if data.interview.project}
                <Loc
                    cs="Tento rozhovor je součástí projektu"
                    en="This interview is part of the project"
                />
                <ProjectName project={data.interview.project} />.
            {/if}

            {#if data.narrator.photo && data.narrator.photo.license_text}
                <h4><Loc cs="Fotografie" en="Photograph" /></h4>
                <a href={data.narrator.photo.details_url}>
                    {data.narrator.photo.license_text}
                </a>
            {/if}
        </article>
    {/snippet}
</Interview>

<style>
    :global(.interview-page) :global(.return-link) {
        text-decoration: none;
    }

    h2 {
        margin-top: 0.25em;
        margin-bottom: 0;
    }

    @media only screen and (max-width: 500px) {
        dt,
        dd {
            width: 100%;
        }
        dd {
            margin-left: 1.75em;
        }
    }

    article :global(hr) {
        margin-top: 3em;
        margin-bottom: 3em;
    }
</style>
