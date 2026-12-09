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
                První respondent z řad Bulánčích pamětníků, který nám dal rozhovor, byl Martin
                Madejewský. Martin (neboli Made) se narodil roku 1994 a k Bulánkům se dostal kolem
                roku 2006. Hra ho tehdy nadchla natolik, že se stal jedním z nejproduktivnějších
                autorů map do této české klasiky. Kromě map do hry vytvořil i dva osobní blogy
                dedikované této hře.
            </p>
            <Arrow href={localizeHref("/interviews/martin-madejewsky/")}
                >Přečíst rozhovor s Martinem Madejewským</Arrow>
            <p>Tento projekt vznikal s požehnáním autorů hry Bulánci.</p>
        {/snippet}
        {#snippet en()}
            <p>
                The first of the <i>Bulánci</i> veterans who gave us an interview was Martin
                Madejewský. Martin (also known as Made) was born in 1994 and discovered
                <i>Bulánci</i> around 2006. The game excited him so much that he became one of the most
                prolific map makers for this Czech classic. Besides maps, he also created two personal
                blogs dedicated to the game.
            </p>
            <Arrow href={localizeHref("/interviews/martin-madejewsky/")}
                >Read the interview with Martin Madejewský</Arrow>
            <p>This project has the blessing of the creators of <i>Bulánci</i>.</p>
        {/snippet}
    </Loc>

    <ImageGrid>
        <Figure image={img["01.png"]} />
        <Figure image={img["02.png"]} />
        <Figure image={img["03.png"]} />
        <Figure image={img["04.png"]} />
        <Figure image={img["05.png"]} />
    </ImageGrid>
</section>
