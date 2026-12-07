<script lang="ts">
    import BulanciMenu from "../BulanciMenu.svelte";
    import BulanciOg from "../BulanciOg.svelte";
    import Loc from "#lib/components/Loc.svelte";
    import MapList from "./MapList.svelte";
    import Meta from "#lib/components/layout/Meta.svelte";
    import { projectBulanci } from "../project";
    import thesis from "$src/data/publications/hrani-sdileni-vzpominani/publication";

    const { data } = $props();
</script>

<Meta
    title={{
        cs: "Fanouškovské mapy",
        en: "Fan maps",
    }}
    section={projectBulanci.name} />
<BulanciOg
    title={{ cs: "Fanouškovské mapy – Bulánci", en: "Fan maps – Bulánci" }}
    description={{
        cs: "Archiv přibližně 750 fanouškovských map do hry Bulánci od více než 160 autorů z let 2006–2021.",
        en: "An archive of approximately 750 fan-made maps for Bulánci by more than 160 authors, from 2006–2021.",
    }}
/>

<BulanciMenu />
<Loc>
    {#snippet cs()}
        <h2>Fanouškovské mapy</h2>
        <p>
            Hra <i>Bulánci</i> dostala v roce 2006, tedy pět let po svém vydání, <b>editor map</b>,
            který umožnil dlouholetým fanouškům vytvářet a sdílet vlastní mapy a zároveň přilákal
            nové hráče. S rostoucí dostupností nástrojů pro tvorbu vlastních webových stránek se na
            internetu začaly ve větší míře šířit fanouškovské mapy. <i>Bulánci</i> tak získali druhý
            dech, který jim vydržel přibližně do roku 2012, kdy začalo množství nově zveřejňovaných
            map postupně klesat. (<a href={thesis.url}><i><Loc text={thesis.shortTitle} /></i></a>, Bakalářská práce, Rudolf Jan Suchý,
            {thesis.date.year})
        </p>
        <p>
            Tento archiv obsahuje přibližně <b>750 map</b> od více než <b>160 autorů</b>, které se
            šířily po internetu v letech 2006 až 2021. Mapy byly distribuovány především
            prostřednictvím fanouškovských webů a cloudových úložišť, jako jsou Edisk, Webshare nebo
            Ulož.to. Mapy byly získány primárně z Ulož.to, webů archivovaných na
            <a href="https://archive.org/">Internet Archive</a> a od fanoušků Jiřího Chovance a Martina
            Madejewského.
        </p>
        <p>
            Tento projekt vznikl s požehnáním <a href="http://bulanci.cz/"
                >původních autorů hry <i>Bulánci</i></a
            >.
        </p>
    {/snippet}
    {#snippet en()}
        <h2>Fan maps</h2>
        <p>
            In 2006, five years after its release, <i>Bulánci</i> (also released in English as
            <em>Combat Pillows</em>) received a <b>map editor</b> that allowed longtime fans to
            create and share their own maps while also attracting new players. As tools for creating
            personal websites became increasingly accessible, fan-made maps began to spread more
            widely across the internet. This gave <i>Bulánci</i>
            a second wind, which lasted until around 2012, when the number of newly published maps gradually
            began to decline. (<a href={thesis.url}><i><Loc text={thesis.shortTitle} /></i></a>, Bachelor's thesis, Rudolf Jan Suchý,
            {thesis.date.year})
        </p>
        <p>
            This archive contains approximately <b>750 maps</b> by more than <b>160 authors</b> that
            circulated online between 2006 and 2021. The maps were distributed primarily through fan
            websites and cloud storage services such as Edisk, Webshare, and Ulož.to. The maps were
            obtained mainly from Ulož.to, websites archived on the
            <a href="https://archive.org/">Internet Archive</a>, and from fans Jiří Chovanec and
            Martin Madejewsky.
        </p>
        <p>
            This project has the blessing of the <a href="http://bulanci.cz/"
                >original creators of <i>Bulánci</i></a
            >.
        </p>
    {/snippet}
</Loc>
<h3><Loc cs="Návod na instalaci fanouškovských map" en="Manual for installing fan maps" /></h3>
<p>
    <Loc
        cs="Fanouškovské mapy je možné hrát pouze ve verzi <i>Bulánků</i> 1.80 a 1.82. Pro jejich přídání do hry stačí zkopírovat mapy do stejné složky, ve které se nachází soubor <code>bulanci.exe</code>."
        en="Fan maps can only be played in versions <i>Bulánci</i> 1.80 and 1.82. To add them to the game, simply copy the maps to the same folder where the <code>bulanci.exe</code> file is located."
    />
</p>
<MapList maps={data.bulanciMaps} />

<style>
</style>
