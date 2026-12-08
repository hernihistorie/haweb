<script lang="ts">
    import { tick } from "svelte";

    /**
     * The tooltips of a page: put once on it, this shows the `title` of any element marked
     * with a `data-tip` attribute in a tooltip of the website's own, as InfoTip.svelte does
     * for its button.
     *
     *     <span title="potenciometr" data-tip><Icon /></span>
     *
     * It comes up when the element is pointed at or reached by the keyboard, and when it's
     * tapped unless it's a link or a button, which have what to do on a tap. There's one
     * tooltip for the whole page however many elements have one, which matters to a table of
     * thousands of them. Without scripts, the `title` is left to the browser.
     */

    interface Props {
        /** Put the tooltips below their elements, as InfoTip.svelte does */
        below?: boolean;
    }

    let { below = false }: Props = $props();

    /** Pointing at an element shows its tooltip after a while, not to flash along the way */
    const SHOW_AFTER = 150;
    /** ...and at once after another tooltip, so that elements can be gone through */
    const WARM_FOR = 400;

    let tip: HTMLSpanElement | undefined = $state();
    let text = $state("");
    /** The element whose tooltip is shown, or is about to be */
    let anchor: HTMLElement | null = null;
    /** Opened by a tap or a click, so it stays open after the pointer leaves */
    let pinned = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let closedAt = 0;
    /** Where the element was in the window when its tooltip was put beside it */
    let placedAt = { left: 0, top: 0 };

    const isOpen = (): boolean => !!tip?.matches(":popover-open");

    /** The element with a tooltip which something happened in */
    function tipped(target: EventTarget | null): HTMLElement | null {
        // Without the top layer to show it in, the tooltips are left to the browser
        if (!(target instanceof Element) || !tip || !("showPopover" in tip)) return null;
        const element = target.closest<HTMLElement>("[data-tip]");
        if (!element) return null;
        // The browser would show its own tooltip of the title as well
        const title = element.getAttribute("title");
        if (title) {
            element.dataset.tip = title;
            element.removeAttribute("title");
        }
        return element.dataset.tip ? element : null;
    }

    /**
     * Beside the element: above it, where it doesn't cover what the element is the heading or
     * the summary of, or below it where there's no room above. With `below`, it is the other
     * way around.
     */
    function place() {
        if (!anchor || !tip) return;
        const box = anchor.getBoundingClientRect();
        const { offsetWidth: width, offsetHeight: height } = tip;
        const margin = 8;
        const gap = 6;
        const left = Math.max(
            margin,
            Math.min(
                box.left + box.width / 2 - width / 2,
                document.documentElement.clientWidth - width - margin,
            ),
        );
        const fitsBelow = box.bottom + gap + height <= window.innerHeight - margin;
        const fitsAbove = box.top - gap - height >= margin;
        const placeAbove = below ? !fitsBelow && fitsAbove : fitsAbove || !fitsBelow;
        const top = placeAbove ? box.top - gap - height : box.bottom + gap;
        tip.style.left = `${left}px`;
        tip.style.top = `${top}px`;
        placedAt = { left: box.left, top: box.top };
    }

    async function show(element: HTMLElement) {
        clearTimeout(timer);
        anchor = element;
        text = element.dataset.tip ?? "";
        await tick();
        // Left in the meantime
        if (anchor !== element || !tip) return;
        if (!isOpen()) tip.showPopover();
        place();
    }

    function hide() {
        clearTimeout(timer);
        anchor = null;
        pinned = false;
        if (isOpen()) {
            tip!.hidePopover();
            closedAt = performance.now();
        }
    }

    function point(event: PointerEvent) {
        // A finger doesn't point at things before it taps them
        if (event.pointerType !== "mouse") return;
        const element = tipped(event.target);
        if (element === anchor) return;
        if (!element) {
            if (!pinned) hide();
            return;
        }
        pinned = false;
        if (isOpen() || performance.now() - closedAt < WARM_FOR) {
            show(element);
        } else {
            clearTimeout(timer);
            anchor = element;
            // Unless the pointer has left it without saying so, as when the page is scrolled
            timer = setTimeout(() => element.matches(":hover") && show(element), SHOW_AFTER);
        }
    }

    /**
     * A tooltip doesn't follow its element as the page scrolls, or something on it does. It
     * stays where the element didn't move, as a scroll may be heard of only after it's over;
     * for the same reason, a tooltip which is yet to come up is left to.
     */
    function scrolled() {
        if (!isOpen() || !anchor) return;
        const { left, top } = anchor.getBoundingClientRect();
        if (Math.abs(left - placedAt.left) > 1 || Math.abs(top - placedAt.top) > 1) hide();
    }

    function click(event: MouseEvent) {
        const element = tipped(event.target);
        // A link or a button does what it's for, also with a tooltip of its own
        if (!element || element.closest("a, button") || (pinned && element === anchor)) {
            hide();
            return;
        }
        pinned = true;
        show(element);
    }

    function focus(event: FocusEvent) {
        const element = tipped(event.target);
        // Reached by the keyboard, rather than by the click which is handled above
        if (element?.matches(":focus-visible")) show(element);
    }
</script>

<svelte:window onresize={hide} onscrollcapture={scrolled} />
<svelte:document
    onpointerover={point}
    onpointerout={(event) => event.relatedTarget === null && !pinned && hide()}
    onclick={click}
    onfocusin={focus}
    onfocusout={() => pinned || hide()}
    onkeydown={(event) => event.key === "Escape" && hide()} />

<span bind:this={tip} role="tooltip" popover="manual" class="tip">{text}</span>

<style>
    /* The looks of the tooltip of InfoTip.svelte */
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
        /* A title may be of several lines */
        white-space: pre-line;
        box-shadow: 0 2px 6px #0003;
        /* Not in the way of what's under it, which the pointer may be on its way to */
        pointer-events: none;
    }
</style>
