<script lang="ts">
    import PageLang from "$src/lib/components/PageLang.svelte";
    import Loc from "$src/lib/components/Loc.svelte";
    import Figure from "$src/lib/components/Figure.svelte";
    import { articleImages } from "$src/lib/articleImages";

    const img = articleImages(
        import.meta.glob("../132-chronologie-ceskoslovenske-a-ceske-herni-produkce-bude-predstavena-na-treti-besitce/img/*", {
            eager: true,
            query: "?w=1600;800&enhanced",
            import: "default",
        }),
        import.meta.glob("../132-chronologie-ceskoslovenske-a-ceske-herni-produkce-bude-predstavena-na-treti-besitce/img/*", { eager: true, import: "default" }),
        import.meta.glob("../132-chronologie-ceskoslovenske-a-ceske-herni-produkce-bude-predstavena-na-treti-besitce/img/*", {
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
                Připomínáme, že již <strong>tuto sobotu</strong> proběhne
                <strong>3. beSÍŤka</strong>
                spřátelného projektu <a href="https://www.nfa.cz/pixelarchiv/cs">Pixelarchiv.cz</a>,
                který zde bude prezentovat schéma Chronologie československé a české herní produkce,
                na které jsme se podílali. Jedná se o pracovní diagram historie místních her podle
                typů, žánrů a hardwarových i systémových platforem, který má být základem dalších
                kurátorských a archivačních strategií projektu Pixelarchiv. Třetí beSÍŤka se koná v
                prostorech
                <strong
                    ><a href="https://www.nfa.cz/cs/kino-ponrepo/navsteva-kina/kontakty"
                        >kina Ponrepo</a
                    ></strong
                > a bude věnována nejen představení tohoto dokumentu a především kritické debatě nad jeho
                obsahem. Vstup volný.
            </p>
        {/snippet}
    </Loc>

    <Figure image={img["01.png"]} />
</section>
