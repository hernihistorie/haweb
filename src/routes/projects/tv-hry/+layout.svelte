<script lang="ts">
    import Tips from "#lib/components/Tips.svelte";

    let { children } = $props();
</script>

{@render children()}

<!-- What the marks of the games' values mean, wherever a page of the project has them -->
<Tips />
