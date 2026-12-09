<script lang="ts">
    import PageLang from "$src/lib/components/PageLang.svelte";
    import Loc from "$src/lib/components/Loc.svelte";
    import Figure from "$src/lib/components/Figure.svelte";
    import Arrow from "$src/lib/components/Arrow.svelte";
    import PhotoCredit from "$src/lib/components/PhotoCredit.svelte";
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
                Jestli je první tematickou polovinou našeho archivního projektu věnovaného hře
                Bulánci kolekce hráčských map, druhou (a neméně důležitou) je pak přehled
                fanouškovských webů věnovaných této klasice. Ty sloužily primárně k organizaci
                různých kolektivních aktivit, šíření vlastní tvorby, jako jsou již zmíněné mapy, a
                nebo k distribuci samotné hry. Fanoušci tak touto formou udržovali hru při životě
                nejen tím, že kolem ní udržovali živou kulturu, ale i tím, že pomáhali s jejím
                šířením. Všechny weby jsou zpřístupněny skrze projekt Internet Archive a jeho službu
                Wayback Machine.
            </p>
            <Arrow href={localizeHref("/projects/bulanci/webs/")}
                >Zabrouzdat mezi weby věnovanými hře</Arrow>
        {/snippet}
        {#snippet en()}
            <p>
                If the collection of player-made maps is the first thematic half of our archival
                project dedicated to <i>Bulánci</i>, the second (and no less important) half is the
                overview of fan websites dedicated to this classic. Fans used them mainly to
                organize group activities, to share their own creations, such as the maps mentioned
                above, or to distribute the game itself. In this way, fans kept the game alive not
                only by keeping a living culture around it, but also by helping it spread. All the
                websites are available through the Internet Archive and its Wayback Machine service.
            </p>
            <Arrow href={localizeHref("/projects/bulanci/webs/")}
                >Explore websites dedicated to the game</Arrow>
        {/snippet}
    </Loc>

    <Figure image={img["01.jpg"]} />
    <PhotoCredit>Tomáš "Čápa" Čapek</PhotoCredit>
</section>
