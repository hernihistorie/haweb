<script lang="ts">
    import AuthorBio from "#lib/components/blog/AuthorBio.svelte";

    import Meta from "#lib/components/layout/Meta.svelte";
    import PostBoxes from "#lib/components/post/PostBoxes.svelte";
    import PublicationCard from "#lib/components/publication/PublicationCard.svelte";
    import Loc from "#lib/components/Loc.svelte";

    const { data } = $props();
</script>

<Meta title={data.author.name} />

<AuthorBio author={data.author} />

<PostBoxes posts={data.authorPosts} />

{#if data.publications.length > 0}
    <section data-pagefind-ignore>
        <h3><Loc cs="Publikace" en="Publications" /></h3>
        <div class="publications">
            {#each data.publications as publication (publication.slug)}
                <PublicationCard {publication} compact large />
            {/each}
        </div>
    </section>
{/if}

<style>
    h3 {
        margin-top: 1.5em;
    }

    .publications {
        display: flex;
        flex-direction: column;
        gap: 12px;
        max-width: 60em;
    }
</style>
