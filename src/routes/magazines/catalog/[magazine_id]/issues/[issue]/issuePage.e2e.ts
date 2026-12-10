import { existsSync } from "fs";
import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * The transcriptions come from the private submodule src/data/magdb-transcriptions.  Without it,
 * the site builds without transcriptions, and the tests that need them are skipped.
 */
const HAS_TRANSCRIPTIONS = existsSync("src/data/magdb-transcriptions/transcriptions");

/**
 * PC Gamer #1 has transcriptions of its cover and of its contents (pages 4–5).  The readability
 * of the contents is "partial", and they have the markers [?] and [nečitelné].
 */
const TRANSCRIBED = "/magazines/catalog/pcgamer/issues/1/";
const TRANSCRIBED_CATALOG = "/magazines/catalog/pcgamer/?year=1999";
/** Level #1 has no scans, thus no transcriptions */
const NOT_TRANSCRIBED = "/magazines/catalog/level/issues/1/";

/** A PNG of 1×1 pixels, so that the tests do not download the scans from MagDB */
const PIXEL = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
    "base64",
);

test.beforeEach(async ({ page }) => {
    await page.route(/^https:\/\/casopisy\.herniarchiv\.cz\/.*\.(jpe?g|png)$/i, (route) =>
        route.fulfill({ contentType: "image/png", body: PIXEL }),
    );
});

/** Opens the lightbox on a thumbnail, and clicks the link to the transcription */
async function openTranscriptionFromLightbox(page: Page, thumbnail: Locator, linkText: string) {
    // Before hydration, a click on a thumbnail opens the scan in a new tab
    await page.waitForLoadState("networkidle");
    await thumbnail.click();
    const link = page.locator(".pswp__transcription-link");
    await expect(link).toBeVisible();
    await expect(link).toHaveText(linkText);
    await link.click();
    await expect(page.locator(".pswp")).toHaveCount(0);
}

test.describe("an issue with transcriptions", () => {
    test.skip(!HAS_TRANSCRIPTIONS, "src/data/magdb-transcriptions is not checked out");

    test("shows the transcription of each scan", async ({ page }) => {
        await page.goto(TRANSCRIBED);
        await expect(page.getByRole("heading", { level: 2 })).toContainText("PC Gamer");

        const transcriptions = page.locator("section.transcription");
        await expect(transcriptions).toHaveCount(2);
        const [cover, contents] = [transcriptions.nth(0), transcriptions.nth(1)];
        await expect(cover).toHaveAttribute("id", /^transcription-\d+$/);
        await expect(cover.getByRole("heading", { level: 3 })).toHaveText("Obálka");
        await expect(contents.getByRole("heading", { level: 3 })).toHaveText("Strany 4–5");

        await expect(contents).toContainText("Text byl převeden pomocí OCR");
        await expect(contents).toContainText("Strojová čitelnost: částečná");

        const text = contents.locator(".text");
        await expect(text).not.toContainText("[?]");
        await expect(text).not.toContainText("[nečitelné]");
        await expect(text.locator(".ocr-uncertain").first()).toBeVisible();
        await expect(text.locator(".ocr-marker", { hasText: "nečitelné" }).first()).toBeVisible();
    });

    test("is in the search index of magazines", async ({ page }) => {
        await page.goto(TRANSCRIBED);
        const main = page.locator("main");
        await expect(main).toHaveAttribute("data-search-index", "magazines");
        await expect(main).not.toHaveAttribute("data-pagefind-ignore");
        await expect(
            page.locator('meta[data-pagefind-filter="magazine[content]"]'),
        ).toHaveAttribute("content", "PC Gamer");
        await expect(page.locator('meta[data-pagefind-meta="image[content]"]')).toHaveAttribute(
            "content",
            /^https:\/\/casopisy\.herniarchiv\.cz\/.+/,
        );
    });

    test("the lightbox links to the transcription on the same page", async ({ page }) => {
        await page.goto(TRANSCRIBED);
        const contents = page.locator("section.transcription").nth(1);
        const id = await contents.getAttribute("id");

        await openTranscriptionFromLightbox(
            page,
            page.locator("a[data-pswp]").nth(1),
            "Přepis textu",
        );
        await expect(page).toHaveURL(`${TRANSCRIBED}#${id}`);
        await expect(contents).toBeInViewport();
    });

    for (const [prefix, linkText] of [
        ["", "Přepis textu"],
        ["/en", "Transcription"],
    ]) {
        test(`the catalog links to the issue and its transcriptions (${prefix || "/"})`, async ({
            page,
        }) => {
            await page.goto(prefix + TRANSCRIBED_CATALOG);
            const issueBox = page.locator(".issue", {
                has: page.locator(`h4 a[href="${prefix}${TRANSCRIBED}"]`),
            });
            await expect(issueBox).toBeVisible();

            await openTranscriptionFromLightbox(
                page,
                issueBox.locator("a[data-pswp]").first(),
                linkText,
            );
            await expect(page).toHaveURL(new RegExp(`${prefix}${TRANSCRIBED}#transcription-\\d+$`));
            await expect(page.locator("section.transcription").first()).toBeInViewport();
        });
    }
});

test("an issue without transcriptions says that it has no scans", async ({ page }) => {
    await page.goto(NOT_TRANSCRIBED);
    await expect(page.getByRole("heading", { level: 2 })).toContainText("Level");
    await expect(page.locator("section.transcription")).toHaveCount(0);
    await expect(
        page.getByText("Obálku a obsah tohoto čísla zatím nemáme naskenované."),
    ).toBeVisible();
    await expect(page.locator("main")).toHaveAttribute("data-pagefind-ignore", "all");
});

test("an issue that does not exist is not found", async ({ request }) => {
    const response = await request.get("/magazines/catalog/pcgamer/issues/99999/");
    expect(response.status()).toBe(404);
});
