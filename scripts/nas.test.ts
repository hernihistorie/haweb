/**
 * Tests of scripts/nas.ts: `npm run test:nas`.
 *
 * Uploads go to a local directory (--local), and over "SSH" to this machine: a stand-in for ssh
 * runs the commands here, and one for sudo just runs its command. So the commands the script
 * runs on the NAS (rsync, sha256sum) run for real.
 */

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
    chmodSync,
    existsSync,
    mkdirSync,
    mkdtempSync,
    readdirSync,
    readFileSync,
    rmSync,
    statSync,
    writeFileSync,
} from "node:fs";
import { tmpdir, userInfo } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, test } from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT = fileURLToPath(new URL("nas.ts", import.meta.url));

// BLAKE3 and SHA-256 of "hello\n" (from the blake3 Python package and sha256sum)
const HELLO = {
    blake3: "8e4c7c1b99dbfd50e7a95185fead5ee1448fa904a2fdd778eaf5f2dbfd629a99",
    sha256: "5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03",
};

let dir: string;
/** The directory of the .json files */
let data: string;
let store: string;

beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "nas-test-"));
    data = join(dir, "data");
    store = join(dir, "store");
    mkdirSync(store);
});

afterEach(() => {
    // Stored files are read-only
    spawnSync("chmod", ["-R", "u+w", dir]);
    rmSync(dir, { recursive: true, force: true });
});

function file(name: string, content: string): string {
    const path = join(dir, name);
    writeFileSync(path, content);
    return path;
}

function nas(args: string[], env: NodeJS.ProcessEnv = {}) {
    const result = spawnSync("node", [SCRIPT, "--data-dir", data, ...args], {
        encoding: "utf8",
        env: { ...process.env, ...env },
    });
    return { status: result.status, output: result.stdout + result.stderr };
}

const local = (...args: string[]) => nas([...args, "--local", store]);
/** All the .json files, by name, without the name */
function readManifest(): Record<string, object> {
    if (!existsSync(data)) return {};
    const manifest: Record<string, object> = {};
    for (const path of readdirSync(data, { recursive: true, encoding: "utf8" }).sort()) {
        if (!path.endsWith(".json")) continue;
        const { name, ...file } = JSON.parse(readFileSync(join(data, path), "utf8"));
        assert.equal(`${name}.json`, path);
        manifest[name] = file;
    }
    return manifest;
}
const blob = (root: string, blake3: string) =>
    join(root, "blobs/blake3", blake3.slice(0, 2), blake3);

describe("upload to a local directory", () => {
    test("stores the file by its BLAKE3, read-only, and lists it", () => {
        const path = file("bulanci_v1.82.exe", "hello\n");
        const result = local("upload", "--to", "bulanci/versions/", path);
        assert.equal(result.status, 0, result.output);

        assert.deepEqual(readManifest(), {
            "bulanci/versions/bulanci_v1.82.exe": {
                size: 6,
                ...HELLO,
                type: "application/vnd.microsoft.portable-executable",
            },
        });
        const stored = blob(store, HELLO.blake3);
        assert.equal(readFileSync(stored, "utf8"), "hello\n");
        assert.equal(statSync(stored).mode & 0o777, 0o444);

        // What to paste into a page
        const json = join(data, "bulanci/versions/bulanci_v1.82.exe.json");
        assert.match(result.output, /\/download\/bulanci\/versions\/bulanci_v1\.82\.exe/);
        assert.ok(result.output.includes(`import bulanciV182Exe from ${JSON.stringify(json)};`));
        assert.ok(result.output.includes("<NasDownload file={bulanciV182Exe}"));
    });

    test("gives each file of an upload its own name in the code to paste", () => {
        const result = local(
            "upload",
            "--to",
            "x",
            file("Čisté-1.zip", "a\n"),
            file("cisté_1.zip", "b\n"),
            file("1.zip", "c\n"),
        );
        assert.equal(result.status, 0, result.output);
        for (const variable of ["ciste1Zip", "ciste1Zip2", "file1Zip"]) {
            assert.ok(result.output.includes(`import ${variable} from`), variable);
        }
    });

    test("--as names the file, --type sets its type", () => {
        const path = file("a.bin", "hello\n");
        const result = local("upload", "--as", "x/readme", "--type", "text/plain", path);
        assert.equal(result.status, 0, result.output);
        assert.equal(readManifest()["x/readme"].type, "text/plain");
    });

    test("uploading the same file again changes nothing", () => {
        const path = file("a.zip", "hello\n");
        assert.equal(local("upload", "--to", "x", path).status, 0);
        const before = readManifest();
        const result = local("upload", "--to", "x", path);
        assert.equal(result.status, 0, result.output);
        assert.match(result.output, /unchanged/);
        assert.deepEqual(readManifest(), before);
    });

    test("a different file under a listed name needs --replace, and the old file stays", () => {
        assert.equal(local("upload", "--to", "x", file("a.zip", "hello\n")).status, 0);
        const changed = file("a.zip", "bye\n");

        const refused = local("upload", "--to", "x", changed);
        assert.equal(refused.status, 2);
        assert.match(refused.output, /--replace/);
        assert.equal(readManifest()["x/a.zip"].blake3, HELLO.blake3);

        const replaced = local("upload", "--to", "x", changed, "--replace");
        assert.equal(replaced.status, 0, replaced.output);
        assert.notEqual(readManifest()["x/a.zip"].blake3, HELLO.blake3);
        assert.ok(existsSync(blob(store, HELLO.blake3)));
    });

    test("two names with the same content share one stored file", () => {
        const one = file("one.txt", "hello\n");
        assert.equal(local("upload", "--as", "a/one.txt", one).status, 0);
        assert.equal(local("upload", "--as", "b/two.txt", one).status, 0);
        assert.equal(readManifest()["a/one.txt"].blake3, readManifest()["b/two.txt"].blake3);
    });

    test("--dry-run uploads nothing", () => {
        const result = local("upload", "--to", "x", file("a.zip", "hello\n"), "--dry-run");
        assert.equal(result.status, 0, result.output);
        assert.deepEqual(readManifest(), {});
        assert.ok(!existsSync(join(store, "blobs")));
    });

    test("refuses bad names and bad arguments, changing nothing", () => {
        const path = file("a.zip", "hello\n");
        for (const args of [
            ["--as", "../a.zip", path],
            ["--as", "/a.zip", path],
            ["--as", "x//a.zip", path],
            ["--as", "x/.hidden", path],
            ["--as", "x\\a.zip", path],
            ["--to", "x", join(dir, "missing.zip")],
            ["--to", "x", dir],
            ["--as", "x/a.zip", path, path],
            ["--to", "x", path, path],
            [path],
        ]) {
            const result = local("upload", ...args);
            assert.equal(result.status, 2, `${args.join(" ")}: ${result.output}`);
        }
        assert.deepEqual(readManifest(), {});
        assert.ok(!existsSync(join(store, "blobs")));
    });
});

describe("check in a local directory", () => {
    test("finds missing and changed files", () => {
        const path = file("a.zip", "hello\n");
        assert.equal(local("upload", "--to", "x", path).status, 0);
        assert.equal(local("upload", "--to", "y", file("b.zip", "bye\n")).status, 0);
        assert.equal(local("check").status, 0);
        assert.equal(local("check", "x/a.zip").status, 0);
        assert.equal(local("check", "x/nope.zip").status, 2);

        const stored = blob(store, HELLO.blake3);
        chmodSync(stored, 0o644);
        writeFileSync(stored, "jello\n");
        const changed = local("check");
        assert.equal(changed.status, 1);
        assert.match(changed.output, /x\/a\.zip: different content/);
        assert.doesNotMatch(changed.output, /y\/b\.zip/);

        rmSync(stored);
        assert.match(local("check").output, /x\/a\.zip: missing/);
    });
});

describe("upload over SSH", () => {
    let bin: string;
    let home: string;
    let remote: string;
    let env: NodeJS.ProcessEnv;
    let remoteArgs: string[];

    beforeEach(() => {
        bin = join(dir, "bin");
        home = join(dir, "home");
        remote = join(dir, "remote");
        mkdirSync(bin);
        mkdirSync(home);
        // ssh's options, then the host, then the command, run by a shell in the home directory
        writeFileSync(
            join(bin, "ssh"),
            `#!/bin/sh
while [ $# -gt 0 ]; do
    case "$1" in
        -o|-p|-O|-l|-i) shift 2 ;;
        -*) shift ;;
        *) break ;;
    esac
done
shift
cd "$HOME" && exec sh -c "$*"
`,
            { mode: 0o755 },
        );
        writeFileSync(join(bin, "sudo"), '#!/bin/sh\nexec "$@"\n', { mode: 0o755 });
        const { username } = userInfo();
        const group = spawnSync("id", ["-gn"], { encoding: "utf8" }).stdout.trim();
        env = { PATH: `${bin}:${process.env.PATH}`, HOME: home, NAS_SSH: join(bin, "ssh") };
        remoteArgs = [
            "--host",
            "nas.test",
            "--remote-dir",
            remote,
            "--owner",
            `${username}:${group}`,
        ];
    });

    const ssh = (...args: string[]) => nas([...args, ...remoteArgs], env);

    test("stores the files, checks them and cleans up", () => {
        const one = file("bulanci_v1.82.exe", "hello\n");
        const two = file("readme.txt", "bye\n");
        const result = ssh("upload", "--to", "bulanci/versions", one, two);
        assert.equal(result.status, 0, result.output);

        assert.equal(readFileSync(blob(remote, HELLO.blake3), "utf8"), "hello\n");
        assert.equal(statSync(blob(remote, HELLO.blake3)).mode & 0o777, 0o444);
        assert.deepEqual(Object.keys(readManifest()), [
            "bulanci/versions/bulanci_v1.82.exe",
            "bulanci/versions/readme.txt",
        ]);
        // The staging directory on the NAS is emptied
        assert.ok(!existsSync(join(home, "haweb-files-upload/blobs")));
        assert.equal(ssh("check").status, 0);
    });

    test("never overwrites a stored file, and fails if it's wrong", () => {
        const path = file("a.zip", "hello\n");
        assert.equal(ssh("upload", "--to", "x", path).status, 0);
        const stored = blob(remote, HELLO.blake3);
        chmodSync(stored, 0o644);
        writeFileSync(stored, "jello\n");
        rmSync(data, { recursive: true });

        const result = ssh("upload", "--to", "x", path);
        assert.equal(result.status, 1, result.output);
        assert.equal(readFileSync(stored, "utf8"), "jello\n");
        // The list changes only after a good upload
        assert.deepEqual(readManifest(), {});
    });

    test("check finds a missing file", () => {
        assert.equal(ssh("upload", "--to", "x", file("a.zip", "hello\n")).status, 0);
        rmSync(blob(remote, HELLO.blake3));
        const result = ssh("check");
        assert.equal(result.status, 1, result.output);
        assert.match(result.output, /x\/a\.zip/);
    });
});
