<script lang="ts">
    import ProjectPage from "$src/lib/components/project/ProjectPage.svelte";
    import PageLang from "$src/lib/components/PageLang.svelte";
    import { projectBulanci } from "./project";
    import BulanciMenu from "./BulanciMenu.svelte";
    import Loc from "#lib/components/Loc.svelte";
    import MapGallery from "./maps/MapGallery.svelte";
    import { mapListHref } from "./maps/mapList";
    import { AUTHORS_PATH } from "./authors/authorList";
    import AuthorGallery from "./authors/AuthorGallery.svelte";
    import { WEBS_PATH } from "./webs/webList";
    import WebNetworkPreview from "./webs/WebNetworkPreview.svelte";
    import { localizeHref } from "$src/lib/paraglide/runtime";
    import Arrow from "#lib/components/Arrow.svelte";
    import ActionButton from "#lib/components/ActionButton.svelte";
    import IconPlay from "@lucide/svelte/icons/play";
    import Figure from "$src/lib/components/Figure.svelte";
    import PublicationCard from "$src/lib/components/publication/PublicationCard.svelte";
    import thesis from "$src/data/publications/hrani-sdileni-vzpominani/publication";
    import InterviewBox from "$src/lib/components/interviews/InterviewBox.svelte";
    import { isInterviewShown } from "#lib/interviews.js";
    import { data as chovanecInterview } from "$src/routes/interviews/jiri-chovanec/interview";
    import { data as kukalInterview } from "$src/routes/interviews/tomas-kukal/interview";
    import { data as madejewskyInterview } from "$src/routes/interviews/martin-madejewsky/interview";
    import { data as pokornyInterview } from "$src/routes/interviews/jan-pokorny/interview";
    import { data as hurnikovaInterview } from "$src/routes/interviews/kamila-hurnikova/interview";
    import { data as kopeckyInterview } from "$src/routes/interviews/lubor-kopecky/interview";
    import AssetList from "$src/lib/components/asset/AssetList.svelte";
    import PhotoCredit from "$src/lib/components/PhotoCredit.svelte";
    import { articleImages } from "$src/lib/articleImages";

    const { data } = $props();

    const fanInterviews = [
        chovanecInterview,
        kukalInterview,
        madejewskyInterview,
        pokornyInterview,
    ];
    const authorInterviews = [hurnikovaInterview, kopeckyInterview].filter(isInterviewShown);

    const websHref = $derived(localizeHref(`${WEBS_PATH}/`));

    const img = articleImages(
        import.meta.glob("./img/bulanci_internet.jpg", {
            eager: true,
            query: "?w=1280;640&enhanced&placeholder",
            import: "default",
        }),
        import.meta.glob("./img/bulanci_internet.jpg", { eager: true, import: "default" }),
        import.meta.glob("./img/bulanci_internet.jpg", {
            eager: true,
            query: "?as=meta:width;height",
            import: "default",
        }),
    );
</script>

{#snippet internetPhoto()}
    <Figure image={img["bulanci_internet.jpg"]} />
    <PhotoCredit>Tomáš "Čápa" Čapek</PhotoCredit>
{/snippet}

<BulanciMenu />

<ProjectPage project={projectBulanci}>
    <PageLang cs />
    <div>
        <Loc
            cs="<p><strong>Název projektu</strong>: Bulánci
                <p><strong>Jména zpracovatelů</strong>: Rudolf Jan Suchý, David Labský, Vít Jindra
                <p><strong>Rok dokončení projektu</strong>: 2026"
            en="<p><strong>Project name</strong>: Bulánci
                <p><strong>Names of the involved archivists</strong>: Rudolf Jan Suchý, David Labský, Vít Jindra
                <p><strong>Year of project completion</strong>: 2026"
        />
        <hr />
    </div>
    <Loc>
        {#snippet cs()}
            <p>
                <i>Bulánci</i> jsou hrou, kterou je téměř zbytečné představovat. Jedná se o akční
                top-down střílečku z konce roku 2001, v níž se hráč ujímá role příslušníka
                fiktivního druhu bulánků a snaží se na ploše jediné obrazovky zneškodnit co nejvíce
                protihráčů. Hra byla pro hráče přitažlivá zejména svou jednoduchostí – jak z
                hlediska herních mechanismů, tak i díky tomu, že nevyžadovala instalaci – a zároveň
                výraznou estetikou, která kombinovala roztomilé motivy s brutalitou a drsností.
                <i>Bulánci</i>
                byli druhým titulem autorského uskupení <b>SleepTeam Labs</b>, které předtím
                vytvořilo slavnou českou point-and-click adventuru
                <i>Polda aneb S poctivostí nejdřív pojdeš</i>. Tým tvořili Jaroslav Wagner, Radek
                Matějka, Lubor Kopecký a Kamila Hurníková. <i>Bulánci</i> vznikli jako zcela nezávislá
                hra, jejíž distribuce využívala tehdy nových technologií. Mnoho hráčů se k ní dostalo
                prostřednictvím CD příloh časopisů, ještě více jich však hru objevilo díky postupně se
                rozšiřujícímu přístupu k internetu. Tvůrci provozovali vlastní web, odkud bylo možné hru
                stáhnout. Zároveň se šířila prostřednictvím řady webových katalogů a úložišť, jako byla
                Slunečnice nebo později Ulož.to.
            </p>

            {@render internetPhoto()}

            <p>
                <i>Bulánci</i> byli hrou, kterou lidé hráli téměř výhradně offline. Byla to hra, kvůli
                níž se sourozenci mačkali u domácího počítače a která okupovala školní i firemní počítačové
                sítě, kde žákům a zaměstnancům nabízela alternativní program k práci či studiu. S rostoucí
                popularitou internetu však vznikla malá, ale velmi aktivní komunita online fanoušků. Ta
                začala pořádat internetové zápasy, zakládat herní klany a vytvářet webové stránky i vlastní
                obsah do hry.
            </p>

            <p>
                Tento archivní projekt mapuje právě internetové aktivity spojené s touto kultovní
                českou hrou. Naleznete v něm rozhovory se čtyřmi fanoušky vedené metodou orální
                historie, přibližně 750 fanouškovských map, přehled 56 fanouškovských webů a několik
                materiálů, které nám poskytli sami autoři hry, stejně jako dva rozhovory s nimi.
            </p>

            <p>
                Tento projekt vznikl s požehnáním <a href="http://bulanci.cz/"
                    >původních autorů hry <i>Bulánci</i></a
                >.
            </p>
        {/snippet}
        {#snippet en()}
            <p>
                <i>Bulánci</i> (also released in English as <em>Combat Pillows</em>) released in
                late 2001, it is a top-down action shooter in which players take on the role of
                members of a fictional species of buálnci and attempt to eliminate as many opponents
                as possible within a single-screen arena. The game appealed to players primarily
                through its simplicity – both in terms of its gameplay mechanics and the fact that
                it required no installation – as well as its distinctive aesthetic, which combined
                cute imagery with brutality and a rough edge. <i>Bulánci</i> was the second title
                developed by the creative team <b>SleepTeam Labs</b>, which had previously created
                the famous Czech point-and-click adventure game
                <i>Polda aneb S poctivostí nejdřív pojdeš</i>. The team consisted of Jaroslav
                Wagner, Radek Matějka, Lubor Kopecký, and Kamila Hurníková. <i>Bulánci</i> was developed
                as a fully independent game and distributed using emerging technologies of the time. Many
                players discovered it through magazine CD-ROM cover discs, but even more found the game
                through increasingly accessible internet connections. The developers maintained their
                own website, where the game could be downloaded. It was also distributed through various
                software directories and file-hosting services, such as Slunečnice and, later, Ulož.to.
            </p>

            {@render internetPhoto()}

            <p>
                <i>Bulánci</i> was a game that people played almost exclusively offline. It was the game
                that brought siblings together in front of the family computer and occupied school and
                workplace computer networks, offering students and employees an alternative to their usual
                work or studies. However, as the internet grew in popularity, a small but highly active
                online fan community emerged. Its members began organizing online matches, forming gaming
                clans, and creating websites and their own content for the game.
            </p>

            <p>
                This archival project documents precisely these online activities surrounding this
                cult Czech game. It includes oral history interviews with four fans, approximately
                750 fan-made maps, an overview of 56 fan websites, and several materials provided by
                the game's developers, as well as two interviews with the developers themselves.
            </p>

            <p>
                This project has the blessing of the <a href="http://bulanci.cz/"
                    >original creators of <i>Bulánci</i></a
                >.
            </p>
        {/snippet}
    </Loc>

    <p class="play">
        <ActionButton variant="filled" href={localizeHref("/projects/bulanci/play/")}>
            <IconPlay size="1.1em" />
            <Loc cs="Zahrajte si Bulánky v prohlížeči" en="Play Bulánci in your browser" />
        </ActionButton>
    </p>

    <h3><Loc cs="Články a přednášky" en="Articles and Lectures" /></h3>
    <div class="publications">
        <PublicationCard publication={thesis} compact large />
    </div>
    <h3><Loc cs="Návod na instalaci fanouškovských map" en="Manual for installing fan maps" /></h3>
    <p>
        <Loc
            cs="Fanouškovské mapy je možné hrát pouze ve verzi <i>Bulánků</i> 1.80 a 1.82. Pro jejich přídání do hry stačí zkopírovat mapy do stejné složky, ve které se nachází soubor <code>bulanci.exe</code>."
            en="Fan maps can only be played in versions <i>Bulánci</i> 1.80 and 1.82. To add them to the game, simply copy the maps to the same folder where the <code>bulanci.exe</code> file is located."
        />
    </p>
    <h3><Loc cs="Rozhovory" en="Interviews" /></h3>
    <h5><Loc cs="Autoři hry" en="The game's creators" /></h5>
    {#each authorInterviews as interview (interview.slug)}
        <InterviewBox data={interview} />
    {/each}
    <hr>
    <h5><Loc cs="Fanoušci" en="Fans" /></h5>
    {#each fanInterviews as interview (interview.slug)}
        <InterviewBox data={interview} />
    {/each}
    
    <AssetList withHeading assetTagId={30} />
    <h3><Loc cs="Fanouškovské mapy" en="Fan maps" /></h3>
    <p>
        <Loc
            cs="Vytvořili jsme archiv více než 750 fanouškovských map, které byly sdíleny na webu. Zde je ukázka nejrozšířenějších map."
            en="We have created an archive of over 750 fan-made maps that were shared online. Here is a showcase of the most popular maps."
        />
    </p>
    <MapGallery maps={data.topMaps} />
    <p class="show-all" data-pagefind-ignore>
        <Arrow href={mapListHref({})}>
            <Loc cs="Zobrazit všech" en="Show all" />
            {data.mapCount}
            <Loc cs="map" en="maps" />
        </Arrow>
    </p>

    <h3><Loc cs="Autoři a kolektivy" en="Creators and Collectives" /></h3>
    <p>
        <Loc
            cs="Mapy a weby vytvořily desítky fanoušků a klanů. Zde jsou autoři, kteří vytvořili nejvíce map."
            en="The maps and websites were made by dozens of fans and clans. Here are the creators who made the most maps."
        />
    </p>
    <AuthorGallery authors={data.topAuthors} />
    <p class="show-all" data-pagefind-ignore>
        <Arrow href={localizeHref(`${AUTHORS_PATH}/`)}>
            <Loc cs="Zobrazit všech" en="Show all" />
            {data.authorCount}
            <Loc cs="autorů a kolektivů" en="creators and collectives" />
        </Arrow>
    </p>

    <h3><Loc cs="Fanouškovské weby" en="Fan websites" /></h3>
    <p>
        <Loc
            cs="Fanoušci o hře vytvářeli vlastní weby a navzájem na sebe odkazovali. Podívejte se, jak byly propojené, a brouzdejte archiv."
            en="Fans made their own websites about the game and linked to each other's. See how they were connected, and browse the archive."
        />
    </p>
    <a class="web-network" href={websHref} tabindex="-1" aria-hidden="true">
        <WebNetworkPreview graph={data.webGraph} webs={data.webs} />
    </a>
    <p class="show-all" data-pagefind-ignore>
        <Arrow href={websHref}>
            <Loc cs="Zobrazit všech" en="Show all" />
            {data.webCount}
            <Loc cs="webů" en="websites" />
        </Arrow>
    </p>
</ProjectPage>

<style>
    .play {
        margin: 1.5em 0;
        text-align: center;
    }

    .show-all {
        margin-top: 0.75em;
    }

    .web-network {
        display: block;
        padding: 8px;
        border: 2px solid var(--color-secondary);
    }

    .web-network:hover {
        border-color: var(--color-primary);
    }

    .publications {
        display: flex;
        flex-direction: column;
        gap: 12px;
        margin: 1em 0;
    }
</style>
