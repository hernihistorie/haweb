<script lang="ts">
    import PageLang from "$src/lib/components/PageLang.svelte";
    import Loc from "$src/lib/components/Loc.svelte";
    import { localizeHref } from "#lib/paraglide/runtime.js";
    import Arrow from "#lib/components/Arrow.svelte";
    import ProjectBox from "$src/routes/projects/ProjectBox.svelte";
    import { projectBulanci } from "$src/routes/projects/bulanci/project";
</script>

<PageLang cs />

<section>
    <Loc>
        {#snippet cs()}
            <p>
                Po dvou letech usilovné práce vám přinášíme zatím náš zřejmě největší archivní
                projekt, který jsme věnovali fanouškovské tvorbě kolem digitální hry Bulánci. Tuto
                klasiku, která v nultých letech zamořila školní a firemní sítě, asi není třeba
                představovat. Jedná se o multiplayerovou střílečku z ptačí perspektivy, ve které se
                jako hráč ujímáte role extrémně agresivních polštářků zvaných bulánci.
            </p>
            <p>
                Hra si díky své dostupnosti a jednoduchosti získala mnoho hráčů, kteří kolem ní
                začali na internetu tvořit vlastní obsah – zejména webové stránky a uživatelské mapy
                do hry. Mnohé z těchto materiálů by se nenávratně ztratily, kdybychom je v rámci
                našich archivních aktivit včas nezálohovali, nezískali z fanouškovských archivů nebo
                nestáhli z postupně zanikajících platforem, jako bylo Ulož.to.
            </p>
            <ProjectBox project={projectBulanci} showDescription={false} />
            <Arrow href={localizeHref("/projects/bulanci/")}>Otevřít stránky projektu Bulánci</Arrow
            >
            <Arrow href={localizeHref("/projects/bulanci/maps")}
                >Prohlédnout a zahrát si mapy od fanoušků</Arrow
            >
            <Arrow href={localizeHref("/projects/bulanci/webs")}
                >Zabrouzdat mezi weby věnovaným hře</Arrow
            >
            <p>Projekt vzniká s požehnáním původních autorů hry Bulánci.</p>
        {/snippet}
    </Loc>
</section>
