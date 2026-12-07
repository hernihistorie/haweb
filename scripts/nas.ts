#!/usr/bin/env node
/**
 * Uploads files that are too large for the repository to the NAS, and describes each one in
 * src/data/nas-files/<name>.json. The website serves them at /download/<name> (see
 * src/lib/nasFiles.ts). After an upload, it prints how to link to the files from a page.
 *
 * Usage:
 *   npm run nas -- upload --to <dir> <file>...   upload the files as <dir>/<file name>
 *   npm run nas -- upload --as <name> <file>     upload one file as <name>
 *   npm run nas -- check [<name>...]             check the files on the NAS (default: all)
 *
 * Options:
 *   --type <media type>   Content-Type of the uploaded files (default: from the extension)
 *   --replace             let an existing name point to a different file
 *                         (the old file stays on the NAS)
 *   --dry-run             show what would be uploaded, change nothing
 *   --host <host>         SSH host (default: nas.herniarchiv.cz)
 *   --port <port>         SSH port (default: 7722)
 *   --local <dir>         use a local directory laid out like haweb's home instead of the NAS,
 *                         e.g. the CORUSCANT_DIR of a development server
 *
 * Files on the NAS are stored by content, at blobs/blake3/<first 2 characters>/<BLAKE3> in
 * haweb's home, and never change. An upload sends the files with rsync over SSH as you to
 * ~/haweb-files-upload/ on the NAS. Then `sudo` (which may ask for your password) copies the
 * files that aren't there yet to their place, owned by haweb and read-only, and checks the
 * SHA-256 of all the uploaded files. Only then are the .json files written. Needs rsync and
 * sha256sum on both ends.
 */

import { spawnSync } from "child_process";
import { createHash } from "crypto";
import { createReadStream, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "fs";
import { chmod, copyFile, mkdir, readdir, readFile, rename, stat, writeFile } from "fs/promises";
import { basename, dirname, join, relative, resolve } from "path";
import { fileURLToPath } from "url";
import { parseArgs } from "util";
import { blake3 } from "@noble/hashes/blake3.js";

const DEFAULT_DATA_DIR = fileURLToPath(new URL("../src/data/nas-files", import.meta.url));
/** How pages import from DEFAULT_DATA_DIR */
const DATA_IMPORT_PREFIX = "$src/data/nas-files/";
const DEFAULT_HOST = "nas.herniarchiv.cz";
const DEFAULT_PORT = "7722";
/** haweb's home on the NAS (currently on coruscant); hhbox mounts it at /mnt/coruscant-haweb */
const DEFAULT_REMOTE_DIR = "/mnt/coruscant/homes/haweb";
const DEFAULT_OWNER = "haweb:haweb";
/** Relative to the home directory of the person uploading, on the NAS */
const STAGING = "haweb-files-upload";

/** The same as NasFile in src/lib/nasFiles.ts, which this can't import */
type NasFile = { name: string; size: number; blake3: string; sha256: string; type: string };
/** A file to upload */
type Item = NasFile & { path: string };

type Options = {
    dataDir: string;
    host: string;
    port: string;
    local?: string;
    remoteDir: string;
    owner: string;
    dryRun: boolean;
};

class UsageError extends Error {}

const MEDIA_TYPES: Record<string, string> = {
    exe: "application/vnd.microsoft.portable-executable",
    zip: "application/zip",
    "7z": "application/x-7z-compressed",
    rar: "application/vnd.rar",
    iso: "application/x-iso9660-image",
    pdf: "application/pdf",
    txt: "text/plain; charset=utf-8",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    webp: "image/webp",
    mp3: "audio/mpeg",
    m4a: "audio/mp4",
    ogg: "audio/ogg",
    mp4: "video/mp4",
    webm: "video/webm",
};

function mediaType(name: string): string {
    const extension = name.match(/\.([^./]+)$/)?.[1].toLowerCase();
    return (extension && MEDIA_TYPES[extension]) || "application/octet-stream";
}

/**
 * Names are paths such as `bulanci/versions/bulanci_v1.82.exe`. The last part is the name the
 * browser saves the file as.
 */
function checkName(name: string): void {
    const parts = name.split("/");
    if (parts.some((part) => part === "" || part.startsWith(".")) || /[\\\0-\x1f\x7f]/.test(name)) {
        throw new UsageError(
            `bad name ${JSON.stringify(name)}: use parts separated by /, none of them ` +
                `empty or starting with a dot, and no backslashes or control characters`,
        );
    }
}

const blobPath = (file: Pick<NasFile, "blake3">): string =>
    `blake3/${file.blake3.slice(0, 2)}/${file.blake3}`;

async function hashFile(path: string): Promise<Pick<NasFile, "size" | "blake3" | "sha256">> {
    const b3 = blake3.create();
    const sha256 = createHash("sha256");
    let size = 0;
    for await (const chunk of createReadStream(path) as AsyncIterable<Buffer>) {
        b3.update(chunk);
        sha256.update(chunk);
        size += chunk.length;
    }
    return { size, blake3: Buffer.from(b3.digest()).toString("hex"), sha256: sha256.digest("hex") };
}

// ---- The .json files: one for each name, at <data dir>/<name>.json

const infoPath = (dataDir: string, name: string): string => join(dataDir, `${name}.json`);

async function readInfo(dataDir: string, name: string): Promise<NasFile | undefined> {
    const text = await readFile(infoPath(dataDir, name), "utf8").catch((error) => {
        if (error.code === "ENOENT") return undefined;
        throw error;
    });
    return text === undefined ? undefined : JSON.parse(text);
}

async function readAllInfo(dataDir: string): Promise<NasFile[]> {
    const paths = await readdir(dataDir, { recursive: true }).catch(() => []);
    const files = await Promise.all(
        paths
            .filter((path) => path.endsWith(".json"))
            .sort()
            .map(async (path) => JSON.parse(await readFile(join(dataDir, path), "utf8"))),
    );
    return files;
}

/** With the keys in a fixed order */
async function writeInfo(dataDir: string, { name, size, blake3, sha256, type }: NasFile) {
    const path = infoPath(dataDir, name);
    await mkdir(dirname(path), { recursive: true });
    const temporary = `${path}.${process.pid}.tmp`;
    const info: NasFile = { name, size, blake3, sha256, type };
    await writeFile(temporary, JSON.stringify(info, null, 4) + "\n");
    await rename(temporary, path);
}

// ---- What to paste into a page

/** A JavaScript name for the file, e.g. `bulanciV182Exe` for `bulanci_v1.82.exe` */
function variableName(name: string): string {
    const words = basename(name)
        .normalize("NFKD")
        .replace(/\p{M}/gu, "")
        .split(/[^A-Za-z0-9]+/)
        .filter(Boolean);
    const camel = words
        .map((word, i) => (i ? word[0].toUpperCase() + word.slice(1) : word.toLowerCase()))
        .join("");
    return /^[A-Za-z]/.test(camel) ? camel : `file${camel}`;
}

const href = (name: string): string =>
    "/download/" + name.split("/").map(encodeURIComponent).join("/");

function usage(options: Options, files: NasFile[]): string {
    const used = new Set<string>();
    const lines = files.map((file) => {
        let variable = variableName(file.name);
        for (let i = 2; used.has(variable); i++) variable = `${variableName(file.name)}${i}`;
        used.add(variable);
        const from =
            options.dataDir === DEFAULT_DATA_DIR
                ? `${DATA_IMPORT_PREFIX}${file.name}.json`
                : infoPath(options.dataDir, file.name);
        return {
            path: relative(process.cwd(), infoPath(options.dataDir, file.name)),
            href: href(file.name),
            importLine: `import ${variable} from ${JSON.stringify(from)};`,
            component: `<NasDownload file={${variable}} title={{ cs: "…", en: "…" }} />`,
        };
    });
    return [
        "Commit these files; the website serves each one at the address after it:",
        ...lines.map((line) => `    ${line.path}  ${line.href}`),
        "",
        "To link to them from a page:",
        "",
        `    import NasDownload from "#lib/components/NasDownload.svelte";`,
        ...lines.map((line) => `    ${line.importLine}`),
        "",
        ...lines.map((line) => `    ${line.component}`),
    ].join("\n");
}

const short = (hash: string): string => hash.slice(0, 12);

function formatSize(bytes: number): string {
    const units = ["B", "KiB", "MiB", "GiB"];
    let i = 0;
    while (bytes >= 1024 && i < units.length - 1) {
        bytes /= 1024;
        i++;
    }
    return `${i ? bytes.toFixed(1) : bytes} ${units[i]}`;
}

async function upload(
    options: Options,
    files: string[],
    { to, as, type, replace }: { to?: string; as?: string; type?: string; replace: boolean },
): Promise<void> {
    if ((to === undefined) === (as === undefined)) throw new UsageError("give --to or --as");
    if (files.length === 0) throw new UsageError("give the files to upload");
    if (as !== undefined && files.length !== 1) throw new UsageError("--as takes one file");

    const items: Item[] = [];
    for (const path of files) {
        const info = await stat(path).catch(() => null);
        if (!info?.isFile()) throw new UsageError(`not a file: ${path}`);
        const name = as ?? `${to!.replace(/\/+$/, "")}/${basename(path)}`;
        checkName(name);
        if (items.some((item) => item.name === name)) {
            throw new UsageError(`two files would be uploaded as ${name}`);
        }
        items.push({
            name,
            path: resolve(path),
            ...(await hashFile(path)),
            type: type ?? mediaType(name),
        });
    }

    const existing = await Promise.all(items.map((item) => readInfo(options.dataDir, item.name)));
    const conflicts = items.filter((item, i) => existing[i] && existing[i].blake3 !== item.blake3);
    if (conflicts.length && !replace) {
        throw new UsageError(
            "these names exist already, with different files " +
                "(use --replace to point them to the new files):\n" +
                conflicts.map((item) => `  ${item.name}`).join("\n"),
        );
    }

    for (const [i, item] of items.entries()) {
        const old = existing[i];
        const state = !old
            ? "new"
            : old.blake3 === item.blake3
              ? "unchanged"
              : `replaces ${short(old.blake3)}`;
        console.log(`${item.name}  ${formatSize(item.size)}  ${short(item.blake3)}  (${state})`);
    }
    if (options.dryRun) {
        console.log("dry run: nothing uploaded, no .json files written");
        return;
    }

    if (options.local) await putLocal(options.local, items);
    else putRemote(options, items);

    for (const { path: _path, ...file } of items) await writeInfo(options.dataDir, file);
    console.log(`${items.length} file(s) on ${options.local ?? options.host}: OK\n`);
    console.log(usage(options, items));
}

async function check(options: Options, names: string[]): Promise<boolean> {
    const all = await readAllInfo(options.dataDir);
    const missing = names.filter((name) => !all.some((file) => file.name === name));
    if (missing.length) throw new UsageError(`no such file: ${missing.join(", ")}`);
    const selected = names.length ? all.filter((file) => names.includes(file.name)) : all;
    if (selected.length === 0) {
        console.log(`no files in ${options.dataDir}`);
        return true;
    }
    if (options.dryRun) {
        console.log(`would check ${selected.length} file(s) on ${options.local ?? options.host}`);
        return true;
    }

    const ok = options.local
        ? await checkLocal(options.local, selected)
        : checkRemote(options, selected);
    if (ok) console.log(`${selected.length} file(s) on ${options.local ?? options.host}: OK`);
    return ok;
}

// ---- A local directory laid out like haweb's home

async function putLocal(dir: string, items: Item[]): Promise<void> {
    for (const item of items) {
        const target = join(dir, "blobs", blobPath(item));
        if (await stat(target).catch(() => null)) continue;
        await mkdir(dirname(target), { recursive: true });
        const temporary = `${target}.${process.pid}.tmp`;
        await copyFile(item.path, temporary);
        await chmod(temporary, 0o444);
        await rename(temporary, target);
    }
    if (!(await checkLocal(dir, items)))
        throw new Error(`the files in ${dir} are wrong, see above`);
}

async function checkLocal(dir: string, files: NasFile[]): Promise<boolean> {
    let ok = true;
    for (const file of files) {
        const path = join(dir, "blobs", blobPath(file));
        const actual = await hashFile(path).catch(() => null);
        if (!actual) console.error(`${file.name}: missing (${path})`);
        else if (actual.blake3 !== file.blake3 || actual.sha256 !== file.sha256) {
            console.error(`${file.name}: different content (${path})`);
        } else continue;
        ok = false;
    }
    return ok;
}

// ---- The NAS over SSH

const quote = (s: string): string => `'${s.replace(/'/g, `'\\''`)}'`;

function run(command: string[]): void {
    console.log(
        "+",
        command.map((arg) => (/^[\w@%+=:,./-]+$/.test(arg) ? arg : quote(arg))).join(" "),
    );
    const result = spawnSync(command[0], command.slice(1), { stdio: "inherit" });
    if (result.error) throw result.error;
    if (result.status === 255 && basename(command[0]) === "ssh") {
        throw new Error("ssh failed (exit code 255): can't connect? See --host and --port");
    }
    if (result.status !== 0) throw new Error(`${command[0]} failed (exit code ${result.status})`);
}

/**
 * Runs `steps` with one SSH connection for all of them, so a key passphrase is asked for once.
 * The ssh program can be replaced with NAS_SSH (for the tests).
 */
function withSsh(options: Options, steps: (ssh: string[], scratch: string) => void): void {
    // In /tmp, not TMPDIR, which can be long: the control socket's path must be short
    const scratch = mkdtempSync("/tmp/nas-upload-");
    const ssh = [
        process.env.NAS_SSH || "ssh",
        "-o",
        "ControlMaster=auto",
        "-o",
        `ControlPath=${scratch}/ssh-%C`,
        "-o",
        "ControlPersist=120",
        // Fail rather than wait when the NAS doesn't answer (e.g. on the wrong port)
        "-o",
        "ConnectTimeout=20",
        "-p",
        options.port,
    ];
    try {
        steps(ssh, scratch);
    } finally {
        spawnSync(ssh[0], [...ssh.slice(1), "-O", "exit", options.host], { stdio: "ignore" });
        rmSync(scratch, { recursive: true, force: true });
    }
}

/** `${sha256}  ${path in blobs/}` lines for `sha256sum --check` */
const checksums = (files: NasFile[]): string =>
    files.map((file) => `${file.sha256}  ${blobPath(file)}\n`).join("");

function putRemote(options: Options, items: Item[]): void {
    const blobs = `${options.remoteDir}/blobs`;
    withSsh(options, (ssh, scratch) => {
        // The files under their paths on the NAS, as symlinks that rsync -L follows
        const tree = join(scratch, "blobs");
        for (const item of items) {
            const link = join(tree, blobPath(item));
            mkdirSync(dirname(link), { recursive: true });
            symlinkSync(item.path, link);
        }
        const sums = join(scratch, "SHA256SUMS");
        writeFileSync(sums, checksums(items));

        const rsync = [
            "rsync",
            "-e",
            ssh.map(quote).join(" "),
            "-rtL",
            "--partial",
            "--info=progress2",
        ];
        run([...ssh, options.host, `mkdir -p ${STAGING}`]);
        run([...rsync, `${tree}/`, `${options.host}:${STAGING}/blobs/`]);
        run([...rsync, sums, `${options.host}:${STAGING}/SHA256SUMS`]);

        // --ignore-existing: a stored file never changes. The check covers the ones that were
        // there already too.
        const install = [
            "exec <SHA256SUMS",
            `mkdir -p ${quote(blobs)}`,
            `rsync -rtp --ignore-existing --chown=${quote(options.owner)} --chmod=D755,F444 blobs/ ${quote(blobs)}/`,
            `cd ${quote(blobs)}`,
            "sha256sum --quiet --check -",
        ].join(" && ");
        run([
            ...ssh,
            "-t",
            options.host,
            `cd ${STAGING} && sudo sh -c ${quote(install)} && rm -rf blobs SHA256SUMS`,
        ]);
    });
}

function checkRemote(options: Options, files: NasFile[]): boolean {
    const blobs = `${options.remoteDir}/blobs`;
    let ok = true;
    withSsh(options, (ssh, scratch) => {
        const sums = join(scratch, "SHA256SUMS");
        writeFileSync(sums, checksums(files));
        run([...ssh, options.host, `mkdir -p ${STAGING}`]);
        run([
            "rsync",
            "-e",
            ssh.map(quote).join(" "),
            "-t",
            sums,
            `${options.host}:${STAGING}/CHECKSUMS`,
        ]);
        const verify = [
            "exec <CHECKSUMS",
            `cd ${quote(blobs)}`,
            "sha256sum --quiet --check -",
        ].join(" && ");
        try {
            run([...ssh, "-t", options.host, `cd ${STAGING} && sudo sh -c ${quote(verify)}`]);
        } catch {
            ok = false;
            console.error("files above are missing or different; their names:");
            for (const file of files) console.error(`  ${blobPath(file)}  ${file.name}`);
        }
    });
    return ok;
}

// ----

async function main(argv: string[]): Promise<number> {
    const { values, positionals } = parseArgs({
        args: argv,
        allowPositionals: true,
        options: {
            to: { type: "string" },
            as: { type: "string" },
            type: { type: "string" },
            replace: { type: "boolean", default: false },
            "dry-run": { type: "boolean", default: false },
            host: { type: "string", default: DEFAULT_HOST },
            port: { type: "string", default: DEFAULT_PORT },
            local: { type: "string" },
            // For the tests
            "data-dir": { type: "string", default: DEFAULT_DATA_DIR },
            "remote-dir": { type: "string", default: DEFAULT_REMOTE_DIR },
            owner: { type: "string", default: DEFAULT_OWNER },
            help: { type: "boolean", short: "h", default: false },
        },
    });
    const [command, ...rest] = positionals;
    if (values.help || !command) {
        const source = await readFile(fileURLToPath(import.meta.url), "utf8");
        console.log(source.match(/\/\*\*\n([\s\S]*?)\*\//)![1].replace(/^ \* ?/gm, ""));
        return values.help ? 0 : 2;
    }
    const options: Options = {
        dataDir: resolve(values["data-dir"]),
        host: values.host,
        port: values.port,
        local: values.local && resolve(values.local),
        remoteDir: values["remote-dir"],
        owner: values.owner,
        dryRun: values["dry-run"],
    };
    if (command === "upload") {
        await upload(options, rest, values);
        return 0;
    }
    if (command === "check") return (await check(options, rest)) ? 0 : 1;
    throw new UsageError(`unknown command ${command}; use upload or check`);
}

main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (error) => {
        console.error(`error: ${error instanceof Error ? error.message : error}`);
        process.exit(
            error instanceof UsageError || error?.code?.startsWith?.("ERR_PARSE_ARGS") ? 2 : 1,
        );
    },
);
