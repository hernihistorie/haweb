<script lang="ts">
    import PageLang from "$src/lib/components/PageLang.svelte";
    import Loc from "$src/lib/components/Loc.svelte";
    import { localizeHref } from "#lib/paraglide/runtime.js";
    import Arrow from "#lib/components/Arrow.svelte";
    import ProjectBox from "$src/routes/projects/ProjectBox.svelte";
    import { projectBulanci } from "$src/routes/projects/bulanci/project";
</script>

<PageLang cs en />

<section>
    <Loc>
        {#snippet cs()}
            <p>
                Po dvou letech usilovné práce vám přinášíme zatím náš zřejmě největší archivní
                projekt, který jsme věnovali fanouškovské tvorbě kolem digitální hry Bulánci. Tuto
                klasiku, která v nultých letech zamořila školní a firemní sítě, asi není třeba
                představovat. Jedná se o multiplayerovou střílečku z ptačí perspektivy, ve které se
                jako hráč ujímáte role extrémně agresivních polštářků zvaných Bulánci.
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
        {#snippet en()}
            <p>
                After two years of hard work, we bring you what is probably our biggest archival
                project yet, dedicated to fan creations around the computer game <i>Bulánci</i>.
                This classic, which swept through school and office computer networks in the 2000s,
                hardly needs an introduction. It is a top-down multiplayer shooter in which you take
                on the role of extremely aggressive little pillows called Bulánci.
            </p>
            <p>
                Thanks to its accessibility and simplicity, the game won over many players, who
                began creating their own content for it on the internet – above all websites and
                custom maps. Many of these materials would have been lost forever had we not backed
                them up in time as part of our archival work, obtained them from fan archives, or
                downloaded them from gradually disappearing platforms such as the file-hosting
                service Ulož.to.
            </p>
            <ProjectBox project={projectBulanci} showDescription={false} />
            <Arrow href={localizeHref("/projects/bulanci/")}>Open the Bulánci project page</Arrow>
            <Arrow href={localizeHref("/projects/bulanci/maps")}
                >Browse and play fan-made maps</Arrow
            >
            <Arrow href={localizeHref("/projects/bulanci/webs")}
                >Explore websites dedicated to the game</Arrow
            >
            <p>This project has the blessing of the original creators of <i>Bulánci</i>.</p>
        {/snippet}
    </Loc>
</section>
