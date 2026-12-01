<script lang="ts">
    /* https://docs.google.com/document/d/1EUv8mepuz5gsXFP4tlrr3iypy-hDEpUN/edit */
	import InterviewPage from "$src/lib/components/interviews/InterviewPage.svelte";
	import Answer from "#lib/components/interviews/Answer.svelte"
	import Question from "#lib/components/interviews/Question.svelte";
    import Loc from "#lib/components/Loc.svelte";

    import { data, JP, RS } from "./interview";
    import PageLang from "$src/lib/components/PageLang.svelte";
    import InterviewAuthorMeta from "$src/routes/projects/bulanci/authors/InterviewAuthorMeta.svelte";

    let A = Answer;
    let Q = Question;
</script>

<PageLang cs en />

<InterviewPage data={data}>
    {#snippet content()}
        <Loc>
            {#snippet cs()}
                <Q speaker={RS}>Budeme se bavit o <i>Buláncích</i> a fanouškovství kolem nich, ale nejprve bych se zeptal na vaše zázemí. Kde jste vyrůstal, kam jste chodil do školy, co dělali vaši rodiče?</Q>

                <A speaker={JP}>Jsem z Prahy. Narodil jsem se v roce 1990 a vyrůstal jsem v Praze vlastně celý život. Máma dělala v pojišťovnictví a táta často měnil práci. Dělal třeba ve stavebninách, v hobby marketu a taky restauroval nábytek.</A>

                <Q speaker={RS}>Kam jste chodil do školy?</Q>

                <A speaker={JP}>Na základní školu jedna na Černým Mostě.</A>

                <Q speaker={RS}>Kde jste se poprvé dostal k počítači?</Q>

                <A speaker={JP}>Doma i ve škole. Měli jsme hodiny informatiky a občas jsme se tam dostávali i na supl. Právě při tom jednom suplu jsme začali hrát <i>Bulánky</i>. Objevil to kamarád. Hráli jsme až ve třech na jednom počítači. Později jsme to tak hráli i na našich domácích počítačích. Bylo to sice stísněný, ale byla u toho legrace.</A>

                <Q speaker={RS}>Kdy jste se k těm <i>Bulánkům</i> dostal?</Q>

                <A speaker={JP}>To mi bylo 15 let, takže v roce 2005.</A>

                <Q speaker={RS}>Tou dobou jste měli už doma internet?</Q>

                <A speaker={JP}>Ne, to jsme neměli. Vše šlo skrz školu, ale tam jsme měli zakázaný hrát a stahovat hry.</A>

                <Q speaker={RS}>Jak se tam ti <i>Bulánci</i> dostali?</Q>

                <A speaker={JP}>Ani nevím. Já jsem k tomu přišel, když už ta hra v počítači byla.</A>

                <Q speaker={RS}>A jaké jiné hry jste hrál?</Q>

                <A speaker={JP}>Už někdy v šesti letech jsem hrál <i>Sonica</i>. To jsme měli počítač s Windows 95. Pak jsem dlouho nehrál. Hrál jsem docela hodně, například hry třeba <i>Dyna Blaster</i> nebo <i>Mafia</i>. Na <i>Mafii</i> se mi líbilo hlavně to, že jsem mohl řídit různý auta a jezdit i na manuální převodovku.</A>

                <Q speaker={RS}><i>Bulánky</i> jste tedy hrál s kamarády ze školy?</Q>

                <A speaker={JP}>Primárně s kamarádama, ale doma jsem hrál i sám, abych se připravil na další hru s kamarády.</A>

                <Q speaker={RS}>A hráli jste jen <i>Bulánky</i>?</Q>

                <A speaker={JP}>Ne, i další hry. <i>Bomberman</i> a tak dále.</A>

                <Q speaker={RS}>A jak jste se dostal k tvorbě map?</Q>

                <A speaker={JP}>Když vyšla verze <i>Bulánků</i> s editorem, začalo mě bavit ty mapy tvořit. Z internetu jsem stahoval mapy ostatních hráčů, kteří na to měli vlastní stránky. To mě inspirovalo, tak jsem si je taky založil a nabídnul svoje mapy.</A>

                <Q speaker={RS}>Vy jste uměl programovat?</Q>

                <A speaker={JP}>Nikoliv. To jsou stránky přes jednu službu, která to umožňuje.</A>

                <Q speaker={RS}>A kde jste bral inspiraci na tvorbu těch map?</Q>

                <A speaker={JP}>Tenkrát jsem se zajímal o městskou hromadnou dopravu a fotografoval autobusy, tramvaje a metro. Chtěl jsem mít na fotkách ty typy vozidel, které dneska už nejezdí. Tak mě napadlo s nima vytvořit mapu do <i>Bulánků</i>. Takový spojení těchto dvou světů. Nakonec dneska jezdím autobusem, takže se z koníčku stalo zaměstnání.</A>

                <Q speaker={RS}>Byl jste v kontaktu s dalšími autory map?</Q>

                <A speaker={JP}>Ne, nikdy jsem nikoho nekontaktoval.</A>

                <Q speaker={RS}>A hrál jste s kamarády ty fanouškovské mapy?</Q>

                <A speaker={JP}>Ano, zkoušeli jsme různý. Plus kamarád taky nějaký mapy vytvořil, ty jsme taky hráli.</A>

                <Q speaker={RS}>Takže jste ten zájem o <i>Bulánky</i> sdílel hlavně s těmi kamarády?</Q>

                <A speaker={JP}>Ta hra se mi líbila nejen, že je volně šiřitelná, ale je to taková hra s příjemnou grafikou, s možností zahrát si to jak sám, tak s přáteli. My jsme to s přáteli hráli většinou na jednom počítači, ale koukal jsem, že to snad šlo i na dálku.</A>

                <Q speaker={RS}>Hrál jste, nebo podpořil jste druhé <i>Bulánky</i>?</Q>

                <A speaker={JP}>Něco jsem zaznamenal, ale už jsem tomu nevěnoval pozornost.</A>
            {/snippet}
            {#snippet en()}
                <Q speaker={RS}>We'll be talking about <i>Bulánci</i> and the fandom around them, but first I'd like to ask about your background. Where did you grow up, where did you go to school, what did your parents do?</Q>

                <A speaker={JP}>I'm from Prague. I was born in 1990 and I actually grew up in Prague my whole life. My mom worked in insurance and my dad changed jobs often. He worked at a building supplies store, at a hobby market, and he also restored furniture.</A>

                <Q speaker={RS}>Where did you go to school?</Q>

                <A speaker={JP}>At elementary school number one in Černý Most.</A>

                <Q speaker={RS}>Where did you first get to a computer?</Q>

                <A speaker={JP}>At home and at school. We had IT classes, and sometimes we got in there during substitute classes too. It was during one of those substitute classes that we started playing <i>Bulánci</i>. A friend discovered it. Up to three of us played on one computer. Later we played that way on our home computers too. It was cramped, but it was fun.</A>

                <Q speaker={RS}>When did you come across <i>Bulánci</i>?</Q>

                <A speaker={JP}>I was 15, so in 2005.</A>

                <Q speaker={RS}>Did you already have the internet at home at that time?</Q>

                <A speaker={JP}>No, we didn't. Everything went through school, but we weren't allowed to play or download games there.</A>

                <Q speaker={RS}>How did <i>Bulánci</i> get there?</Q>

                <A speaker={JP}>I don't even know. I came to it when the game was already on the computer.</A>

                <Q speaker={RS}>And what other games did you play?</Q>

                <A speaker={JP}>Already around the age of six I played <i>Sonic</i>. We had a computer with Windows 95. Then I didn't play for a long time. I played quite a lot, for example games like <i>Dyna Blaster</i> or <i>Mafia</i>. What I liked about <i>Mafia</i> most was that I could drive various cars and even drive with a manual transmission.</A>

                <Q speaker={RS}>So you played <i>Bulánci</i> with friends from school?</Q>

                <A speaker={JP}>Primarily with friends, but at home I also played alone, to prepare for the next game with friends.</A>

                <Q speaker={RS}>And did you play only <i>Bulánci</i>?</Q>

                <A speaker={JP}>No, other games too. <i>Bomberman</i> and so on.</A>

                <Q speaker={RS}>And how did you get into making maps?</Q>

                <A speaker={JP}>When the version of <i>Bulánci</i> with the editor came out, I started enjoying making maps. From the internet I downloaded maps by other players who had their own websites for it. That inspired me, so I set one up too and offered my maps.</A>

                <Q speaker={RS}>Did you know how to program?</Q>

                <A speaker={JP}>No. They're sites made through a service that makes it possible.</A>

                <Q speaker={RS}>And where did you get inspiration for making those maps?</Q>

                <A speaker={JP}>Back then I was interested in public transport and photographed buses, trams and the metro. I wanted to have photos of the types of vehicles that no longer run today. So it occurred to me to make a <i>Bulánci</i> map with them. A kind of merging of those two worlds. In the end I drive a bus today, so the hobby became my job.</A>

                <Q speaker={RS}>Were you in contact with other map authors?</Q>

                <A speaker={JP}>No, I never contacted anyone.</A>

                <Q speaker={RS}>And did you play the fan-made maps with your friends?</Q>

                <A speaker={JP}>Yes, we tried various ones. Plus a friend also made some maps, and we played those too.</A>

                <Q speaker={RS}>So you shared your interest in <i>Bulánci</i> mainly with those friends?</Q>

                <A speaker={JP}>I liked the game not only because it's freely distributable, but because it's a game with pleasant graphics, with the option to play it both alone and with friends. My friends and I mostly played it on one computer, but I saw that it apparently worked remotely too.</A>

                <Q speaker={RS}>Did you play, or support, other <i>Bulánci</i> fans' work?</Q>

                <A speaker={JP}>I noticed some of it, but I didn't pay it any more attention.</A>
            {/snippet}
        </Loc>
    {/snippet}
    {#snippet meta()}
        <InterviewAuthorMeta name="JP3035" />
    {/snippet}
</InterviewPage>