<script lang="ts">
    import type { RichText } from "$src/data/tv-hry/richText";

    /** Text formatted as it is in the spreadsheet */
    let { text }: { text: RichText } = $props();
</script>

<!-- Kept on one line, as whitespace between the runs would show up in the text -->
<span class="rich-text"
    >{#each text as run, i (i)}{#if run.href}<a
                href={run.href}
                class:bold={run.bold}
                class:italic={run.italic}
                class:small={run.small}>{run.text}</a
            >{:else}<span
                class:bold={run.bold}
                class:italic={run.italic}
                class:underline={run.underline}
                class:small={run.small}
                class:muted={run.muted}
                class:ink={run.color}
                style:--ink={run.color}>{run.text}</span
            >{/if}{/each}</span>

<style>
    .rich-text {
        /* Line breaks within a cell */
        white-space: pre-line;
    }

    a {
        overflow-wrap: anywhere;
    }

    .bold {
        font-weight: 600;
    }

    .italic {
        font-style: italic;
    }

    .underline {
        text-decoration: underline;
    }

    .small {
        font-size: 0.85em;
    }

    .muted {
        color: var(--color-text-muted);
    }

    /* The colours of the spreadsheet are made for black on white, so they're drawn to the text colour */
    .ink {
        color: color-mix(in srgb, var(--ink) 70%, var(--color-text));
    }
</style>
