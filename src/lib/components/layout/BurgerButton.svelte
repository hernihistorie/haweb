<!--
    Original code (c) 2021 Joris Barkema under ISC License

    https://github.com/jorisBarkema/svelte-burger-menu
-->
<script lang="ts">
    interface Props {
        open: boolean;
        /** The id of the element that the button opens */
        controls: string;
        element?: HTMLButtonElement;
    }

    let { open = $bindable(), controls, element = $bindable() }: Props = $props();
</script>

<button
    bind:this={element}
    class="burger"
    class:open
    onclick={() => (open = !open)}
    aria-label="Menu"
    aria-expanded={open}
    aria-controls={controls}>
    <svg width="32" height="32" aria-hidden="true">
        <line id="top" x1="0" y1="9" x2="32" y2="9" />
        <line id="mid" x1="0" y1="18.5" x2="32" y2="18.5" />
        <line id="bot" x1="0" y1="28" x2="32" y2="28" />
    </svg>
</button>

<style>
    button.burger {
        display: block;
        margin: 0;
        padding: 8px 16px;
        border: 2px solid var(--color-primary);
        background: transparent;
        cursor: pointer;
        overflow: hidden;
        color: var(--color-primary);
    }

    /* The open drawer scrolls under the button, so the button hides the text below it */
    button.burger.open {
        background: var(--color-surface);
    }

    svg {
        display: block;
    }

    svg line {
        stroke: currentColor;
        stroke-width: 3;
        transition:
            transform 0.4s ease-in-out,
            opacity 0.4s ease-in-out;
    }

    /* The top and bottom lines turn into an X */
    .open #top {
        transform: translate(10px, 0px) rotate(45deg);
    }
    .open #mid {
        opacity: 0;
    }
    .open #bot {
        transform: translate(-15px, 8px) rotate(-45deg);
    }
</style>
