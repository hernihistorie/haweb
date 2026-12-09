#!/usr/bin/env npx tsx
/**
 * CLI script to convert Buffer Facebook posts into blog post drafts.
 *
 * Usage:
 *   npx tsx scripts/buffer_to_blog.ts
 *
 * On first run it will ask for your Buffer API key and save it to .env.
 */

import { input, select, checkbox } from "@inquirer/prompts";
import { execFileSync } from "child_process";
import {
    existsSync,
    mkdirSync,
    writeFileSync,
    appendFileSync,
    readdirSync,
    readFileSync,
} from "fs";
import { join } from "path";
import { config } from "dotenv";
import { getOrganizations, getChannels, getPosts } from "./buffer/buffer.js";
import type { BufferPost, Organization, Channel } from "./buffer/buffer.js";
import {
    convertBody,
    descriptionFromBody,
    generatePageSvelte,
    generatePostTs,
    slugify,
    splitTitle,
    truncateSlug,
    type InterviewLookup,
} from "./buffer/convert.ts";
import { postKinds } from "../src/lib/posts.js";

// ── Configuration ──────────────────────────────────────────────────────────

const BASE_PATH = join(import.meta.dirname, "..");
const ENV_PATH = join(BASE_PATH, ".env");
// Posts imported from Buffer are news; IDs are shared between all post kinds
const NEWS_DIR = join(BASE_PATH, "src/data/news");
const POST_DIRS = Object.values(postKinds).map((kind) => join(BASE_PATH, "src/data", kind.section));
const INTERVIEWS_DIR = join(BASE_PATH, "src/routes/interviews");

const NUM_POSTS = 20; // Number of recent posts to fetch from Buffer
const MAX_MENU_TEXT_LENGTH = 70;

function getNextBlogId(): number {
    const dirs = POST_DIRS.flatMap((dir) => readdirSync(dir)).filter((d) => /^\d+-/.test(d));
    const ids = dirs.map((d) => parseInt(d.split("-")[0], 10)).filter((n) => !isNaN(n));
    return Math.max(0, ...ids) + 1;
}

/** Finds the Buffer post IDs of the posts that are already in the repository */
function getImportedBufferPostIds(): Set<string> {
    const ids = new Set<string>();
    for (const dir of POST_DIRS) {
        for (const postDir of readdirSync(dir)) {
            const path = join(dir, postDir, "blog_post.ts");
            if (!existsSync(path)) continue;
            const match = /bufferPostId:\s*"([^"]+)"/.exec(readFileSync(path, "utf8"));
            if (match) ids.add(match[1]);
        }
    }
    return ids;
}

/** Reads the title of an interview from its interview.ts file */
const lookupInterview: InterviewLookup = (slug) => {
    const path = join(INTERVIEWS_DIR, slug, "interview.ts");
    if (!existsSync(path)) return undefined;
    const match = /title:\s*\{\s*cs:\s*"([^"]*)",\s*en:\s*"([^"]*)"/.exec(
        readFileSync(path, "utf8"),
    );
    return match ? { cs: match[1], en: match[2] } : undefined;
};

async function downloadImage(url: string, destPath: string): Promise<void> {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to download image: ${res.status} ${url}`);
    const buffer = Buffer.from(await res.arrayBuffer());
    writeFileSync(destPath, buffer);
}

function extFromMime(mimeType: string): string {
    const map: Record<string, string> = {
        "image/jpeg": ".jpg",
        "image/png": ".png",
        "image/gif": ".gif",
        "image/webp": ".webp",
    };
    return map[mimeType] ?? ".jpg";
}

// ── Authentication ─────────────────────────────────────────────────────────

async function getToken(): Promise<string> {
    config({ path: ENV_PATH });
    let token = process.env.BUFFER_API_TOKEN;

    if (token) {
        console.log("Using saved Buffer API token from .env");
        return token;
    }

    console.log("No Buffer API token found.");
    console.log("Get your API key at: https://publish.buffer.com/settings/api");
    token = await input({ message: "Paste your Buffer API token:" });
    token = token.trim();

    if (!token) {
        console.error("No token provided. Exiting.");
        process.exit(1);
    }

    // Save to .env
    if (existsSync(ENV_PATH)) {
        appendFileSync(ENV_PATH, `\nBUFFER_API_TOKEN=${token}\n`);
    } else {
        writeFileSync(ENV_PATH, `BUFFER_API_TOKEN=${token}\n`);
    }
    console.log("Token saved to .env");

    return token;
}

// ── Blog post creation ─────────────────────────────────────────────────────

async function createBlogPost(post: BufferPost): Promise<void> {
    const { title: inferredTitle, hasTitleLine, body: bodyText } = splitTitle(post.text);
    console.log(`\n── ${inferredTitle}`);
    if (!hasTitleLine) {
        console.log("(The first line looks like a paragraph, so it's kept in the body.)");
    }
    const title = (
        await input({ message: "Title:", default: inferredTitle, prefill: "editable" })
    ).trim();

    const slug = truncateSlug(slugify(title));
    const id = getNextBlogId();
    const dirName = `${id}-${slug}`;
    const postDir = join(NEWS_DIR, dirName);
    mkdirSync(postDir, { recursive: true });

    // Download images into img/ next to the blog post
    const imageAssets = post.assets?.filter((a) => a.mimeType?.startsWith("image/")) ?? [];
    const downloadedImages: string[] = [];

    if (imageAssets.length > 0) {
        mkdirSync(join(postDir, "img"), { recursive: true });
        for (let i = 0; i < imageAssets.length; i++) {
            const asset = imageAssets[i];
            const url = asset.source || asset.thumbnail;
            if (!url) continue;
            const filename = `${String(i + 1).padStart(2, "0")}${extFromMime(asset.mimeType)}`;
            console.log(`  Downloading image ${i + 1}/${imageAssets.length}...`);
            try {
                await downloadImage(url, join(postDir, "img", filename));
                downloadedImages.push(filename);
            } catch (e) {
                console.error(`    Failed: ${(e as Error).message}`);
            }
        }
    }

    const body = convertBody(bodyText, lookupInterview);

    writeFileSync(
        join(postDir, "blog_post.ts"),
        generatePostTs({
            id,
            slug,
            title,
            description: descriptionFromBody(body),
            date: post.dueAt ? new Date(post.dueAt) : new Date(),
            bufferPostId: post.id,
            hashtags: body.hashtags,
            mainImage: downloadedImages[0],
        }),
    );
    writeFileSync(join(postDir, "+page.svelte"), generatePageSvelte(body, downloadedImages));

    try {
        execFileSync("npx", ["prettier", "--write", postDir], { cwd: BASE_PATH, stdio: "ignore" });
    } catch {
        console.error("  Prettier failed. The files are not formatted.");
    }

    console.log(`  Created src/data/news/${dirName}/`);
    if (downloadedImages.length > 0) {
        console.log(`  ${downloadedImages.length} image(s) in img/`);
    }
    console.log(`  View (if you have a dev server running): http://localhost:5174/news/${dirName}`);
}

// ── Main ───────────────────────────────────────────────────────────────────

async function main() {
    const token = await getToken();

    // 1. Get organization
    const orgs = await getOrganizations(token);
    if (orgs.length === 0) {
        console.error("No organizations found.");
        process.exit(1);
    }
    let org: Organization;
    if (orgs.length === 1) {
        org = orgs[0];
        console.log(`Organization: ${org.name}`);
    } else {
        const orgId = await select({
            message: "Select organization:",
            choices: orgs.map((o) => ({ name: o.name, value: o.id })),
        });
        org = orgs.find((o) => o.id === orgId)!;
    }

    // 2. Get Facebook channels
    const channels = await getChannels(token, org.id);
    const fbChannels = channels.filter((c) => c.service === "facebook");
    if (fbChannels.length === 0) {
        console.error("No Facebook channels found. Available channels:");
        channels.forEach((c) => console.error(`  - ${c.name} (${c.service})`));
        process.exit(1);
    }
    let channel: Channel;
    if (fbChannels.length === 1) {
        channel = fbChannels[0];
        console.log(`Facebook channel: ${channel.name}`);
    } else {
        const chId = await select({
            message: "Select Facebook channel:",
            choices: fbChannels.map((c) => ({ name: c.name, value: c.id })),
        });
        channel = fbChannels.find((c) => c.id === chId)!;
    }

    // 3. Fetch latest posts (sent + scheduled)
    console.log("\nFetching latest posts...");
    // The API gives the newest posts first. Show them from the soonest to the latest.
    const posts = (
        await getPosts(token, org.id, channel.id, ["sent", "scheduled"], NUM_POSTS)
    ).reverse();

    if (posts.length === 0) {
        console.log("No posts found for this channel.");
        process.exit(0);
    }

    // 4. Let user pick posts
    const importedIds = getImportedBufferPostIds();
    const postIds = await checkbox({
        message: "Select posts to convert to blog posts:",
        pageSize: NUM_POSTS,
        choices: posts.map((p) => {
            const fullFirstLine = p.text.split("\n")[0].trim();
            const firstLine =
                fullFirstLine.length > MAX_MENU_TEXT_LENGTH
                    ? fullFirstLine.slice(0, MAX_MENU_TEXT_LENGTH - 1) + "…"
                    : fullFirstLine;
            const status = p.status === "sent" ? "✓" : "⏳";
            const date = p.dueAt ? new Date(p.dueAt).toLocaleDateString() : "no date";
            const type = p.metadata?.type;
            const typeLabel = type && type !== "post" ? ` [${type}]` : "";
            const imported = importedIds.has(p.id) ? " (imported)" : "";
            return {
                name: `${status} [${date}]${typeLabel} ${firstLine}${imported}`,
                value: p.id,
                disabled: p.text.trim() ? false : "(no text)",
            };
        }),
    });

    // 5. Create the blog posts
    for (const postId of postIds) {
        await createBlogPost(posts.find((p) => p.id === postId)!);
    }

    console.log(`\nNote: The posts are created with published: true and the scheduled due date.`);
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
