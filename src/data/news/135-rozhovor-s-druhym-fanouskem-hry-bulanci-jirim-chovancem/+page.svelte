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
                Druhý respondent z Bulánčích fanoušků, který nám ochotně dal interview, byl Jiří
                Chovanec. Jiří (neboli Cronos) se narodil roku 1990. Bulánky hrál primárně se svou
                rodinou a kamarády. Ačkoliv nebyl Cronos příliš produktivní, co se týče tvorby map –
                zveřejnil jen dvě –, tak jeho osobní web byl velmi důležitým místem pro distribuci
                map ostatních fanoušků. Kromě webu také založil Klan DrM.
            </p>
            <Arrow href={localizeHref("/interviews/jiri-chovanec/")}
                >Přečíst rozhovor s Jiřím Chovancem</Arrow>
            <p>Tento projekt vznikal s požehnáním autorů hry Bulánci.</p>
        {/snippet}
        {#snippet en()}
            <p>
                The second <i>Bulánci</i> fan who kindly gave us an interview was Jiří Chovanec.
                Jiří (also known as Cronos) was born in 1990. He played <i>Bulánci</i> mostly with his
                family and friends. Although Cronos was not very prolific as a map maker – he published
                only two maps – his personal website was a very important place for sharing maps made
                by other fans. Besides the website, he also founded Klan DrM.
            </p>
            <Arrow href={localizeHref("/interviews/jiri-chovanec/")}
                >Read the interview with Jiří Chovanec</Arrow>
            <p>This project has the blessing of the creators of <i>Bulánci</i>.</p>
        {/snippet}
    </Loc>

    <ImageGrid>
        <Figure image={img["01.png"]} />
        <Figure image={img["02.png"]} />
    </ImageGrid>
</section>
