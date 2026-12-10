import { existsSync } from "fs";
import { expect, test } from "@playwright/test";

/** The colophons come from the private submodule src/data/magdb-transcriptions */
const HAS_TRANSCRIPTIONS = existsSync("src/data/magdb-transcriptions/transcriptions");

/** Links to pages of the site in the HTML from the server, before any JavaScript runs */
async function staticLinks(
    request: import("@playwright/test").APIRequestContext,
    path: string,
): Promise<string[]> {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    const html = await response.text();
    return [...html.matchAll(/<a\s[^>]*?href="([^"]*)"/g)].map(([, href]) => href);
}

test("crawlers find every issue through the year pages", async ({ request }) => {
    expect(await staticLinks(request, "/magazines/catalog/")).toContain(
        "/magazines/catalog/score/",
    );
    expect(await staticLinks(request, "/en/magazines/catalog/")).toContain(
        "/en/magazines/catalog/score/",
    );
    const magazineLinks = await staticLinks(request, "/magazines/catalog/score/");
    expect(magazineLinks).toContain("/magazines/catalog/score/1994/");
    expect(await staticLinks(request, "/magazines/catalog/doupe/")).toContain(
        "/magazines/catalog/doupe/specials/",
    );
    expect(await staticLinks(request, "/magazines/catalog/doupe/specials/")).toContain(
        "/magazines/catalog/doupe/issues/special-homm-v/",
    );

    const yearLinks = await staticLinks(request, "/magazines/catalog/score/1994/");
    expect(yearLinks).toContain("/magazines/catalog/score/issues/1/");
    expect(yearLinks).toContain("/magazines/catalog/score/issues/12/");
});

test("a year page shows the issues of that year", async ({ page }) => {
    await page.goto("/en/magazines/catalog/pcgamer/1999/");
    await expect(page).toHaveTitle(/^Magazine PC Gamer – 1999/);
    // #4 has the calendar id 1/2000, but it was published in 1999
    await expect(page.locator(".issue h4 a")).toHaveText([/#1\b/, /#2\b/, /#3\b/, /#4\b/]);
    // The selected year links back to the magazine page
    await expect(page.locator(".year.active a").first()).toHaveAttribute(
        "href",
        "/en/magazines/catalog/pcgamer/",
    );
    await expect(page.locator(".magazine-logo-wrapper a").first()).toHaveAttribute(
        "href",
        "/en/magazines/catalog/pcgamer/",
    );
});

test("the old URL with ?year= goes to the year page", async ({ page }) => {
    await page.goto("/magazines/catalog/pcgamer/?year=1999");
    await expect(page).toHaveURL("/magazines/catalog/pcgamer/1999/");
    await expect(page.locator(".issue")).toHaveCount(4);
});

test("a year that the magazine does not have is not found", async ({ request }) => {
    const response = await request.get("/magazines/catalog/pcgamer/1990/");
    expect(response.status()).toBe(404);
});

/** The text of the summary in the HTML from the server, before any JavaScript runs */
async function staticSummaryText(
    request: import("@playwright/test").APIRequestContext,
    path: string,
): Promise<string> {
    const html = await (await request.get(path)).text();
    const start = html.indexOf('<section class="summary');
    const end = html.indexOf("</section>", start);
    expect(start).toBeGreaterThan(-1);
    return (
        html
            .slice(start, end)
            // Svelte puts comments between the parts of a text
            .replace(/<!--[\s\S]*?-->|<[^>]+>/g, " ")
            .replace(/&nbsp;/g, " ")
            .replace(/\s+/g, " ")
            .replace(/ ([,)])/g, "$1")
            .replace(/\( /g, "(")
    );
}

test("the magazine page summarizes the magazine in its static HTML", async ({ request }) => {
    const summary = await staticSummaryText(request, "/magazines/catalog/gamestar/");
    expect(summary).toContain("1998–2006");
    expect(summary).toContain("měsíčník");
    expect(summary).toContain("IDG Czech, a. s. (1999–2006)");
    expect(summary).toContain("36–164 stran");
});

test("the summary shows the editors-in-chief from the colophons", async ({ request }) => {
    test.skip(!HAS_TRANSCRIPTIONS, "src/data/magdb-transcriptions is not checked out");
    const summary = await staticSummaryText(request, "/magazines/catalog/score/");
    expect(summary).toContain("Šéfredaktoři podle tiráží");
    expect(summary).toMatch(/Tomáš Zvelebil \(#\d+–#\d+\)/);
    expect(summary).toContain("1210-7522");
});

test("a year page shows only the scans link and the issues", async ({ page }) => {
    await page.goto("/magazines/catalog/excalibur/1994/");
    await expect(page.locator(".issue").first()).toBeVisible();
    await expect(page.getByText("Internet Archive")).toBeVisible();
    await expect(page.getByText("Další informace")).toHaveCount(0);
    await expect(page.locator(".summary")).toHaveCount(0);
});
