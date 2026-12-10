<script lang="ts">
    import IconScanText from "@lucide/svelte/icons/scan-text";
    import SvelteMarkdown from "@humanspeak/svelte-markdown";
    import type { MagazineTranscription } from "$src/data/magazineTranscriptions/model/transcription";
    import Loc from "../Loc.svelte";
    import MagazineIssueVersionNameSuffix from "./MagazineIssueVersionNameSuffix.svelte";
    import TranscriptionHeading from "./TranscriptionHeading.svelte";
    import TranscriptionLink from "./TranscriptionLink.svelte";

    const {
        transcription,
        versionNameSuffix = null,
    }: {
        transcription: MagazineTranscription;
        /** The name suffix of the issue version that the scan belongs to, if the issue has more versions */
        versionNameSuffix?: string | null;
    } = $props();

    const pages = $derived(transcription.pages.join("–"));

    // Text such as "<ENTER>" is printed in the magazine. It is not HTML.
    const source = $derived(transcription.body.replaceAll("<", "&lt;"));
</script>

<section class="transcription">
    <h3>
        {#if transcription.kind === "cover"}
            <Loc cs="Obálka" en="Cover" />
        {:else if transcription.pages.length > 1}
            <Loc cs={`Strany ${pages}`} en={`Pages ${pages}`} />
        {:else}
            <Loc cs={`Strana ${pages}`} en={`Page ${pages}`} />
        {/if}
        {#if versionNameSuffix}
            <small class="text-secondary">
                · <MagazineIssueVersionNameSuffix nameSuffix={versionNameSuffix} />
            </small>
        {/if}
    </h3>
    <div class="ocr">
        <p class="ocr-note">
            <IconScanText class="text-secondary" />
            <Loc
                cs="Text byl převeden pomocí OCR a může obsahovat chyby."
                en="This text was made with OCR and can contain errors." />
        </p>
        <div class="text" lang="cs">
            <SvelteMarkdown
                {source}
                options={{ breaks: true }}
                renderers={{ heading: TranscriptionHeading, link: TranscriptionLink }} />
        </div>
    </div>
</section>

<style>
    .transcription {
        margin: 1.5em 0 2.5em;
    }

    h3 {
        margin: 0 0 0.4em;
    }

    h3 small {
        font-size: 0.7em;
        font-weight: normal;
    }

    .ocr {
        padding: 12px 16px;
        border: 2px solid var(--color-secondary-transparent);
        border-radius: 12px;
    }

    .ocr-note {
        margin: 0 0 1em;
        font-size: 0.85em;
        color: var(--color-secondary);
    }

    .ocr-note :global(.lucide-icon) {
        margin-right: 0.3em;
    }

    .text {
        columns: 3 16em;
        column-gap: 2em;
        font-size: 0.95em;
    }

    .text :global(h4),
    .text :global(h5),
    .text :global(h6) {
        break-after: avoid;
        margin: 0.8em 0 0.3em;
    }

    .text :global(h4:first-child) {
        margin-top: 0;
    }

    .text :global(ul) {
        margin: 0 0 0.5em;
        padding-left: 1.2em;
    }

    .text :global(p) {
        margin: 0 0 0.5em;
    }
</style>
