import type { PageServerLoad } from "./$types";
import { MAGDB_BASE_URL, type MagazineDetail } from "$src/lib/magdb";

const selectedMagazineSlugs = ["excalibur", "kybermys", "psm2", "gamestar"];

export const load: PageServerLoad = async ({ fetch }) => {
    const selectedMagazines = await Promise.all(
        selectedMagazineSlugs.map((slug) =>
            fetch(`${MAGDB_BASE_URL}/catalog/magazine-detail/${slug}.json`).then(
                async (response) => ((await response.json()) as MagazineDetail).magazine,
            ),
        ),
    );
    return { selectedMagazines };
};
