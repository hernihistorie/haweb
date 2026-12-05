<script lang="ts">
    /** Marks a project which isn't released yet */
    interface Props {
        /** Placed before the project's name rather than after it */
        before?: boolean;
    }

    let { before = false }: Props = $props();
</script>

<span class="wip" class:before>WIP</span>

<style>
    .wip {
        display: inline-block;
        margin-left: 0.4em;
        padding: 0.15em 0.4em;
        border-radius: 4px;
        background: var(--color-primary);
        color: var(--color-primary-contrast);
        font-family: "Barlow", sans-serif;
        font-size: 0.6em;
        font-weight: bold;
        line-height: 1;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        vertical-align: middle;
    }

    .before {
        margin-left: 0;
        margin-right: 8px;
    }
</style>
