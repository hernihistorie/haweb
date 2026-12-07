import type { NasFile } from "../nasFiles";

const PREFIX = "../../data/nas-files/";

/** All of src/data/nas-files, on the server only, so that pages get only the files they import */
const modules = import.meta.glob<NasFile>("../../data/nas-files/**/*.json", {
    eager: true,
    import: "default",
});

const files = new Map<string, NasFile>();
for (const [path, file] of Object.entries(modules)) {
    const name = path.slice(PREFIX.length, -".json".length);
    // The name gives the address; the path makes it unique
    if (file.name !== name) {
        throw new Error(`src/data/nas-files/${name}.json: its name must be "${name}"`);
    }
    files.set(name, file);
}

/** The file with this name (see src/lib/nasFiles.ts), undefined if there isn't one */
export const nasFile = (name: string): NasFile | undefined => files.get(name);
