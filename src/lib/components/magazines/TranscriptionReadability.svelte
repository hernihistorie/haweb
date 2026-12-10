<script lang="ts">
    import IconCircleCheck from "@lucide/svelte/icons/circle-check";
    import IconCircleAlert from "@lucide/svelte/icons/circle-alert";
    import IconEyeOff from "@lucide/svelte/icons/eye-off";
    import IconTriangleAlert from "@lucide/svelte/icons/triangle-alert";
    import {
        TRANSCRIPTION_READABILITY_NAMES,
        type TranscriptionReadability,
    } from "$src/data/magazineTranscriptions/model/readability";
    import Loc from "../Loc.svelte";

    /** "Strojová čitelnost: dobrá" (machine readability), with an icon */
    const { readability }: { readability: TranscriptionReadability } = $props();

    const icons = {
        good: IconCircleCheck,
        partial: IconCircleAlert,
        poor: IconTriangleAlert,
        unreadable: IconEyeOff,
    };
    const Icon = $derived(icons[readability]);
</script>

<span class="readability">
    <Icon size="1.25em" class={readability === "good" ? "good" : "text-secondary"} />
    <Loc cs="Strojová čitelnost:" en="Machine readability:" />
    <b><Loc text={TRANSCRIPTION_READABILITY_NAMES[readability]} /></b>
</span>

<style>
    .readability {
        white-space: nowrap;
    }

    .readability :global(.good) {
        color: var(--color-success);
    }

    b {
        font-weight: 600;
        color: var(--color-text);
    }
</style>
