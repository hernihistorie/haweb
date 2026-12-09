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
                Dominantou našeho archivního projektu věnovaného fanouškovským aktivitám kolem hry
                Bulánci je bezpochyby kolekce hráčských map. Ty začaly vznikat v roce 2006, kdy
                autoři vydali oficiální editor map a dali tak hráčům možnost hru samostatně
                rozšiřovat. Internetové fanouškovské aktivity se v následujících letech začaly točit
                především kolem tvorby a distribuce těchto map.
            </p>
            <p>
                Celkem se nám jich podařilo získat 750. Po internetu se šířily v letech 2006 až
                2021.
            </p>
            <Arrow href={localizeHref("/projects/bulanci/maps/")}
                >Prohlédnout a zahrát si mapy od fanoušků</Arrow>
        {/snippet}
        {#snippet en()}
            <p>
                The centerpiece of our archival project dedicated to fan activities around <i
                    >Bulánci</i> is without doubt the collection of player-made maps. They started to
                appear in 2006, when the developers released an official map editor and so gave players
                the means to expand the game on their own. In the years that followed, online fan activities
                revolved mainly around making and sharing these maps.
            </p>
            <p>
                In total, we managed to collect 750 of them. They spread around the internet between
                2006 and 2021.
            </p>
            <Arrow href={localizeHref("/projects/bulanci/maps/")}
                >Browse and play fan-made maps</Arrow>
        {/snippet}
    </Loc>

    <Figure image={img["01.png"]} />
    <PhotoCredit>Tomáš "Čápa" Čapek</PhotoCredit>
</section>
