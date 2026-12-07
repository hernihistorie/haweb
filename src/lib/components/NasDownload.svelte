<script lang="ts">
    import type { LocalizedString } from "$src/types";
    import { nasFileHref, type NasFile } from "../nasFiles";
    import DownloadLink from "./DownloadLink.svelte";

    /**
     * A download link to a file on the NAS, with its size. `file` is the file's .json from
     * src/data/nas-files (see src/lib/nasFiles.ts).
     */
    const { file, title }: { file: NasFile; title: LocalizedString } = $props();
</script>

<DownloadLink {title} url={nasFileHref(file)} filesize={file.size} />
