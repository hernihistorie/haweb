<script lang="ts">
    import PageLang from "$src/lib/components/PageLang.svelte";
    import Loc from "$src/lib/components/Loc.svelte";
    import Figure from "$src/lib/components/Figure.svelte";
    import Arrow from "$src/lib/components/Arrow.svelte";
    import Youtube from "svelte-youtube-embed";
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
                Za spolek Herní historie a projekty Československý herní archiv a RetroHerna vám
                přejeme krásné Vánoce!
            </p>
            <p>
                A jako malý dáreček pod stromeček jsme v rámci projektu o fanouškovských aktivitách
                kolem hry Bulánci připravili krátké vtipné video o tom, proč je důležité archivovat
                kromě oficiálních herních materiálů i ty materiály fanouškovské.
            </p>
        {/snippet}
        {#snippet en()}
            <p>
                On behalf of the Herní historie association and the Czechoslovak Game Archive and
                RetroHerna projects, we wish you a merry Christmas!
            </p>
            <p>
                And as a small gift under the tree, we have made a short, funny video as part of our
                project about fan activities around <i>Bulánci</i>. It shows why it is important to
                preserve not only official game materials, but also the ones made by fans.
            </p>
        {/snippet}
    </Loc>

    <Youtube id="Gh2UUKb7pIQ" />

    <Arrow
        href={localizeHref("/projects/bulanci/")}
        text={{ cs: "Otevřít stránky projektu Bulánci", en: "Open the Bulánci project page" }} />

    <Figure
        image={img["01.jpg"]}
        caption={{
            cs: "Oficiální propagace hry Bulánci z roku 2001",
            en: "Official promotional art for Bulánci from 2001",
        }} />
</section>
