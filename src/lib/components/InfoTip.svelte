<script lang="ts">
    import { loc } from "$src/lib/loc";
    import type { LocalizedString } from "$src/types";
    import type { Snippet } from "svelte";
    import IconCircleHelp from "@lucide/svelte/icons/circle-help";
    import IconInfo from "@lucide/svelte/icons/info";

    type Props = {
        /** The icon of the button: "info" for an explanation, "help" for instructions */
        icon?: "info" | "help";
    } & (
        | {
              /** The explanation shown in the tooltip */
              text: LocalizedString;
              children?: never;
          }
        | {
              text?: never;
              /** Markup for the tooltip, used in place of `text` */
              children: Snippet;
          }
    );

    let { text, children, icon = "info" }: Props = $props();

    const id = $props.id();
    let button: HTMLButtonElement;
    let tip: HTMLSpanElement;
    /** Opened by a click or tap, so it stays open after the pointer leaves */
    let pinned = false;

    /**
     * The tooltip is a popover, so it's in the top layer and isn't clipped by scrolling
     * containers such as a table wrapper. It's placed below the button, within the viewport.
     */
    function show() {
        if (tip.matches(":popover-open")) return;
        tip.showPopover();
        const anchor = button.getBoundingClientRect();
        const margin = 8;
        const left = Math.min(
            Math.max(margin, anchor.left + anchor.width / 2 - tip.offsetWidth / 2),
            document.documentElement.clientWidth - tip.offsetWidth - margin,
        );
        tip.style.left = `${left}px`;
        tip.style.top = `${anchor.bottom + 6}px`;
    }

    function hide() {
        pinned = false;
        if (tip.matches(":popover-open")) tip.hidePopover();
    }

    function toggle() {
        if (pinned) {
            hide();
        } else {
            pinned = true;
            show();
        }
    }
</script>

<svelte:window
    onkeydown={(event) => event.key === "Escape" && hide()}
    onscroll={hide}
    onpointerdown={(event) => {
        if (pinned && !button.contains(event.target as Node)) hide();
    }} />

<button
    bind:this={button}
    type="button"
    class="link info-tip"
    aria-label={icon === "help"
        ? loc({ cs: "Nápověda", en: "Help" })
        : loc({ cs: "Vysvětlivka", en: "Explanation" })}
    aria-describedby={id}
    onclick={toggle}
    onmouseenter={show}
    onmouseleave={() => pinned || hide()}
    onfocus={show}
    onblur={hide}>
    {#if icon === "help"}
        <IconCircleHelp size="1em" aria-hidden="true" />
    {:else}
        <IconInfo size="1em" aria-hidden="true" />
    {/if}
</button>
<span bind:this={tip} {id} role="tooltip" popover="manual" class="tip" data-pagefind-ignore
    >{#if children}{@render children()}{:else if text}{loc(text)}{/if}</span>

<style>
    .info-tip {
        display: inline-flex;
        vertical-align: -0.1em;
        color: var(--color-text-muted);
    }

    .info-tip:hover,
    .info-tip:focus-visible {
        color: var(--color-primary);
    }

    .tip {
        position: fixed;
        inset: auto;
        max-width: min(20em, calc(100vw - 16px));
        margin: 0;
        padding: 0.4em 0.6em;
        border: none;
        border-radius: 4px;
        background: var(--color-secondary);
        color: var(--color-secondary-contrast);
        font-size: 0.85rem;
        font-weight: normal;
        line-height: 1.3;
        text-align: left;
        white-space: normal;
        box-shadow: 0 2px 6px #0003;
    }

    .tip :global(ul) {
        margin: 0;
        padding-left: 1.2em;
    }

    .tip :global(code) {
        padding: 0 0.2em;
        border-radius: 2px;
        background: #fff3;
        color: inherit;
    }
</style>
