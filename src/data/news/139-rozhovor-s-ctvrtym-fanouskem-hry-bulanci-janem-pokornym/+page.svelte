<script lang="ts">
    import PageLang from "$src/lib/components/PageLang.svelte";
    import Loc from "$src/lib/components/Loc.svelte";
    import Figure from "$src/lib/components/Figure.svelte";
    import Arrow from "$src/lib/components/Arrow.svelte";
    import ImageGrid from "$src/lib/components/ImageGrid.svelte";
    import { articleImages } from "$src/lib/articleImages";
    import { localizeHref } from "#lib/paraglide/runtime.js";

    const img = articleImages(
        import.meta.glob("./img/*", {
            eager: true,
            query: "?w=1600;800&enhanced",
            import: "default",
        }),
        import.meta.glob("./img/*", { eager: true, import: "default" }),
        import.meta.glob("./img/*", {
            eager: true,
            query: "?as=meta:width;height",
            import: "default",
        }),
    );
</script>

<PageLang cs en />

<section>
    <Loc>
        {#snippet cs()}
            <p>
                Čtvrtý respondent z Bulánčích fanoušků, s kterým jsme měli příležitost udělat
                rozhovor, je Jan Pokorný. Jan (neboli JP3035) se začal Bulánkům více věnovat oproti
                jiným tvůrcům relativně pozdě. Podobně jako ostatní respondenti i on dělal mapy a
                šířil je na svém webu. Jan kromě Bulánků měl také velmi rád hromadnou dopravu a tyto
                jeho dvě záliby se zkombinovaly právě v tvorbě map, které často pracují s tématem
                městských autobusů.
            </p>
            <Arrow href={localizeHref("/interviews/jan-pokorny/")}
                >Přečíst rozhovor s Janem Pokorným</Arrow>
            <p>Tento projekt vznikal s požehnáním autorů hry Bulánci.</p>
        {/snippet}
        {#snippet en()}
            <p>
                The fourth <i>Bulánci</i> fan we had the opportunity to interview is Jan Pokorný.
                Compared to other creators, Jan (also known as JP3035) got into <i>Bulánci</i>
                relatively late. Like the other interviewees, he made maps and shared them on his
                website. Besides <i>Bulánci</i>, Jan was also very fond of public transport, and
                these two hobbies came together in his maps, which often feature city buses.
            </p>
            <Arrow href={localizeHref("/interviews/jan-pokorny/")}
                >Read the interview with Jan Pokorný</Arrow>
            <p>This project has the blessing of the creators of <i>Bulánci</i>.</p>
        {/snippet}
    </Loc>

    <ImageGrid>
        <Figure image={img["01.png"]} />
        <Figure image={img["02.png"]} />
        <Figure image={img["03.png"]} />
        <Figure image={img["04.png"]} />
    </ImageGrid>
</section>
