import { expect, test } from "@playwright/test";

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
