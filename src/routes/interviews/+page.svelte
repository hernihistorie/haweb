<script lang="ts">
    import InterviewBox from "$src/lib/components/interviews/InterviewBox.svelte";
    import ProjectPage from "$src/lib/components/project/ProjectPage.svelte";
    import Loc from "#lib/components/Loc.svelte";
    import { projectInterviews } from "./project";
    import { publicInterviews, unpublishedInterviews } from "./interviews";
</script>

<ProjectPage project={projectInterviews}>
    <p>
        <Loc
            cs="Sbírka rozhovorů je primárně složená z interview užívající metodu orální historie s představitelstvem české a slovenské herní kultury. Tyto rozhovory se zaměřují především na široké životopisné vyprávění, během kterého je snaha dát narátorstvu co nejvíce prostoru pro jejich autentický projev. To znamená, že je jejich projev jen minimálně přerušován a veden samotným tazatelem. Tato svědectví rozšiřují poznání o tuzemské videoherní scéně způsobem, který nemohou jiné historické prameny nabídnout. Tato sbírka také obsahuje rozhovory se zahraničními osobnostmi videoherní kultury, více strukturované rozhovory a záznamy přednášek, konferencí, debat a dalších akcí."
            en="This collection is mainly composed of oral history interviews with representatives of Czech and Slovak gaming culture. These interviews focus primarily on broad biographical narration, during which the aim is to give as much space as possible to the narrators authentic expression. This means the speech of narrator is not much interrupted or guided by the interviewer. These testimonies expand knowledge about the domestic video game scene in a way that other historical sources cannot offer. Collection also includes interviews with foreign figures from the video game culture, more structured interviews, or recordings of lectures, conferences, debates, and other events. <b>Most interviews are transcribed only into Czech.</b>" />
    </p>
    <hr />
    <h3>
        <Loc cs="Veřejné rozhovory" en="Public interviews" />
    </h3>
    {#each publicInterviews as data (data.slug)}
        <InterviewBox {data} />
    {/each}
    <hr />
    <h3>
        <Loc cs="Nepřepsané a neveřejné rozhovory" en="Untranscribed and unpublished interviews" />
    </h3>
    {#each unpublishedInterviews as data (data.slug)}
        <InterviewBox {data} />
    {/each}
</ProjectPage>
