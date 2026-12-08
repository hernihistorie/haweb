<script lang="ts">
    import type { SVGAttributes } from "svelte/elements";

    /**
     * The Lucide `youtube` icon from version 0.484.0.
     * Lucide 1.0 removed all brand icons, thus this copy keeps the icon.
     */
    interface Props extends SVGAttributes<SVGSVGElement> {
        size?: number | string;
    }

    let { size = 24, class: className, ...rest }: Props = $props();
</script>

<svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    class={["lucide-icon", "lucide", "lucide-youtube", className]}
    {...rest}>
    <path
        d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
    <path d="m10 15 5-3-5-3z" />
</svg>
