<script lang="ts">
    import Figure from "$src/lib/components/Figure.svelte";
    import { img } from "./images";
    import { localizeHref } from "$src/lib/paraglide/runtime";
</script>

<section>
    <Figure image={img["01-kolaz-screenshoty.jpg"]} />

    <p>
        Nejstarší videohry, kterým se u nás v Československu říkalo Televizní hry, jsou na první
        pohled jednotvárnou herní generací: Tenis, hokej, tenis a zase jen tenis, případně s krycím
        jménem <em>Pong</em> (po vzoru první úspěšné arkády). S omezenými možnostmi tehdejší
        technologie, založené na pevně zadrátované logice bez pokročilejších čipů (o
        mikroprocesorech ani nemluvě), a omezované i cenou materiálu, to ani jiné být nemohlo. Známé
        rčení však říká, že když dva dělají totéž, není to totéž - a bližší pohled na první generaci
        videoher mu dává rozhodně za pravdu. Je až neuvěřitelné, kolik různých variant a odlišností
        se do zmíněné relativně banální hry dostalo právě v oněch pionýrských dobách, kdy ještě
        tvůrce nesvazovaly vlastnosti unifikovaných čipů. Zatímco
        <a href={localizeHref("/articles/94-letem-svetem-televiznich-tenisu")}>minulý článek</a> jsem
        věnoval stručnému přehledu alespoň některých částí oné herní laviny, která v 70. letech obletěla
        svět, dnes se podíváme na pestrou paletu příchutí, které nabízí jakási pomyslná videoherní kuchařka
        té doby. (Neodolal jsem sice v nadpisu oblíbenému klišé "100x jinak", avšak prostudovaných her
        ještě celou stovku nemám: Je jich v této chvíli jen 59, takže leccos ještě zbývá na případná další
        pokračování.)
    </p>

    <p>
        Následující řádky jsou založeny především na studiu hardwaru (software v této herní generaci
        ještě nefiguroval) - za zdroje posloužila především schémata zapojení jednotlivých her, ať
        už byla otištěna v knihách a časopisech, uživatelských návodech, nebo získána reverzním
        inženýrstvím (několik příkladů je v závěru textu). Zkoumání historických okolností vzniku
        jednotlivých her není tématem tohoto článku, zvláštní důraz však dopřeji vlastnostem
        typickým pro hry vzniklé na území tehdejšího Československa. Upozorňuji, že to bude dlouhé,
        a převážně technicky zaměřené.
    </p>

    <p>
        <b
            >Nejdříve se na hry uvedené generace podíváme optikou hráče - jak se hrály, a čím se
            navzájem lišily z vnějšího pohledu.</b>
    </p>

    <p>
        Těžištěm jsou zde jednoznačně míčové hry (variace na tenis) určené pro dva hráče, větší
        počet hráčů (maximálně 4) je vzácností. Řada konstrukcí nabízí i několik dalších her, které
        se však od základního modelu liší jen nepatrně: Častý je hokej či fotbal, kde se míč vedle
        horního a spodního okraje hřiště odráží také od částí bočních stěn (v nichž se zobrazují
        otvory reprezentující branky), vzácnější je v této generaci squash či pelota (s oběma hráči
        na stejné straně hřiště - objevuje se více až s příchodem specializovaných čipů). Mezi
        rarity patří vzácně se vyskytující hry s gravitací (<em>Pongtronics</em>), s překážkou na
        hřišti (<em>Bumper</em>), nebo přičítání trestných bodů za přešlap pálkou za středovou čáru
        (Tesla VÚST).
    </p>

    <p>
        Poměrně jednoduchým trikem, jak snadno rozšířit počet nabízených her, bylo inverzní
        zobrazení jedné či obou pálek, které vytvořilo jakousi pohybující se díru ve stěně. Pokud se
        navíc v návodu prohlásilo za další hru jednoduché ponechání díry mimo obrazovku (vzniká
        stěna bez díry), hned se mohla konzole honosit vysokým počtem nabízených her. Vyznačuje se
        tím především rodina her <em>Videomaster</em>, něco podobného však najdeme také u další
        britské hry <em>Videosport</em>, a vyskytla se i děravá stěna na středu hřiště (jedna z
        variant v časopisu <em>Elektor</em>, a také
        <a href={localizeHref("/articles/91-prototyp-televiznich-her-z-tesly-vust")}
            >prototyp z Tesly VÚST</a
        >). Hra <em>Multiplay 80</em> pro změnu nabízí herní variantu se stěnou přes spodní část
        hřiště, jejíž polohu i výšku může hráč ovládat (pálka prodloužená až do konce obrazového
        snímku). Tyto speciality šly často ruku v ruce s dalšími nápady, jak hru ozvláštnit, takže
        můžeme potkat díru ve stěně ovládanou oběma hráči společně (<em>Videosport</em>), nebo
        samovolně se kývající pálky či díry (podobné hře ve větru - <em>Videomaster</em>). Raritou
        je vizuální rozlišení pálek, pomocí proužkovaného zobrazení jedné z nich (starší verze
        <em>Videomaster</em>, Tesla VÚST).
    </p>

    <p>
        Vedle toho najdeme i hrstku her, které se tradičnímu konceptu míčových her na obrazovce
        vymykají. Již <em>Magnavox Odyssey</em> nabízí cartridge s několika dalšími hrami,
        založenými především na pohybu kurzoru pod obrázkovou fólií přiloženou na obrazovce,
        případně na různém zhasínání objektů při jejich kolizi. I mezi návody v různých časopisech
        se okrajově objevily jednoduché hry na honěnou (či modifikace "Najdi minu"), hra
        <em>Space War</em>
        s několika následovníky (kde po sobě hráči střílejí mžikovým roztažením svého obdélníčku na
        celou šířku obrazovky), i několik dalších her bez míče (vzorové projekty z knihy Davida L.
        Heisermana, nebo rovněž knižně vydané sovětské koňské dostihy <em>Skački</em>).
    </p>

    <p>
        Samostatnou kapitolu tvoří střelecké hry s optickou puškou, které však doplňovaly nabídku
        herních přístrojů jen vzácně: Mezi hrami bez specializovaných čipů je nabízí vlastně jen <em
            >Magnavox Odyssey</em>
        a pozdější verze <em>Ping-O-Tronic</em>. Za zmínku stojí také netypická sovětská hra B.
        Igoševa a I. Kočeva, jejíž světelná pistole míří na obrazovku osciloskopu.
    </p>

    <p>
        Poměrně častá je varianta hry pro jediného hráče, která má v naprosté většině podobu
        tenisové tréninkové stěny. Dala se snadno realizovat prostým vypnutím svislé složky v
        zobrazování jedné z pálek, která se tak změnila na souvislou čáru přes celou výšku obrazovky
        - má to tak i konzole Tesla XD 8000A. Sovětská <em>Palestra 02</em> dává dokonce hráči na
        vybranou, na které straně hřiště chce stěnu mít. Raritou je italská hra
        <em>Ping-O-Tronic</em>, která umí stěny nasadit současně na obě strany hřiště, čímž vzniká
        "hra pro nula hráčů", resp. jakési demo (podobný režim nicméně používá i arkádový
        <em>Pong</em>, pokud zrovna na stroji nikdo nehraje, aby přilákal další hráče). Ojediněle se
        setkáváme i s funkcí automatického protihráče, kdy je poloha strojem řízené pálky propojena
        se signálem polohy míče. Tato varianta má ovšem spíše jen estetický význam: Pálka, která
        nikdy nemine míč, je z pohledu hratelnosti ekvivalentem zmíněné stěny. Existoval nicméně i
        pokus o méně neomylného protihráče (pálka s jistou pravděpodobností míč propouští - hokej z
        knihy M. Ovečkina), a ještě více z řady vybočuje automat "Superman" P. Busbyho, který
        nejenže má omezenou rychlost reakce, ale dokáže analogově implementovaným výpočtem podle
        herní situace skórovat i odrazem od mantinelu.
    </p>

    <p>
        Míčové hry této generace se ovládaly výhradně pomocí potenciometrů, což je s ohledem na
        jejich více či méně analogovou podstatu pochopitelné. Způsoby ovládání byly ovšem různé:
        Pálkami bylo možno pohybovat buď všemi směry (vodorovně i svisle, po vzoru <em>Odyssey</em
        >), nebo pouze svisle (jako to má <em>Pong</em>), ojediněle mohl hráč po odpálení míče ještě
        ovládat jeho let k soupeři. Hráči tak měli v ruce od jednoho až do tří potenciometrů
        (tendence časem směřovala ke zjednodušení na jediný), nejčastěji na ovladačích, připojených
        ke hře kablíkem. Méně často se vyskytovalo levnější provedení s knoflíky přímo na přístroji,
        u něhož se však hráči museli tísnit. Ojediněle se objevily i takzvané tahové potenciometry
        (s přímočarým pohybem), které sice slibovaly lepší analogii mezi pohybem knoflíku a pálky na
        obrazovce (a také módní vzhled), avšak ergonomicky se příliš neosvědčily. Doporučoval je i
        první z československých návodů.
    </p>

    <p>
        Vyskytovaly se dokonce i různě řešené analogové joysticky (obrázek 2). Pohyb jejich páky
        (snímaný dvojicí potenciometrů) odpovídal přímo pohybu pálky na obrazovce, takže bychom
        mohli chování takového systému přirovnat spíše k ovládání myší, než dnes tradičním
        joystickem. Najdou se ojediněle i v Československu (joysticky používal například prototyp z
        Tesly VÚST), nebo v Sovětském svazu, a mezi vyložené rarity můžeme zařadit golfový míček na
        páce joysticku postaveného na podlahu (tým R. Baera), nebo britský joystick se třemi
        potenciometry (P. Busby), který kromě pohybu pálky všemi směry uměl řídit ještě i let míče -
        otáčením hlavice na vrcholu páky. Spíše pro pobavení zmíním asi nejbláznivější nápad z týmu
        R. Baera, který nebyl nikdy realizován: Řídit hru zpěvem či pískáním (vpravo zvyšováním,
        vzhůru zesilováním tónu).
    </p>

    <Figure
        image={img["02-kolaz-joysticky.jpg"]}
        caption={{
            cs: "Obrázek 2: Analogové joysticky - po řádcích: Golfová specialita prototypu Brown Box, třípotenciometrové monstrum k britskému TV Fotbalu, kompromisní kývající se kolečko Z. Hradiského, sovětský Vzdušný boj, vnitřek TV Fotbalu, amatérský princip dle ročenky AR 1981, a trojice profesionálních joysticků s kulovým čepem - Multiplay 80 s převzatou arkádovou verzí (pohled zevnitř), japonský hokej s joystickem určeným pro kvadrofonii (rovněž zevnitř), a světlá krabička z Tesly VÚST.",
        }} />

    <p>
        Součástí ovladače bylo v naprosté většině ještě tlačítko pro podání, neboli návrat míče na
        hřiště po gólu (zde si dovoluji sportovní terminologii trochu míchat, když analogie mezi
        obrazovkou a skutečnými sporty je beztak jen přibližná). Můžeme ovšem najít i případy, kdy
        je tlačítko umístěno přímo na herním přístroji, nebo úplně chybí - ovladače bez tlačítek
        jsou typické především pro hry ze Sovětského svazu (ale patří sem i prototyp z Tesly VÚST).
        Ojediněle na ovladači objevíme ještě i druhé tlačítko, provádějící nějakou překvapivou akci
        - zrychlení míče, nebo československou specialitu v podobě skoku pálky ke středové čáře. <em
            >Multiplay 80</em> umí v průběhu hry míč tlačítkem i zastavovat.
    </p>

    <p>
        Co se v jednotlivých hrách děje s míčem, aby se po gólu znovu vrátil do hry, to si se všemi
        detaily ani netroufám zde vypočítávat. Kreativita autorů byla veliká, takže míč někde odletí
        mimo obrazovku, jinde poletuje po jejím okraji, po krajové či středové čáře, nebo i po celém
        hřišti, zamíří na nějaké určené místo, nebo prostě zamrzne tam, kde právě je. Přitom je
        někde viditelný a jinde zhasnutý, a zpět do hry se dostává různými způsoby - tlačítko podání
        často jen překlopí směr pohybu tak, aby míč zamířil zpět na hřiště, může však být definovaná
        i nějaká jeho výchozí poloha (na středu či okraji hřiště, někdy dokonce synchronizovaná s
        polohou podávající pálky), setkáme se s časovými prodlevami a různými formami automatického
        podání, nebo s případy, kdy míč vůbec neopouští hřiště (je z brankové čáry odražen zpět),
        případně se při podání nezasahuje do pohybu míče, ale naopak pálky (pro ztracený míček si
        někam dojde - další specialita především československých konstrukcí, i když vzácně podobný
        postup najdeme i jinde). Několik her má i dodatečné tlačítko pro nucené přitažení míče na
        hřiště, jako přípravu na novou rozehrávku, nebo před zahájením celé hry (M. J. Hughes pro
        svůj <em>Tele-Tennis</em> dokonce takové tlačítko personifikoval coby virtuálního sběrače míčků
        - "Ball boy").
    </p>

    <p>
        To, co bychom dnes nazvali volbou obtížnosti hry, je obvykle zastoupeno nastavením rychlosti
        míče (zpravidla jen ve vodorovné složce) pomocí potenciometru či přepínače, i když ne
        všechny hry toto mají. Poměrně vzácné jsou hry s automatickými změnami rychlosti, reagující
        na počet gólů nebo odrazů míče od pálek, jejichž nejznámějším zástupcem je arkádový <em
            >Pong</em
        >.
    </p>

    <p>
        Důležité rozdíly existují i v mechanice odrazů od pálky. V nejjednodušší verzi se při
        kontaktu míče s pálkou jen změní směr vodorovné složky jeho pohybu, čímž je sice elegantně
        dodrženo pravidlo o stejném úhlu dopadu i odrazu, avšak z pohledu hratelnosti je tato verze
        dosti nezajímavá - pohybují-li se pálky jen svisle, je dráha míče po hřišti (na rozdíl od
        skutečného tenisu) prakticky pevně daná, aniž by ji hráči mohli výrazněji ovlivnit. Autoři
        her se proto snažili různými způsoby umožnit změnu směru míče při odrazu od pálky. <em
            >Magnavox Odyssey</em>
        dává hráčům plnou kontrolu nad pohybem míče ve svislém směru, což je ovšem nerealistické a z
        pohledu hráče i nepraktické - hrozí zde spíše boj se zvládnutím tří potenciometrů najednou,
        než s protihráčem. U pokročilejších her se často setkáváme s rozdělením pálky na více částí
        (segmentů), které míč odrážejí různými směry. To se týká především <em>Pongu</em> a dalších
        digitálně pojatých her, pokusy o podobný princip však ojediněle najdeme i v analogovém světě
        (např. <em>Ping-O-Tronic</em>). Rodina her <em>Videomaster</em> rozeznává pro změnu rychlost
        pohybu samotné pálky: Odpálením míče pohybující se pálkou můžeme jeho dráhu vychýlit
        potřebným směrem (implementace této vychytávky tak trochu zavání érou analogových počítačů).
        Určité množství her se přiklonilo jednoduše k náhodné změně směru, od prosté volby
        nahoru/dolů až po nahodilé střídání deseti různých směrů (<em>Bumper</em>). Podobný princip
        si osvojily i československé hry, kde první návod sice ještě počítal s ruční volbou směru
        dodatečným tlačítkem, vzápětí však zvítězila pro hráče jednodušší náhodná volba
        (nahoru/dolů), doplněná ještě o náhodné ovlivnění míče i na středové síti (což je v
        globálním pohledu rarita, podobně jako odrazy vždy ke středu hřiště ve fotbalové hře konzole
        <a href={localizeHref("/articles/67-pong-xd8001-pod-drobnohledem")}>Tesla XD 8001</a>). Mezi
        rarity lze dále zařadit japonský <em>Elektronický hokej</em> s realistickými odrazy míče od všech
        objektů (včetně třeba boční strany pálek), nebo britský simulátor fotbalu (P. Busby), který v
        pokročilejší variantě umí pohybem hráče odkopnout míč jakýmkoliv směrem (a simulovat i jeho zpomalování
        pohybem po trávníku), zatímco v jednodušší verzi přináší poněkud schizofrenní kombinaci ručního
        řízení míče i odrazu od mantinelů (pomocí relé přepíná polaritu ovládacích potenciometrů).
    </p>

    <p>
        Zvukovými efekty se poměrně dost šetřilo, takže mnoho her zvuk vůbec nemá. Obvykle se můžeme
        setkat nejvýše s trojicí tónů (odpálení míče pálkou, odraz od mantinelu, gól), případně jen
        s jedním či dvěma z nich. Italský <em>Ping-O-Tronic</em> dokonce místo tónů vydával jen cvakání,
        což se pak rozšířilo i v československých konstrukcích (včetně konzolí Tesla XD 8000), a také
        v Sovětském svazu. Existovaly nicméně i výjimky s až 5 tóny, změna výšky tónu podle situace ve
        hře, šum, nebo cinkání s analogově tvořenou obálkou. V naprosté většině byly herní přístroje vybaveny
        vlastním malým reproduktorem, jen vzácně s regulací hlasitosti.
    </p>

    <p>
        Podobně jako zvuk, byly i čáry ohraničující hřiště víceméně jen postradatelnou ozdobou. <em
            >Magnavox Odyssey</em> zobrazuje pouze středovou dělící čáru, některé jiné hry nemají ani
        tu. Řada dalších však svá hřiště zdobí vedle souvislé či přerušované středové čáry i horním a
        spodním mantinelem, případně celou čtveřicí obvodových čar, někdy přesně zakončených a jindy přesahujících
        do okrajů obrazu, případně tvořených masivními světlými bloky podél hran obrazovky.
    </p>

    <p>
        Počítání a zobrazování skóre bylo před nástupem specializovaných čipů velkou vzácností. S
        ohledem na množství potřebných součástek, a tím i jejich cenu, šlo o vyloženě luxusní
        záležitost. Některé hry raději nabízely jako náhradu různé mechanické pomůcky (zpravidla
        posuvné ukazatele na panelu přístroje), kterými si mohli hráči počítat skóre sami. Sovětská <em
            >Palestra 02</em>
        dokonce nabízí jak skóre počítané na obrazovce, tak i mechanické počítadlo, na kterém si
        hráči mohou sčítat například celé vyhrané zápasy. Designovou zvláštností je v tomto ohledu
        hra <em>Videomaster Olympic</em>, jejíž počítadlo skóre tvořily lesklé kuličky pokládané do
        jamek na skříňce přístroje (dokud jste je nepoztráceli).
    </p>

    <p>
        Elektronické čítače skóre počítaly typicky do 15 bodů (čtyřbitový čítač), případně do 9, 19,
        nebo až rekordních 99 bodů (kód BCD), v některých hrách však byl maximální počet bodů uměle
        omezen - například <em>Pong</em> má čítač do 19 bodů, hru však ukončí podle nastavení již
        při 11 nebo 15 bodech. Čítače reagovaly v naprosté většině na kontakt míče s odpovídající
        hranicí na okraji hřiště (ať už šlo o viditelnou čáru, synchronizační pulsy obrazu, či jiný
        podobný signál), vyskytlo se však i pár her, kde se počítaly stisky tlačítka podání, a
        dokonce existovala i detekce gólů jakýmsi timeoutem (míč se příliš dlouho neodrazil od žádné
        pálky). <em>Multiplay 80</em> nabízí také ruční režim, v němž elektronika v podstatě zastupuje
        zmíněné mechanické ruční počítadlo.
    </p>

    <p>
        Když už měla nějaká hra skóre, zobrazovalo se většinou číslicemi přímo na obrazovce - ať už
        ten luxus stojí za to, dalo by se říci. Použitý font měl vždy minimalistické rozlišení 3x5
        pixelů, a je až s podivem, kolik různých variant lze v tak malém rastru pro deset číslic
        vymyslet (obrázek 3). Jen poměrně vzácně se setkáme se zjednodušenými alternativami, kdy se
        místo číslic zobrazovaly jen nějaké tečky či čárky při okraji obrazu (měnil se jejich počet,
        délka, nebo poloha), případně se skóre zobrazovalo mimo obrazovku, displejem či řadou LED
        diod přímo na herním přístroji.
    </p>

    <Figure
        image={img["03-srovnani-fontu.png"]}
        caption={{
            cs: 'Obrázek 3: Font číslic: Co všechno lze vymyslet v rastru 3x5, aneb známá hra "Najdi 10 rozdílů".',
        }} />

    <p>
        Specialitou československých televizních tenisů je zhasínání skóre. Zatímco ve zbytku světa
        bylo zvykem skóre zobrazovat trvale (přiměřeně malými číslicemi), všechny československé hry
        vybavené počítáním skóre nějakým způsobem odstraňují vizuální kolizi míče a číslic - možná i
        proto, že je zde tendence zobrazovat číslice spíše velké, výrazné. V nejstarších návodech z <em
            >Amatérského radia</em>
        se můžeme setkat s umístěním indikace skóre (polohou čárky) za okraj herní plochy, nebo s
        rozdíly v kontrastu (černé číslice na šedém hřišti), nejčastěji však zobrazení skóre mizí,
        jakmile míč vstoupí na hřiště. V zahraničí skóre takto zhasíná jen britský
        <em>Tele-Tennis</em>
        (případně v pozdější generaci herní čip MM57100 a některé hry na MPS7600). Vyloženě
        československou specialitou je pak zhasínání skóre se zpožděním (až v momentě, kdy nový míč
        doletí na středovou čáru - dělá to tak pozdější verze z <em>Amatérského radia</em>, i
        <a href={localizeHref("/articles/70-pong-mas601-pod-mikroskopem")}>čip MAS601</a>). Tato,
        možná i bezděčně vzniklá, drobnost jakoby evokuje atmosféru televizních sportovních přenosů
        (kde podobné zpoždění vyplývalo z reakční doby operátora u titulkovacího zařízení).
    </p>

    <p>
        Jako poslední bod jsem příznačně zvolil ukončení hry. Dnes si hru bez konce sice téměř
        nedovedeme představit, v nejstarší generaci videoher je však nějaký závěr velkou vzácností.
        Jednodušší hry bez počítání skóre běžely donekonečna (vše si museli ohlídat sami hráči), ale
        i pokročilejší konstrukce bývaly v tomto skromné. Po dosažení maximálního počtu bodů se
        zpravidla na obrázku hřiště nic moc nezměnilo, jen se zablokovalo další podání či pohyb
        míče, jedna nebo obě pálky zmizely (<em>Pong</em>) či přestaly odrážet míč (AY-3-8500),
        případně se hra restartovala. Pozdní sovětský hokej M. A. Ovečkina alespoň obarvením skóre
        označí vítěze. Jediná hra této generace, která disponuje nějakou formou závěrečné obrazovky,
        je československá konzole Tesla XD 8001 (čip MAS601), která po skončení hry zhasíná obraz
        celého hřiště (takže na obrazovce zůstává pouze rekapitulace závěrečného skóre). Sovětskou
        raritou byl audiovizuální efekt výbuchu ve hrách <em>Mořský</em> a <em>Vzdušný boj</em>,
        realizovaný dosti svérázně na nejnižší fyzické úrovni - přidáním rušivého signálu do videa,
        čímž se zobrazení na televizoru rozpadlo.
    </p>

    <p>
        <b
            >V druhé části článku se podíváme na technické řešení, ukryté uvnitř jednotlivých
            herních přístrojů.</b>
    </p>

    <p>
        Podle základního principu můžeme hry rozdělit v podstatě do tří typických kategorií. Protože
        tradiční dělení systémů na analogové a digitální je v tomto případě nejednoznačné (hry
        kombinují oba principy, takže je lze s trochou fantazie všechny zařadit na jednu či naopak
        na druhou stranu), použijeme raději kritérium vlastní, které nám umožní identifikovat
        nejzřetelnější rozdíly v samotném jádru jednotlivých projektů: Budeme zkoumat způsob, jakým
        je řešeno umístění herních objektů na obrazovce. V této generaci videoher se objekty
        generovaly v podobě vhodně časovaných impulsů přímo do videosignálu (bez mezistupně dnes
        obvyklé rastrové videopaměti), takže pro jejich umístění na obrazovce bylo rozhodující
        časové zpoždění od synchronizace obrazu k zobrazenému objektu. Nejvíce her měřilo tyto časy
        analogově (nabíjením kondenzátorů) pro každý objekt zvlášť, víceméně po vzoru první konzole <em
            >Magnavox Odyssey</em> (často byl obvod dokonce zcela totožný), podobně rozšířený byl ale
        i princip referenčního analogového signálu (pilovitého), který definoval právě vykreslované místo
        obrazu centrálně. Třetím (a nejdokonalejším) způsobem bylo odměřování časů digitálně, počítáním
        hodinových impulsů - tento způsob byl ovšem také nejnáročnější na množství použitých integrovaných
        obvodů (a jejich cenu), takže se v některých projektech více či méně kombinoval s analogovou verzí.
    </p>

    <Figure
        image={img["04-casovani-objektu.jpg"]}
        caption={{
            cs: "Obrázek 4: Tři hlavní principy časování zobrazovaných objektů (načrtnuté průběhy jsou ilustrační - bez měřítka)",
        }} />

    <p>
        Obrázek 4 znázorňuje uvedené tři principy, spolu s příklady jejich technického řešení. (Pro
        srovnání zde máme různé principy, v reálných hrách však bývají obě složky zobrazeného
        objektu - horizontální i vertikální - obvykle tvořeny stejným způsobem.) V analogových
        verzích (nahoře a dole) je vždy základem pomalu rostoucí napěťový signál, který lze řídícím
        napětím (například z potenciometru ovladače) posouvat (naznačeno šedými čárami), čímž se
        mění i čas potřebný k dosažení určité rozhodovací úrovně. Následuje zobrazení objektu ve
        formě impulsu pevně dané délky, který je tvořen pravou částí obvodů. Ve verzi převzaté z
        konzole <em>Odyssey</em> (nahoře) je potřebný analogový průběh tvořen pro každý objekt zvlášť
        (diodou plně nabitý kondenzátor se vybíjí až do vyrovnání rozdílu napětí mezi vstupem z ovladače
        a úrovní otevírající tranzistor), zatímco verze s referenční pilou (dole) vytváří centrálně referenční
        signál, s nímž řídící napětí jednotlivých objektů porovnává - zobrazení objektu tak může v některých
        hrách spouštět analogový komparátor (resp. operační zesilovač), ale postačuje i zjednodušená verze
        (na obrázku), která oba signály jednoduše sčítá (pomocí rezistorů) a výsledek posuzuje proti úrovním
        nuly či jedničky na vstupu logického hradla. Oba hlavní principy mají své přednosti: První z nich
        tvoří modulární strukturu s jasně oddělenými (samostatně opravitelnými) obvody pro jednotlivé
        objekty, druhá zas šetří část součástek díky sdílení generátoru referenční pily všemi objekty
        ve hře. Najdeme pochopitelně i modifikované varianty, jako je použití časovačů 555, obvodů 74121
        pro délku vytvořeného pulsu, různé tranzistorové speciality z oblasti Sovětského svazu, nebo raritní
        dvojice analogových komparátorů (pro začátek i konec objektu) u Executive Games.
    </p>

    <p>
        Digitální hry pochopitelně používají k časování čítače, krokované základním hodinovým
        kmitočtem (i když poloha pálek kvůli ovládání potenciometry zůstává i zde v analogové
        verzi). Vždy existují nějaké základní čítače, které počítáním zobrazených řádků a pixelů
        řídí základní formát obrazu (synchronizaci a nepohyblivé objekty na obrazovce), zatímco
        pohyb míče mívají na starosti takzvané plovoucí čítače (slipping counters). Jsou víceméně
        kopií zmíněných základních čítačů (počítají stejné hodinové pulsy, a tedy přetékají
        opakovaně na stejném místě obrazovky), avšak vůči základnímu čítači mohou mít různý časový
        posun, který vyjadřuje momentální polohu zobrazeného objektu (míče). Jediný čítač tak
        odpočítává současně časování impulsů pro video, i pohyb míče ve hře, který se realizuje
        přidáváním či ubíráním několika hodinových impulsů na začátku každého obrazového snímku. Na
        obrázku vidíme stavy čítačů ve hře <em>Pong</em>, která řídí pohyb míče zápisem různých
        výchozích hodnot do čítačů po jejich přetečení (jde o americký systém s 262 řádky v
        půlsnímku), existují však i varianty skutečně vynechávající impulsy pro čítač (<em
            >Palestra 02</em
        >), a dokonce i dva sovětské projekty, pracující na teoreticky jednodušším, avšak méně
        efektivním principu neustálého porovnávání zapamatované polohy objektu s aktuálním stavem
        základních čítačů pozice na obrazovce. (Na tomto místě bych měl asi připomenout, že
        československé herní čipy MAS601-603 sem nepatří, protože polohování pohyblivých objektů
        řeší analogově.)
    </p>

    <p>
        Výše uvedenému se poněkud vymykají pozdní pokročilé návody, vydané v USA i Sovětském svazu
        knižně. Najdeme v nich digitálně časované bitmapové objekty (pevně zadrátované v pokročilé
        TTL logice), s animací i jednoduchou rotací, či vzájemnou vazbou polohy... Z pohledu
        nejstarší videoherní generace však jde o vyloženě okrajové záležitosti, jejichž význam
        považuji v době již nastupujících mikroprocesorů za dosti sporný.
    </p>

    <p>
        Podívám-li se na svůj vzorek prostudovaných her statisticky, je zastoupení všech tří
        principů poměrně vyrovnané: Každá verze kolem 6-8 rodin (nepočítám-li klony a kopie).
        Zajímavé je ovšem i srovnání geografické: V západním světě je pestrost sice největší, avšak
        převládá levný analogový princip, nepatrně častěji s referenční pilou, zatímco odvozeniny
        digitálně řešeného arkádového <em>Pongu</em> jsou mezi domácími konzolemi spíše výjimkou
        (což se však později radikálně mění s příchodem čipů, jako je AY-3-8500). Naproti tomu v
        Sovětském svazu tvoří rozsáhlé digitální projekty až polovinu publikovaných her, zatímco
        čistokrevnou referenční pilu jsem zde našel jen jedinou. Možná by se v této souvislosti dalo
        spekulovat o protikladu západní komerční tvorby, striktně omezené prodejní cenou, a spíše
        prestižní či akademické komunity sovětských odborníků, kteří materiálem šetřit nepotřebovali
        - to už se však dostávám na tenký led pouhých dohadů. Československá tvorba je v otázce
        základního principu vzácně uniformní, postavená na několika málo vzájemně příbuzných
        zdrojích: Jedná se o hry v analogovém stylu dle <em>Odyssey</em>, jen ojediněle v kombinaci
        s digitálními doplňky (Tesla VÚST a XD 8001).
    </p>

    <p>
        Rozsah většiny projektů je podobný: Typická analogově pojatá hra se pohybuje kolem 10-20
        jednoduchých čipů (obvykle logických, ale vyskytují se i jiné druhy), v případě odvozenin <em
            >Odyssey</em>
        lehce nad 30 tranzistory (bez čipů). Tyto počty však v některých případech strmě rostou
        přidáním skóre na obrazovce (kolem 40 čipů) či použitím digitálního principu (<em>Pong</em> má
        66 čipů, některé projekty z méně pokročilých sovětských součástek až kolem 130). Československé
        projekty se držely kolem skromných 10-12 čipů (asi i kvůli tehdejší ceně součástek), jen s výjimkou
        občasného pokusu o zobrazení skóre (přes 30 čipů), a z řady vybočujícího prototypu z Tesly VÚST
        (82 čipů).
    </p>

    <p>
        Většina konstrukcí byla provedena klasicky na jedné či více deskách (až 7, podle rozsahu
        zapojení), v řadě případů (asi 10x) však byly v nejrůznějších zemích publikovány i
        konstrukce sestavené jen na prototypových univerzálních deskách. Zajímavou cestou prošel
        systém malých výměnných modulů, zvažovaný a zavržený již v prototypech týmu R. Baera, který
        byl posléze znovu vzkříšen v Konzoli <em>Magnavox Odyssey</em> a některých jejích klonech.
        Pro československé verze klíčový návod v časopisu <em>Elektor</em> sice toto provedení nepřevzal,
        modulární struktura však přesto zanechala svůj otisk v publikovaném schématu zapojení, a byla
        pak znovu přijata velkou částí dále odvozených her (v Dánsku, Itálii, u nás v Československu,
        i v Polsku).
    </p>

    <p>
        Při pohledu na použité integrované obvody uvidíme velkou převahu základních TTL hradel řady
        7400, která sice tým R. Baera na konci 60. let ještě odmítl (zřejmě kvůli vysoké ceně), v
        průběhu 70. let se ale stala v podstatě standardem. V oblasti televizních her se tím široce
        rozšířila paradoxní situace: Klasické obvody TTL fungují výborně v čistě digitálním systému,
        avšak pro napůl analogové televizní hry té doby jsou svými elektrickými parametry značně
        nevhodné. Hradla, která na první pohled pracují s líbivými logickými úrovněmi a napájením
        5V, jsou totiž ve skutečnosti sestavena z bipolárních tranzistorů jen jedné polarity (NPN),
        a navzájem propojena spíše proudovými než napěťovými signály: Logickou nulu a jedničku
        vyjadřují ve skutečnosti proudy asi -1,6mA resp. 0mA. Tato nesymetrie je znát na výstupech
        hradel (v nule zvládnou 16mA, avšak v jedničce garantují jen 0,4mA při úrovni asi 3,5V), a
        obdobně i na jejich vstupech (v nule z nich teče asi 1,6mA), čímž se v kombinaci s
        analogovými obvody (typicky časovacími RC-články) zamýšlená funkce nepříjemně deformuje.
    </p>

    <p>
        Chování vstupů si žádá nízkou impedanci časovacích článků, chování výstupů naopak vysokou -
        korektní řešení mnohdy ani neexistovalo, takže se celá záplava dobových her vlastně pohybuje
        za hranicí katalogových parametrů použitých čipů: Nedodržují napěťové hranice logických
        úrovní, a často spoléhají na několikanásobně vyšší výstupní proudy v logické jedničce, než
        jaké výrobci čipů garantují. Vývojová linie od magazínu <em>Elektor</em> k československým
        konstrukcím (v <em>Amatérském radiu</em> i Tesle Piešťany) při bližším pohledu vykazuje známky
        úporného boje s tímto problémem, kdy byly přetížené synchronizační signály všelijak posilovány,
        a v ovládání míče se zas logická jednička dotahovala různě odhadnutými dodatečnými pull-up odpory
        (470 ohmů až 10 kiloohmů), aby se nesymetrie alespoň trochu vyrovnala. Pan Tibor Lengyel z Tesly
        Piešťany nám v textu svého zlepšovacího návrhu zanechal neradostnou statistiku: V zapojení konzole
        XD 8000A existovalo místo, kde 30% dodaných čipů (MH7474) nevyhovovalo, a muselo být vyměněno
        (vyhozeno). (Částečným řešením zde byla další úprava pomocného pull-up odporu [R52].)
    </p>

    <p>
        V jiných případech byla poněkud nahluchlá jednička TTL logiky naopak výhodou - nezapojený
        vstup registruje v tomto systému vždy jedničku, což celou generaci kutilů naučilo zbylé piny
        vůbec neřešit, a dva paralelně spojené výstupy navzdory vší teorii v pohodě fungují (díky
        malému zkratovému proudu z logické jedničky), což zachránilo nejen řadu autorů v Sovětském
        svazu, ale namátkou také třeba italský <em>Ping-O-Tronic</em> či prototyp z Tesly VÚST.
        Často jsou také k vidění různá ovládací tlačítka, která při stisknutí přímo zkratují výstupy
        logických hradel, čímž si poněkud násilně v logice hry vynucují prioritu, aniž by se tím
        zapojení komplikovalo - příkladem jsou tlačítka podání míče ve hrách <em>Videomaster</em>,
        ale i v řadě dalších.
    </p>

    <p>
        Technologie CMOS byla díky malému odběru a symetrickému chování pro tyto aplikace vhodnější,
        ani v západních zemích se však na hry ještě příliš nepoužívala (na východě nebyla v dané
        době k dispozici vůbec). Pěkným příkladem je zde rodina her <em>Videomaster</em> (včetně
        klonů), která je postavena na řadě 74C00 (tehdy horká novinka), použité však z velké části v
        roli analogových zesilovačů - takový integrátor či derivační obvod postavený na čipu 74C02
        vypadá opravdu zvláštně, ale díky jednoduché (a hlavně symetrické) vnitřní struktuře hradla
        funguje uspokojivě. Použití obvodů z již dávno dostupné řady 4000 autoři kvůli jejím
        parametrům striktně odmítali (je pomalejší) - jen aby byla vzápětí ve stejném zapojení
        úspěšně použita (<em>Videoshoot</em>), ovšem jen díky triku zaostřujícímu hrany videosignálu
        kladnou zpětnou vazbou. To jsme už od digitální logiky v klasickém smyslu na hony daleko.
    </p>

    <p>
        Ojediněle lze dokonce v televizních hrách najít i archaické technologie RTL či DTL, což je
        fenomén srovnatelný s občasnými radami československých autorů na ruční vybírání
        použitelných hradel mezi defektními čipy - veteš z výprodeje byla prostě nejlevnější.
    </p>

    <p>
        V analogově pojatých hrách se občas objevily i vychytávky, které potřebovaly měnit
        uspořádání obvodu spínacími kontakty (například při změně směru převrátit polaritu nějakého
        signálu). Autoři v takovém případě sahali po všem možném, takže vedle moderního čipu 4066
        (hra <em>Bumper</em>) najdeme i poněkud nekorektní improvizace s bipolárními tranzistory
        (kde si občas emitor s kolektorem vymění své role - například hry <em>Videomaster</em>), a
        objevují se ještě i elektromagnetická relé - a to nejen v relativně zaostalém Sovětském
        svazu, ale třeba i v britském <em>TV Fotbalu</em>.
    </p>

    <p>
        Základem časování každé hry byly zdroje řádkových a snímkových synchronizačních impulsů. Zde
        byly problémem navzájem protichůdné požadavky na stabilitu kmitočtu (potřebnou k udržení
        klidného obrázku na televizoru) a na přijatelnou cenu. V analogových hrách nejčastěji
        nacházíme dva oddělené RC oscilátory sestavené s pomocí logických hradel nebo tranzistorů,
        nebo vzácně i časovačů 555, v několika případech dokonce s teplotní kompenzací pomocí
        termistorů (to se týká především klonů konzole <em>Odyssey</em>). Někteří výrobci (rodina
        her <em>Videomaster</em>) prostě otázku stability přenesli na uživatele, doplněním
        ovládacích prvků pro ruční seřízení kmitočtu. Takovou hru sice bylo možno přizpůsobit
        libovolnému televizoru v libovolné zemi, její obsluhu ale asi nemůžeme označit za komfortní.
        Další hry pro změnu využívaly kmitočet z elektrické sítě (alespoň pro snímkovou
        synchronizaci, i když firma Executive Games dokázala z tohoto zdroje odvodit i synchronizaci
        řádkovou). To na jedné straně elegantně řešilo stabilitu kmitočtu a kompatibilitu s
        televizními systémy 50 i 60 Hz, na straně druhé tím však bylo vyloučeno levné a bezpečné
        napájení z baterií. Do této skupiny patří i československé hry Tesla XD 8000 a XD 8000A. Z
        řady poněkud vybočuje italský <em>Ping-O-Tronic</em> se svým LC oscilátorem (o něco stabilnější,
        avšak výrobně náročnější varianta) a uživatelsky nastavitelným posunem obrazu (vycentrování na
        obrazovce).
    </p>

    <p>
        Digitálně řešené hry získávaly hodinový kmitočet pro své četné čítače nejčastěji ze
        stabilních (i když drahých) krystalových oscilátorů, vyskytlo se však i pár zjednodušených
        her s klasickými RC oscilátory. Výjimkou je v tomto směru sovětská <em>Palestra 02</em>, s
        LC oscilátorem.
    </p>

    <p>
        Při zobrazení číslic skóre se autoři pochopitelně snažili co nejvíce využít možnosti
        dostupných čipů, takže font nejčastěji získávali použitím obvodu 7448 (dekodér pro
        sedmisegmentovky), jehož výstupy vhodně promítli do videosignálu. Tato metoda byla použita
        již v prvních arkádách (<em>Pong</em>, a ještě před ním <em>Computer Space</em>), a stala se
        z ní tak silná tradice, že ji používaly i některé hry stavěné bez uvedeného čipu, jen ze
        základní logiky: Sedm segmentů kreslí na obrazovku i některé sovětské konstrukce z doby, kdy
        tam podobný čip nebyl ještě k dispozici (například <em>Palestra 02</em>), nebo také známý
        čip AY-3-8500 (který je samozřejmě navržen na úrovni jednotlivých tranzistorů, takže
        segmenty vlastně nepotřebuje). Bitmapový font, který je v případě nedostupnosti hotového
        čipu efektivnějším řešením, najdeme především v Československu (všechny čtyři hry se skóre,
        které zde vznikly, používají právě bitmapu), a ve dvou případech také v Sovětském svazu. V
        úplném závěru této herní generace se pak objevily nejméně dva návody v časopisech (<em
            >Bumper</em>
        a rozšíření návodu v <em>Elektoru</em>), které skóre zobrazují pomocí novějšího
        specializovaného čipu, určeného pro vestavbu hodin do televizoru.
    </p>

    <p>
        Vytvořený videosignál byl vesměs jen černobílý (nejjednodušší možnost), a vždy více či méně
        zjednodušený. Jak vidíme na obrázku 5, správná směs synchronizačních pulsů je poměrně
        složitá (horní řádek), což levné herní přístroje neuměly, a dobové televizory vlastně ani
        nepotřebovaly: Jednoduchý oscilátor analogového televizoru se dokáže chytit v podstatě
        libovolného impulsu. V dobových hrách tak najdeme synchronizační pulsy roztodivných délek,
        většinou sloučené jen pouhým sečtením (spodní řádky nákresu), nebo vzácně přerušující
        snímkový puls alespoň funkcí Exclusive OR (což je stále jen napodobenina s řadou odchylek od
        standardu). Československý pokus v tomto směru se hře XD 8000 ostatně moc nepovedl (o tom
        jinde). Mnohdy také chybí zatemnění obrazu v okolí synchronizace (při černém pozadí herního
        motivu je sice zbytečné, problémy však mohou nastat při pohybu míče či pálky mimo hřiště).
    </p>

    <Figure
        image={img["05-sync.jpg"]}
        caption={{
            cs: "Obrázek 5: Synchronizační pulsy a jejich různé zjednodušování v dobových hrách",
        }} />

    <p>
        V klasickém analogovém televizním vysílání byl obraz prokládaný: Řádky sudých a lichých
        půlsnímků se skládají střídavě mezi sebe, čímž se zlepšuje rozlišení obrazu při (víceméně)
        zachovaném obnovovacím kmitočtu 50 či 60 Hz. Potřebný vertikální posun vyplývá z časování
        (půl)snímkového synchronizačního pulsu (pro půlsnímek znázorněný v nákresu puls končí v
        polovině obrazového řádku, pro druhý půlsnímek by končil zároveň s ním). Protože však
        jednoduchý motiv tenisového hřiště nijak vysoké rozlišení nepotřebuje, setkáme se u dobových
        her s (víceméně) korektním prokládaným obrazem jen velmi vzácně (prototyp z Tesly VÚST a pár
        projektů ze Sovětského svazu). Prokládaný obraz ostatně nepoužívaly ani domácí počítače z
        80. let. Zjednodušování nejstarších videoher (kromě digitálně pojatých) šlo ovšem ještě dál:
        Tím že používají pro řádkovou a snímkovou synchronizaci dva navzájem nezávislé oscilátory,
        časová poloha snímkových pulsů vůči řádkovým se nahodile mění, a televizor tak nedostává
        půlsnímky ani střídavě proložené, ani přesně opakované ve stejné poloze, ale nahodile
        poskakující někde mezi (nejnižší řádek nákresu). Tato divočina bývá někdy nazývána "Random
        interlace" a na klasické CRT televizi se projeví jemným chvěním obrazu (jak si s tím poradí
        modernější monitory, těžko předvídat).
    </p>

    <p>
        Samostatnou kapitolou jsou po technické stránce hry z několika časopisů, vyžadující
        připojení dovnitř televizoru. Tyto projekty ze symbiózy s vnitřními obvody televizoru těžily
        řadu výhod a zjednodušení: Nemusely vůbec řešit generování synchronizačních pulsů a jejich
        stabilitu (dodával je naopak televizor), dokázaly na obrazovku snadno dostat jak černobílý,
        tak i barevný obraz, a měly snadný přístup i k reprodukci zvuku - to vše bez potřeby
        vysokofrekvenčního modulátoru. Mohly být z televizoru dokonce i napájeny. Takovéto pojetí
        vypadalo možná snadně a logicky očima kvalifikovaného televizního technika či opraváře, pro
        běžného smrtelníka však byly podobné projekty obtížně dostupné. Už samotný akt otevření
        zadního krytu televizoru, s porušením záruční plomby a možným ohrožením jeho normálního
        fungování, asi odradil spoustu zájemců o takovou hru. Kompatibilita zapojení se širokou
        škálou přijímačů od různých výrobců rozhodně také nebyla otázkou pro začátečníky, a navíc
        zde byl i vážný problém bezpečnostní: Tehdejší televizory mívaly typicky vnitřní obvody
        přímo spojené s elektrickou sítí (ani už nemluvě o přítomnosti vysokého napětí, potřebného
        pro provoz CRT obrazovky). Vedle britského <em>TV Fotbalu</em> P. Busbyho (který dokonce do
        herního přístroje integruje i bezpečnostní oddělovací transformátor pro napájení televizoru,
        čímž jakoukoliv cenovou výhodu prakticky ruší), a také první sovětské hry
        <em>Tenis a hokej</em>, zcela závislých na propojení s televizorem, nacházím toto pojetí jen
        vzácně, často jen jako alternativní možnost připojení audio/video signálů do televizoru.
        Důvodem bývá i možnost získání barevného obrazu - přímý videovstup v tehdejší době totiž
        televizory nemívaly, a VF modulátor v barevném provedení by byl neúměrně složitý. Některé
        návody z časopisů vydávaných v USA také doporučují připojení dovnitř televizoru v podstatě z
        alibistických důvodů, když legální použití VF modulátoru místní předpisy v podstatě
        neumožňovaly. (Když už jsem do svého srovnání zahrnul arkádový <em>Pong</em>, stojí možná za
        zmínku, že i tam byl videosignál připojen do monitoru přímo, bez modulátoru. U arkády je to
        logická volba.)
    </p>

    <p>
        Naprostá většina dobových her má ovšem na výstupu klasický modulátor, umožňující hru
        připojit do anténního vstupu běžného televizoru - v 70. letech to byla v podstatě jediná
        snadná možnost připojení. Modulátory jsou většinou jednoduché, postavené různými způsoby na
        jediném tranzistoru a případně ještě diodě. Zatímco konzole <em>Magnavox Odyssey</em>
        obsahuje navíc výstupní filtr, aby vyhověla v té době velmi přísným předpisům v USA, většina
        ostatních her nic podobného neřeší. Přítomnost dalších harmonických kmitočtů na výstupu byla
        občas dokonce prohlášena za výhodu (možnost hru naladit v různých pásmech), a v jednom
        případě (Viktor Seryj) je dokonce v modulátoru tvořen několikanásobně nižší kmitočet s
        pomocí TTL hradel, a za výstupní signál pro televizor slouží právě jen harmonické. Z
        hlediska odrušení vůbec najdeme nejrůznější přístupy, od až úzkostlivě filtrovaného výstupu
        v klonech hry <em>Odyssey</em> a alibistických odkazů na použití pouze profesionálních
        komponent (řada článků z USA), přes nejrozšířenější styl jakýchsi hříchů (harmonických)
        ukrytých v dobře odstíněném kabelu, až po poněkud riskantní bezdrátové spojení s televizorem
        - ať už dvojicí malých antén (japonský komerční <em>TV Tennis Electrotennis</em>), nebo
        dokonce jen kusem drátu pohozeným poblíž anténního svodu. Tyto praktiky sice ušetřily
        trápení s přepojováním kabeláže u televizoru, mohly však vést k rušení televizního příjmu v
        okolí. Doporučoval to jako jednu z alternativ například <em>TV TAG</em>, nebo některé návody
        z Itálie - kde se však již v roce 1976 pánové Brazioli a Cattaneo dovolávali ohleduplnosti k
        sousedům půvabně květnatými slovy "Co by se stalo někomu, kdo by vložil pingpongový míček
        mezi oči Mariolině Cannuli: Lynchův zákon." Dosti nečistou praktikou byl také již zmíněný
        sovětský "výbuch" tvořený zarušením videosignálu. O vytvoření barevného obrazu se žádná z
        her na úrovni VF výstupu nepokusila, a zvuk do televizoru posílají pouze dvě hry ze
        Sovětského svazu, i tam však s potížemi: Zatímco <em>Palestra 02</em> nechává stabilitu
        nosného kmitočtu zvuku na uživateli (ruční seřízení), V. Tyščenko z Kyjeva ve svých "Hrách
        na TV obrazovce" dostává do televizoru poněkud nečistým způsobem jen cvakavý zvuk. K řešení
        zvukového výstupu se vyjadřuje i britský návod <em>Tele-tennis</em> od M. J. Hughese, podle kterého
        cena malého reproduktoru rozhodně nepřesáhla náklady na potřebné doplnění FM modulátoru (ani nemluvě
        o potížích se stabilitou kmitočtu atd.), takže vlastní reproduktor byl rozhodně snazší cestou.
    </p>

    <p>
        Z mého vzorku probádaných her je výrazná většina napájena z elektrické sítě, přesto zhruba
        třetina dává naopak přednost bateriím. Obě varianty mají pochopitelně své výhody i nevýhody
        - baterie jsou bezpečné, malé a pro výrobce jednoduché, napájení ze sítě zas eliminuje
        spotřební materiál a poskytuje spolehlivý zdroj synchronizačního kmitočtu. V naprosté
        většině je napájení stabilizované (různými způsoby, od prosté zenerovy diody, přes
        tranzistorová zapojení, až po integrované stabilizátory), neboť vliv napájení na stabilitu
        časovacích obvodů hry je zpravidla velký, najdou se však ojediněle i hry (na logice CMOS,
        jako například <em>Videomaster</em>), které si vystačí jen s baterií a filtračním
        kondenzátorem.
    </p>

    <p>
        Pojďme se ještě zastavit u několika dalších kuriozit - poměrně dlouhou řadu jsem sice již
        zmínil, ale stále to ještě není všechno, co stojí za povšimnutí. Poměrně bizarní funkci v
        sobě skrývá arkádový <em>Pong</em>, který se pomocí jakési antény snaží detekovat pokusy o
        oklamání stroje elektrostatickými výboji či vysokofrekvenčními signály, a hru v takovém
        případě vyresetuje. Jeden ze sovětských projektů M. Ovečkina je křížencem mezi hrou a
        servisní pomůckou pro opravy televizorů: Kromě hřiště pro několik různých her umí zobrazovat
        také referenční čáry, mřížku, šachovnici... Německý autor B. Lübcke pro změnu svoji
        konstrukci pro časopis <em>Elektor</em> až extrémně zjednodušil, když vynechal obvody pro
        odraz míče od horního okraje obrazovky, a použil pro jeho návrat jen přibližný časový odhad
        letu přes obrazovku. Několik dalších her v podobně úsporném duchu slučuje odrazy míče od
        horního i spodního okraje do jediného signálu (prostá změna směru v libovolném okraji
        obrazu), což není úplně spolehlivé - do této pasti dokonce spadl i legendární <em>Pong</em>,
        jehož míč se dokáže při nesprávném seřízení hry v okraji hřiště zaseknout. V oblasti zvuku
        najdeme vedle nejrůznějších oscilátorů třeba i zesilovače šumu z polovodičové diody
        (sovětský <em>Vzdušný boj</em>, ale též americká kniha Davida L. Heisermana), nebo trvalé
        stejnosměrné napětí připojené k reproduktoru - možná se i příjemně zahřál (má to tak návod
        pánů Kryšky a Zusky v <em>Amatérském radiu</em>, spíše omylem se však něčeho podobného
        dopouští i pokročilá belgická hra <em>Multiplay 80</em>).
    </p>

    <p>
        Docela zajímavou vychytávku v sobě skrývá britský <em>TV Fotbal</em> P. Busbyho. Všechny ostatní
        dobové hry (a že jich bylo!) totiž mají podstatnou slabinu v detekci kolizí: Rozeznávají sice
        souběh videosignálu například míče a pálky v témže okamžiku (což znamená na témže místě obrazovky),
        funguje to ale jen pokud hra opravdu míč takto překrytý pálkou na obrazovku vykreslí. Vzhledem
        k analogové povaze většiny her ovšem hrozí i možnost, že míč překročí únosnou rychlost a mezi
        obrazovými snímky kritické místo přeskočí (v jednom snímku je zobrazen ještě před pálkou, v dalším
        již za ní), takže detekce selže a míč proletí skrz pálku. Jedině pan Busby byl tak důsledný, aby
        i toto řešil - rozdělením detekce na vodorovnou a svislou složku zobrazení, jejichž kolize nemusí
        v rámci stejného snímku nastat současně.
    </p>

    <p>
        Zkusme si nyní položit otázku, zda v této generaci videoher existovalo něco jako
        "československá škola" - vlastnosti specifické pro zdejší domácí scénu. Zařadit sem můžeme
        především vliv středové čáry či sítě na směr pohybu míče, náhodný (nahoru/dolů) směr odrazu
        od pálky, nebo podání míče (a případně i další funkce, jako je skok pálky k síti)
        realizované jen na úrovni ovladače, pohybem pálky vlevo či vpravo, bez zvláštní vazby do
        logiky hry. Rozšířený byl také zvukový doprovod, často jen ve formě cvakání při odrazech
        míče. Pokud se zobrazovalo skóre, byl font vytvořen jako bitmapa, a číslice zhasínaly po
        vstupu míče na hřiště. Tyto vlastnosti nacházíme mimo importů (klonů <em>Odyssey</em> a
        pozdějších her na AY-3-8500) v různých kombinacích v každé tuzemské hře dané éry - v
        návodech z <em>Amatérského radia</em> B1 a B6/1977, hrách XD 8000 a XD 8001, i v prototypu z
        Tesly VÚST. V zahraničí byly přitom spíše vzácné. Všechny zdejší hry používají k časování
        zobrazených objektů analogový princip odvozený od konzole <em>Magnavox Odyssey</em>.
    </p>

    <p>
        Pro zvláště zvídavého čtenáře, který by si chtěl sám prohlédnout zapojení některých
        zmíněných her, přináším v závěru článku malý bonus: Podrobná schémata několika přístrojů,
        vzniklá metodou reverzního inženýrství. Hry založené na podobném principu jako <em
            >Magnavox Odyssey</em>
        zastupuje italský <em>Ping-O-Tronic</em>, s možná trochu přebujelými tranzistorovými obvody,
        zvukem, světelnou puškou, a odrazem míčku podle místa na pálce. Z přístrojů s referenční
        pilou si můžeme prohlédnout hru <em>Videoshoot</em> francouzské firmy Syrelec (ze sbírky
        Herního archivu; jejím vzorem byl bezpochyby britský <em>Videomaster Olympic</em>), s
        odrazem míčku podle rychlosti pohybu pálky a zvukovým doprovodem. Digitálně pojaté hry pak
        zastupuje přístroj <em>Multiplay 80</em>, podepsaný značkou Etco Belgium (opět sbírka
        Herního archivu), který je modifikací legendárního <em>Pongu</em>, rozšířenou o pohyb pálek
        všemi směry pomocí joysticků (zřejmě dle arkády <em>Playtime</em> od Midway) i řadu dalších herních
        variant, a naopak odlehčenou v oblasti zobrazení skóre (není na obrazovce, ale jen na řadě LED
        diod).
    </p>

    <Figure
        image={img["06-tri-pristroje.jpg"]}
        caption={{
            cs: "Obrázek 6: Hry Videoshoot (Syrelec), Ping-O-Tronic (Zanussi/Sèleco) a Multiplay 80 (Etco Belgium)",
        }} />

    <Figure
        image={img["07-ping-o-tronic-schema.jpg"]}
        caption={{
            cs: "Obrázek 7: Schéma hry Ping-O-Tronic (PP06), získané reverzním inženýrstvím",
        }} />

    <Figure
        image={img["08-ping-o-tronic-deska.png"]}
        caption={{ cs: "Obrázek 8: Deska hry Ping-O-Tronic (PP06)" }} />

    <Figure
        image={img["09-schema-videoshoot.png"]}
        caption={{
            cs: "Obrázek 9: Schéma hry Syrelec Videoshoot, získané reverzním inženýrstvím",
        }} />

    <Figure
        image={img["10-videoshoot-deska.png"]}
        caption={{ cs: "Obrázek 10: Deska hry Syrelec Videoshoot" }} />

    <Figure
        image={img["11-schema-multiplay.jpg"]}
        caption={{
            cs: "Obrázek 11: Největší nakonec: Schéma hry Etco Multiplay 80, získané reverzním inženýrstvím",
        }} />

    <Figure
        image={img["12-deska-multiplay.png"]}
        caption={{ cs: "Obrázek 12: Desky hry Etco Multiplay 80" }} />

    <h4>Zdroje:</h4>
    <ul>
        <li>
            <a
                href="https://www.gamingalexandria.com/wp/2022/09/magnavox-odyssey-development-files/"
                >Magnavox Odyssey – Development Files</a>
        </li>
        <li>
            David Winter: <a href="https://www.pong-story.com/odyssey.htm"
                >Magnavox Odyssey, First home video game console</a>
        </li>
        <li>
            Dr. H. Holden: <a href="https://www.pong-story.com/LAWN_TENNIS.pdf"
                >Atari Pong E circuit analysis &amp; Lawn Tennis</a>
        </li>
        <li>Jeffrey W. Anderson: TV Tag (Popular Electronics 11/1972 str. 61)</li>
        <li>David Winter: <a href="https://www.pong-story.com/vsmk2.htm">VideoSport MK2</a></li>
        <li>David Winter: <a href="https://www.pong-story.com/zanussi.htm">Zanussi systems</a></li>
        <li>
            xAD/nIGHTFALL: <a
                href="https://www.nightfallcrew.com/22/03/2014/zanussiseleco-ping-o-tronic-1nd-edition-1975"
                >Zanussi/Seleco Ping-o-Tronic</a>
        </li>
        <li>M. J. Hughes: Tele-Tennis (Practical Wireless 7-11/1974)</li>
        <li>
            Arnaldo Berardi, Massimo Cattadori: Il ping pong sulla tivù (Radio Elettronica 10/1975
            str. 36)
        </li>
        <li>
            P. Busby, B Sc: TV Football &amp; other games on the television screen (Television
            7/1974-1/1975)
        </li>
        <li>
            Shigeo Niitsu (新津茂夫): Elektronický Hokej (電子ホッケー) (Tranzistorová Technologie
            (トランジスタ技術) 8/1975 str. 195)
        </li>
        <li>
            Mitchell Waite, Larry Brown: Pongtronics (Popular Electronics 4/1976 str. 35, 5/1976
            str. 61)
        </li>
        <li>Ray Pichulo: Build this great TV game ["Bumper"] (Radio-Electronics 6/1976 str. 35)</li>
        <li>Joseph A. Weisbecker: Space War Game (Popular Electronics 4/1976 str. 40)</li>
        <li>М. Бибиков, Ю. Колпаков: Телеигра Морской бой (Радио 9/1978 str. 17)</li>
        <li>О телеигре Морской бой (Радио 6/1979 str. 29)</li>
        <li>В. Горовиков: Телеигра ПВО - Воздушный бой (Радио 10/1979 str. 44)</li>
        <li>
            Videomaster Ltd.: <a href="https://archive.org/details/videomaster-kit-manual"
                >Videomaster VMIII kit - Assembly manual</a> (září 1975)
        </li>
        <li>
            David Edwards: Build your own Video Ball Game (Electronics Australia 5/1976 str. 38,
            doplňky 11/1976 str. 61)
        </li>
        <li>Dash et al.: Electronic Games (patent US4034983A)</li>
        <li>
            ЛООРПО им. В. И. Ленина: <a
                href="https://rw6ase.narod.ru/index1/wideoteh/w_pris/palestra02.djvu"
                >Руководство по эксплуатации приставки телевизионной ПАЛЕСТРА 02</a> (1978)
        </li>
        <li>Л. Шепотковский, М. Чарный: Телеигра Теннис и Хоккей (Радио 1/1978 str. 22)</li>
        <li>
            В. Баранов, В. Холопцев: Телевизор отображает информацию (Радио 10/1978 str. 46, 11/1978
            str. 44, 1/1979 str. 37)
        </li>
        <li>М. Овечкин: Универсальный телеигровой блок (Радио 3/1979 str. 45, 4/1979 str. 45)</li>
        <li>
            М. А. Овечкин: Любительские телевизионные игры (edice Массовая радиобиблиотека,
            vydavatelství Радио и связь, 2. vydání, 1989)
        </li>
        <li>Б. Игошев: Электронный Хоккей (Моделист-конструктор 1/1979 str. 38)</li>
        <li>Б. Игошев, И. Кочев: Электронный тир с подвижной мишенью (Радио 2/1981 str. 53)</li>
        <li>Виктор Серый: Приставка для телеигр (Радио 5/1982 str. 51)</li>
        <li>
            Vladislav Čacký: Televizní hry s tranzistory (Amatérské Radio A10/1977 str. 369,
            A11/1977 str. 423)
        </li>
        <li>
            Vladislav Čacký: Elektronické hry využívající televizor (Ročenka sdělovací techniky
            1978, str. 210)
        </li>
        <li>
            Т. Върбанова: Телевизионни игри (Радио, телевизия, електроника, 6/1978 str. 8, 7/1978
            str. 5)
        </li>
        <li>
            В. Тищенко: Игры на экране ТВ (Моделист-конструктор 1/1980 str. 36, 2/1980 str. 27,
            4/1980 str. 26)
        </li>
        <li>B. Lübcke: TV tennisspel (Elektuur 10/1974 str. 1050)</li>
        <li>TV Tennis (Elektor 11/1975 str. 1111 = Elektuur 6/1975 str. 633)</li>
        <li>
            TV Tennis extensions (Elektor 3/1976 str. 318, 4/1976 str. 453, 5/1976 str. 544 =
            Elektuur 2/1976 str. 242, 3/1976 str. 344)
        </li>
        <li>Score on screen for TV games (Elektor 10/1976 str. 1008 = Elektuur 6/1976 str. 654)</li>
        <li>
            Kurt Andersen, Henrik Kihl: Vinterens store hobby: TV spil (Populær Elektronik 2/1975
            str. 62, 3/1975 str. 61)
        </li>
        <li>
            G. Brazioli, A. Cattaneo: Ping Pong Elettronico a circuiti integrati (Sperimentare
            1/1976 str. 12, 2/1976 str. 116)
        </li>
        <li>Tenis TV (Tehnium 10/1978 str. 8)</li>
        <li>
            L. Kryška, J. Zuska: Hřiště na televizní obrazovce (Amatérské Radio B1/1977 str. 6,
            B6/1977 str. 222)
        </li>
        <li>
            Sławomir Bilicz: Tenis - gra telewizyjna (Radioamator i krótkofalowiec 11/1978 str. 263)
        </li>
        <li>
            Jiří Bernášek: <a
                href={localizeHref("/articles/91-prototyp-televiznich-her-z-tesly-vust")}
                >Prototyp televizních her z Tesly VÚST</a>
        </li>
        <li>
            Jiří Bernášek: <a href={localizeHref("/articles/67-pong-xd8001-pod-drobnohledem")}
                >Televizní hra Tesla XD-8001 pod drobnohledem</a>
        </li>
        <li>
            Cole Johnson: <a href="https://nerdstuffbycole.blogspot.com/">Cole's Nerd-stuff Blog</a> [série
            článků o AY-3-8500]
        </li>
        <li>
            David L. Heiserman: <a href="https://archive.org/details/howtodesignbuild0000heis_n7e2"
                >How to Design and Build Your Own Custom TV Games</a> (TAB Books inc., 1978)
        </li>
        <li>Fairchild Semiconductor: DM7400 Quad 2-input NAND gates (datasheet, 1986-2001)</li>
        <li>
            Martin Hinner: <a href="https://martin.hinner.info/vga/pal.html"
                >PAL video timing specification</a>
        </li>
        <li>
            Tibor Lengyel: Úspora polovodičov na XD 8000 A (zlepšovací návrh č. 355/79, Tesla
            Piešťany)
        </li>
        <li>
            David Winter: <a href="https://www.pong-story.com/gi.htm"
                >PONG in a chip (General Instruments &amp; others)</a> [zhasínání skóre na MM57100]
        </li>
        <li>
            Video Game News Radio: <a href="https://www.youtube.com/watch?v=r3_v31VoM1o"
                >Will it work? - Color TV Sports 813 - Console #153</a> [zhasínání skóre na MPS7600]
        </li>
        <li>
            Namuwiki: <a
                href="https://en.namu.wiki/w/%ED%85%8C%EB%A0%88%EB%B9%84%20%ED%85%8C%EB%8B%88%EC%8A%A4"
                >TV tennis</a>
        </li>
        <li>
            Nutting Associates, Inc.: <a
                href="https://archive.org/details/ArcadeGameManualComputerspace/mode/2up"
                >Computer Space instructions</a>
        </li>
    </ul>

    <h4>Zdroje obrázků:</h4>
    <p>Obrázek 1 (úvodní koláž):</p>
    <ul>
        <li>
            anonymní autor: <a href="https://obrazky.superia.cz/ostatni/tenisova_raketa.php"
                >Ilustrační klipart Tenisová raketa</a>
        </li>
        <li>
            Vladislav Čacký: Televizní hry s tranzistory (Amatérské Radio A11/1977, obrázek na
            titulní stránce)
        </li>
        <li>
            David Winter: <a href="https://www.pong-story.com/hometvg.htm"
                >Videomaster Home T.V. Game</a>
        </li>
        <li>Shigeo Niitsu: Electronic Hockey (Transistor Technology 8/1975 str. 207)</li>
        <li>
            Centre for computing history: <a
                href="https://www.computinghistory.org.uk/det/16909/magnavox-odyssey/"
                >Magnavox Odyssey</a>
        </li>
        <li>
            xAD/nIGHTFALL: <a
                href="https://www.nightfallcrew.com/22/03/2014/zanussiseleco-ping-o-tronic-1nd-edition-1975"
                >Zanussi/Seleco Ping-o-Tronic</a>
        </li>
        <li>
            Dr. H. Holden: <a href="https://www.pong-story.com/LAWN_TENNIS.pdf"
                >Atari Pong E circuit analysis &amp; Lawn Tennis</a>
        </li>
        <li>
            Mitchell Waite, Larry Brown: Pongtronics (Popular Electronics 4/1976 str. 35, 5/1976
            str. 61)
        </li>
        <li>
            Arnaldo Berardi, Massimo Cattadori: Il ping pong sulla tivù (Radio Elettronica 10/1975
            str. 37)
        </li>
        <li>C.E.A. Tel-O-Kit (inzerce, Radio Plans 11/1975, str. 122)</li>
        <li>C.E.A. Tel-O-Kit (inzerce, Radio Plans 6/1976, str. 3)</li>
        <li>C.E.A. Tel-O-Kit (inzerce, Radio Plans 12/1976, str. 121)</li>
        <li>blíže neurčený snímek z aukce hry Tesla XD 8000A (aukro.cz, již není dostupné)</li>
        <li>blíže neurčený snímek hry Tesla XD 8001 (web, již není dostupné)</li>
        <li>Joseph A. Weisbecker: Space War Game (Popular Electronics 4/1976 str. 40)</li>
        <li>
            G. Brazioli, A. Cattaneo: Ping Pong Elettronico a circuiti integrati (Sperimentare
            2/1976 str. 116)
        </li>
        <li>
            Videomaster Ltd.: <a href="https://archive.org/details/videomaster-kit-manual"
                >Videomaster VMIII kit - Assembly manual</a> (str. 21)
        </li>
    </ul>
    <p>Obrázek 2:</p>
    <ul>
        <li>
            <a href="https://americanhistory.si.edu/collections/object/nmah_1301997"
                >Smithsonian National Museum of American History</a>
        </li>
        <li>P. Busby B Sc: TV Football &amp; other games (Television Magazine 8/1974 str. 470)</li>
        <li>
            Z. Hradiský: Týmová práce v zájmovém kroužku - Ovládače televizní hry (Amatérské radio
            10/1978 str. 366)
        </li>
        <li>V. Gorovikov: Televizní hra PVO - Vzdušný boj (Radio 10/1979 str. 45)</li>
        <li>Ing. Karel Mráček: Televizní hry (Amatérské radio, ročenka 1981 str. 40)</li>
        <li>Shigeo Niitsu: Electronic Hockey (Transistor Technology 8/1975 str. 198)</li>
        <li>Ing. Dalibor Němec: Hrajeme si s televizorem (VTM 16/1977 str. 488)</li>
        <li>ostatní foto autor</li>
    </ul>
    <p>Obrázek 6:</p>
    <ul>
        <li>
            xAD/nIGHTFALL: <a
                href="https://www.nightfallcrew.com/22/03/2014/zanussiseleco-ping-o-tronic-1nd-edition-1975"
                >Zanussi/Seleco Ping-o-Tronic</a>
        </li>
        <li>ostatní foto autor</li>
    </ul>
    <p>Neoznačené nákresy: autor článku</p>
</section>
