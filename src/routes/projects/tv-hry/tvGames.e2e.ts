import { expect, test } from "@playwright/test";

// The pages are made from the spreadsheet of the article "Televizní hry 100x jinak"
// (see src/data/tv-hry/games.server.ts), so these go by what's written in it.

test("the project page links to the games by the full name of their comparison", async ({
    page,
}) => {
    await page.goto("/projects/tv-hry/");
    await expect(page.getByRole("heading", { name: "Projekt TV hry" })).toBeVisible();
    await expect(page.getByText("Pracovní verze")).toBeVisible();

    await expect(page.getByText("Vojtěch Straka, Jiří Bernášek")).toBeVisible();

    await page
        .getByRole("link", { name: /Srovnání obvodů a funkcionality televizních her/ })
        .click();
    await expect(page).toHaveURL(/\/projects\/tv-hry\/games\/$/);
    await expect(page.getByRole("link", { name: "Hry", exact: true })).toHaveClass(/active/);
});

test("the games' page lists the families, games and properties", async ({ page }) => {
    await page.goto("/projects/tv-hry/games/");
    await expect(page.getByRole("heading", { name: "Hry", exact: true })).toBeVisible();
    await expect(page.locator(".title")).toContainText("Srovnání obvodů a funkcionality");

    await expect(page.locator("#families").getByRole("link", { name: "Odyssey" })).toBeVisible();
    await expect(page.locator("#properties").getByRole("link", { name: "Ovládání" })).toBeVisible();

    // The versions of a game are listed under their common heading
    const games = page.locator("#games tbody tr");
    await expect(games.filter({ hasText: "Elektor (NL/DE/GB) – Návod" })).toHaveClass(/group/);
    const version = games.filter({
        has: page.getByRole("link", { name: "tv tennis", exact: true }),
    });
    await expect(version).toContainText("1975");

    await page.locator("#games").getByRole("link", { name: "Atari Pong" }).click();
    await expect(page).toHaveURL(/\/projects\/tv-hry\/games\/atari-pong\/$/);
    await expect(page.getByRole("link", { name: "Hry", exact: true })).toHaveClass(/active/);
});

test("every property has an icon of its own", async ({ page }) => {
    await page.goto("/projects/tv-hry/games/");
    const properties = page.locator("#properties li");
    await expect(properties.locator("svg")).toHaveCount(await properties.count());
    // The icon a property gets until it's given one in icons.ts, e.g. after it's renamed
    await expect(properties.locator(".lucide-tag")).toHaveCount(0);
});

test("a game's page has its values as formatted in the spreadsheet", async ({ page }) => {
    await page.goto("/projects/tv-hry/games/atari-pong/");
    await expect(page.getByRole("heading", { name: "Atari Pong" })).toBeVisible();
    await expect(page.locator("dl").getByRole("link", { name: "Pong" })).toHaveAttribute(
        "href",
        "/projects/tv-hry/families/pong/",
    );

    const controls = page.getByRole("row", { name: /^Ovládání/ }).getByRole("cell");
    await expect(controls).toHaveText("Na přístroji, 1 pot.: Svisle; start hry mincí");
    // The cell's colour in the spreadsheet, and the emphasis within its text
    await expect(controls).toHaveAttribute("style", /--stripe: ?#e327ff/);
    await expect(controls.locator(".bold")).toHaveText("Na přístroji");

    // Links of the spreadsheet stay links
    const source = page.getByRole("row", { name: /^Zdroj https/ }).getByRole("cell");
    await expect(source.getByRole("link")).toHaveAttribute(
        "href",
        "https://pong-story.com/LAWN_TENNIS.pdf",
    );
});

test("merged cells of the spreadsheet stay merged, or say what they're shared with", async ({
    page,
}) => {
    await page.goto("/projects/tv-hry/games/tv-football-and-other-games-football/");
    // One cell for both kinds of synchronization
    const sync = page.locator("td[rowspan='2']", { hasText: "Odběr signálů z televizoru" });
    await expect(sync).toHaveCount(1);
    // ...which the other version of the game has too
    await expect(sync.getByRole("link", { name: "simple game (Tennis)" })).toHaveAttribute(
        "href",
        "/projects/tv-hry/games/tv-football-and-other-games-simple-game-tennis/",
    );
});

test("a family's page compares its games", async ({ page }) => {
    await page.goto("/projects/tv-hry/families/videomaster/");
    await expect(page.getByRole("heading", { name: "Videomaster" })).toBeVisible();
    // Families are a part of the games, the only item of the project's menu
    await expect(page.getByRole("link", { name: "Hry", exact: true })).toHaveClass(/active/);

    const comparison = page.locator("table.comparison");
    await expect(comparison.locator("thead th")).toHaveText([
        "Vlastnost",
        "Videomaster MK III.",
        "Video Ball",
        "Syrelec Videoshoot",
    ]);
    await expect(
        comparison.getByRole("row", { name: /^Napájecí zdroj/ }).getByRole("cell"),
    ).toHaveText(["Baterie 9V (nestabilizováno)", "(totéž)", "(totéž)"]);
});

test("a loose membership of a family is worded as in the spreadsheet", async ({ page }) => {
    await page.goto("/projects/tv-hry/families/odyssey/");
    const game = page.locator("tr", { has: page.getByRole("link", { name: "ping-o-tronic" }) });
    await expect(game.first().getByRole("link", { name: "(vzdáleně Odyssey)" })).toBeVisible();
});

test("a property's page has the author's commentary and a value for each game", async ({
    page,
}) => {
    await page.goto("/projects/tv-hry/properties/pocitani-skore/");
    await expect(page.getByRole("heading", { name: "Počítání skóre" })).toBeVisible();
    await expect(page.getByText("Gól zpravidla nastává kolizí míče")).toBeVisible();
    // The commentary is in a cell merged across three properties
    await expect(page.locator(".aside").getByRole("link")).toHaveText([
        "Zobrazení skóre",
        "Skrývání skóre",
    ]);

    await expect(page.getByRole("row", { name: /^Atari Pong/ }).getByRole("cell")).toContainText(
        "Dotek HBLANK",
    );
    await page.getByRole("link", { name: "Zobrazení skóre" }).last().click();
    await expect(page).toHaveURL(/\/properties\/zobrazeni-skore\/$/);
});

test("the paths of the lists lead to their sections of the games' page", async ({ page }) => {
    await page.goto("/projects/tv-hry/families/");
    await expect(page).toHaveURL(/\/projects\/tv-hry\/games\/#families$/);
    await page.goto("/en/projects/tv-hry/properties/");
    await expect(page).toHaveURL(/\/en\/projects\/tv-hry\/games\/#properties$/);
});
