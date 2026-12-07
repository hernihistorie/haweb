/**
 * Files that the website offers for download but that are too large for the repository, such as
 * the original versions of Bulánci. They are on the NAS. `npm run nas` uploads them and describes
 * each one in src/data/nas-files/<name>.json, for a name such as
 * `bulanci/versions/bulanci_v1.82.exe`. The website serves them at `/download/<name>`. A page
 * imports the .json files it links to (the upload prints how).
 *
 * On the NAS, the files are stored by content: `blobs/blake3/<first 2 characters>/<BLAKE3>` in
 * the home directory of the user `haweb`. A stored file never changes. Uploading another file
 * under an existing name stores the new file and points the name to it; the old file stays.
 * The NAS is currently on coruscant, and the website reads it through serveCoruscantFile().
 */
export type NasFile = {
    /** The path of its .json file in src/data/nas-files, without `.json` */
    name: string;
    size: number;
    /** BLAKE3 of the content, in hex; gives the path on the NAS */
    blake3: string;
    /** SHA-256 of the content, in hex; checked on the NAS, which has sha256sum */
    sha256: string;
    /** Media type, sent as Content-Type */
    type: string;
};

/** Address of the file on the website */
export const nasFileHref = (file: Pick<NasFile, "name">): string =>
    "/download/" + file.name.split("/").map(encodeURIComponent).join("/");

/** Path of the file in haweb's home on the NAS, for serveCoruscantFile() */
export const nasBlobPath = (file: Pick<NasFile, "blake3">): string =>
    `blobs/blake3/${file.blake3.slice(0, 2)}/${file.blake3}`;
