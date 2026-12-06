<script lang="ts">
    import PageLang from "$src/lib/components/PageLang.svelte";
    import Loc from "$src/lib/components/Loc.svelte";
    import Figure from "$src/lib/components/Figure.svelte";
    import { articleImages } from "$src/lib/articleImages";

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

<PageLang cs />

<section>
    <Loc>
        {#snippet cs()}
            <p>
                V rámci spřáteleného projektu <a href="https://www.nfa.cz/pixelarchiv/cs"
                    >Pixelarchiv.cz</a
                >, vzniklo za naší pomoci schéma Chronologie československé a české herní produkce.
                Jedná se o pracovní diagram historie místních her podle typů, žánrů a hardwarových i
                systémových platforem, který má být základem dalších kurátorských a archivačních
                strategií projektu Pixelarchiv. <strong>Třetí beSÍŤka</strong> proto bude věnována
                představení tohoto dokumentu a především kritické debatě nad jeho obsahem. Ať už vás
                zajímají osmibity a šestnáctibity, PC v 90. letech minulého století, Windows
                platformy nového tisíciletí, konzole nebo mobilní hry jste zváni v
                <strong>sobotu 19. prosince</strong>
                do
                <strong
                    ><a href="https://www.nfa.cz/cs/kino-ponrepo/navsteva-kina/kontakty"
                        >kina Ponrepo</a
                    ></strong
                > k diskuzi, komentářům i kritikám (vstup volný).
            </p>
        {/snippet}
    </Loc>

    <Figure image={img["01.png"]} />
</section>
