/**
 * Reads the data files in the root of the bulanci-map-sorter submodule.
 *
 * The build does not need the submodule. If it is not checked out, there are no Bulánci maps,
 * authors or websites, and the site builds without them. The deploy needs the submodule:
 * update_submodules.sh fails if it cannot fetch it, and the Dockerfile copies maps_images/ from it.
 *
 * Use import.meta.glob for the other files in the submodule too, not a static import. A glob
 * that matches no files is empty, but a static import of a missing file fails the build.
 */

const PREFIX = "../bulanci-map-sorter/";

const files = import.meta.glob<string>(
    [
        "../bulanci-map-sorter/maps_files.json",
        "../bulanci-map-sorter/authors_metadata.yaml",
        "../bulanci-map-sorter/web_metadata.yaml",
    ],
    { eager: true, query: "?raw", import: "default" },
);

/** False if the submodule is not checked out */
export const hasMapSorter = Object.keys(files).length > 0;

if (!hasMapSorter) {
    console.warn(
        "warning: src/data/bulanci-map-sorter is not checked out. " +
            "The site builds without the Bulánci maps, authors and websites. " +
            "Run ./update_submodules.sh to fetch them.",
    );
}

/**
 * The contents of a file in the root of the submodule. If the file is missing, an empty
 * JSON or YAML mapping.
 */
export const mapSorterFile = (name: string): string => files[PREFIX + name] ?? "{}";
