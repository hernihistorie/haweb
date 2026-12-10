<script lang="ts">
    import IconScanText from "@lucide/svelte/icons/scan-text";
    import type { RenderedMagazineTranscription } from "$src/data/magazineTranscriptions/model/transcription";
    import Loc from "../Loc.svelte";
    import MagazineIssueVersionNameSuffix from "./MagazineIssueVersionNameSuffix.svelte";
    import TranscriptionReadability from "./TranscriptionReadability.svelte";

    const {
        transcription,
        versionNameSuffix = null,
    }: {
        transcription: RenderedMagazineTranscription;
        /** The name suffix of the issue version that the scan belongs to, if the issue has more versions */
        versionNameSuffix?: string | null;
    } = $props();

    const pages = $derived(transcription.pages.join("–"));
</script>

<section class="transcription" id={`transcription-${transcription.fileId}`}>
    <h3 data-pagefind-ignore>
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
        <div class="ocr-head" data-pagefind-ignore>
            <p class="ocr-note">
                <IconScanText size="1.25em" />
                <Loc
                    cs="Text byl převeden pomocí OCR a může obsahovat chyby."
                    en="This text was made with OCR and can contain errors." />
            </p>
            <TranscriptionReadability readability={transcription.readability} />
        </div>
        <!-- HTML from render.server.ts. It escapes HTML in the transcription. -->
        <div class="text" lang="cs">{@html transcription.html}</div>
    </div>
</section>

<style>
    .transcription {
        margin: 1.5em 0 2.5em;
        scroll-margin-top: 1em;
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

    .ocr-head {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: baseline;
        gap: 0.3em 1.5em;
        margin: 0 0 1em;
        font-size: 0.85em;
        color: var(--color-secondary);
    }

    .ocr-note {
        margin: 0;
    }

    .ocr-head :global(.lucide-icon) {
        margin: 0 0.3em 0 0;
        vertical-align: -0.3em;
    }

    /* The markers of uncertain, illegible and cut-off text (see render.server.ts) */

    .text :global(.lucide-icon) {
        margin: 0;
        vertical-align: -0.125em;
    }

    .text :global(.ocr-uncertain) {
        margin-left: 0.1em;
        color: var(--color-secondary);
    }

    .text :global(.ocr-marker) {
        display: inline-flex;
        align-items: center;
        gap: 0.25em;
        padding: 0.1em 0.55em 0.1em 0.4em;
        border: 1px solid var(--color-secondary);
        border-radius: 999px;
        margin: 0 0.15em;
        font-size: 0.8em;
        font-weight: normal;
        font-style: normal;
        line-height: 1.1;
        white-space: nowrap;
        color: var(--color-text-muted);
    }

    .text :global(.ocr-marker .lucide-icon) {
        color: var(--color-secondary);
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
