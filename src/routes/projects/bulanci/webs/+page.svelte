<script lang="ts">
    import BulanciMenu from "../BulanciMenu.svelte";
    import BulanciOg from "../BulanciOg.svelte";
    import Loc from "#lib/components/Loc.svelte";
    import Meta from "#lib/components/layout/Meta.svelte";
    import { projectBulanci } from "../project";
    import WebList from "./WebList.svelte";

    const { data } = $props();
</script>

<Meta
    title={{
        cs: "Fanouškovské weby",
        en: "Fan websites",
    }}
    section={projectBulanci.name} />
<BulanciOg
    title={{ cs: "Fanouškovské weby – Bulánci", en: "Fan websites – Bulánci" }}
    description={{
        cs: `Přehled ${data.webCount} archivovaných fanouškovských webů o hře Bulánci z let 2001–2012.`,
        en: `An overview of ${data.webCount} archived fan websites about Bulánci from 2001–2012.`,
    }} />

<BulanciMenu />
<Loc>
    {#snippet cs()}
        <h2>Fanouškovské weby</h2>
        <p>
            Hra <i>Bulánci</i> vyšla v době, kdy se postupně rozšiřovala obliba tvorby
            fanouškovských webů, které hráčům umožňovaly sdílet vlastní výtvory a navazovat kontakty
            s dalšími autory. V případě <i>Bulánků</i> lze tvorbu fanouškovských webů rozdělit do
            dvou etap: první probíhala přibližně v letech 2001–2006 a druhá v letech 2006–2012.
            První etapa byla spojena zejména s weby vytvářenými prostřednictvím
            <b>bezplatných webhostingových služeb</b>, jako byl Webzdarma, zatímco pro druhou etapu
            byla typická především <b>platforma Blog.cz</b>. V první etapě vznikaly zejména weby
            sloužící k distribuci oficiálního obsahu od autorů hry, který fanoušci jen mírně
            upravovali. Druhá etapa se naopak vyznačovala tvorbou a distribucí fanouškovských map.
            Vedle osobních blogů, na nichž autoři zveřejňovali vlastní mapy a upozorňovali na tvorbu
            ostatních, vznikaly v této době také weby zaměřené na shromažďování a agregaci
            fanouškovských map. (<a href="https://dspace.cuni.cz/handle/20.500.11956/212593"
                ><i>Hraní, sdílení, vzpomínání</i></a
            >, Bakalářská práce, Rudolf Jan Suchý, 2026)
        </p>
        <p>
            Tento přehled obsahuje <b>{data.webCount} webů</b>, které byly archivovány a
            zpřístupněny prostřednictvím projektu
            <a href="https://archive.org/">Internet Archive</a>. Jedná se především o weby věnované
            výhradně hře <i>Bulánci</i>, ale také o několik osobních webů a blogů, které se tomuto
            tématu věnovaly pouze okrajově. Ty ukazují, že šíření map prostřednictvím vlastních
            webových stránek nebylo výsadou pouze nejzapálenějších fanoušků.
        </p>
        <p>
            Tento projekt vznikl s požehnáním <a href="http://bulanci.cz/"
                    >původních autorů hry <i>Bulánci</i></a
                >.
        </p>
    {/snippet}
    {#snippet en()}
        <h2>Fan websites</h2>
        <p>
            <i>Bulánci</i> was released at a time when creating fan websites was becoming
            increasingly popular. These websites allowed fans to share their own creations and
            connect with other creators. In the case of <i>Bulánci</i>, the development of fan
            websites can be divided into two periods: the first, spanning approximately 2001–2006,
            and the second, covering 2006–2012. The first period was associated primarily with
            websites created using <b>free web hosting services</b> such as Webzdarma, while the
            second was largely shaped by the <b>Blog.cz platform</b>. During the first period,
            websites mainly served to distribute official content provided by the game's developers,
            which fans modified only slightly. The second period, by contrast, was characterized by
            the creation and distribution of fan-made maps. Alongside personal blogs, where creators
            published their own maps and highlighted the work of others, websites dedicated to
            collecting and aggregating fan-made maps also emerged. (<a
                href="https://dspace.cuni.cz/handle/20.500.11956/212593"
                ><i>Playing, Sharing, Remembering</i></a
            >, Bachelor's thesis, Rudolf Jan Suchý, 2026)
        </p>
        <p>
            This overview contains <b>{data.webCount} websites</b> archived and made accessible
            through the
            <a href="https://archive.org/">Internet Archive</a>
            project. Most of them are dedicated exclusively to <i>Bulánci</i>, but the selection
            also includes several personal websites and blogs that only touched on the game as a
            secondary topic. These demonstrate that distributing maps through a personal website was
            not limited to the most dedicated creators.
        </p>
        <p>
            This project has the blessing of the <a href="http://bulanci.cz/"
                >original creators of <i>Bulánci</i></a
            >.
        </p>
    {/snippet}
</Loc>
<WebList webs={data.webs} graph={data.graph} />

<style>
</style>
