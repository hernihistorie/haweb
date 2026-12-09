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
                Třetí respondent z řad Bulánčích pamětníků, s kterým jsme měli příležitost udělat
                rozhovor, byl Tomáš Kukal. Tomáš se narodil roku 1992 a k Bulánkům se dostal na
                základní škole. Hru tehdy hrál se svými spolužáky a kamarády, s kterými dali i
                dohromady Klan svobodných Bulánků. Tento klan měl i vlastní blog, na kterém kromě
                jiného vycházely nejen Tomášovy uživatelské mapy do hry. Tomáš také patřil mezi ty
                produktivnější autory map, které se šířily mimo zmíněný klan.
            </p>
            <Arrow href={localizeHref("/interviews/tomas-kukal/")}
                >Přečíst rozhovor s Tomášem Kukalem</Arrow>
            <p>Tento projekt vznikal s požehnáním autorů hry Bulánci.</p>
        {/snippet}
        {#snippet en()}
            <p>
                The third of the <i>Bulánci</i> veterans we had the opportunity to interview was
                Tomáš Kukal. Tomáš was born in 1992 and discovered <i>Bulánci</i> in primary school. He
                played the game with his classmates and friends, and together they formed Klan svobodných
                Bulánků (the Clan of Free Bulánci). The clan also had its own blog, which published, among
                other things, custom maps for the game – and not only Tomáš's. Tomáš was also one of the
                more prolific map makers whose maps spread beyond the clan.
            </p>
            <Arrow href={localizeHref("/interviews/tomas-kukal/")}
                >Read the interview with Tomáš Kukal</Arrow>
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
