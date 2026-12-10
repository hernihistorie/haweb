import { expect, test, type Locator } from "@playwright/test";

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
    await expect(games.filter({ hasText: /^\s*Elektor\s*$/ })).toHaveClass(/versions/);
    const version = games.filter({
        has: page.getByRole("link", { name: "tv tennis", exact: true }),
    });
    await expect(version).toContainText("1975");

    await page.locator("#games").getByRole("link", { name: "Atari Pong" }).click();
    await expect(page).toHaveURL(/\/projects\/tv-hry\/games\/atari-pong\/$/);
    await expect(page.getByRole("link", { name: "Hry", exact: true })).toHaveClass(/active/);
});

test("the properties are listed by their category, as in the comparison", async ({ page }) => {
    const categories = [
        "Přístroj",
        "Hra očima hráče",
        "Technické řešení",
        "Chyby",
        // What's told in whole sentences, which the comparison has no columns for
        "Poznámky a zdroje",
    ];

    await page.goto("/projects/tv-hry/games/");
    // The list of the properties is also the legend of the table above it
    const list = page.locator("#properties");
    await expect(list.getByRole("heading", { level: 3 })).toHaveText(/Vlastnosti\s*32/);
    await expect(list.getByRole("heading", { level: 4 })).toHaveText(categories);
    await expect(page.locator("table.matrix thead th.group")).toHaveText(categories.slice(0, 4));
    const listed = list.locator(".group").nth(1).getByRole("heading", { level: 5 });
    await expect(listed).toHaveCount(19);
    // By the name of its column, with the name in full on its page
    await expect(listed.getByRole("link", { name: "Podání míče" })).toHaveAttribute(
        "title",
        "Podání míče (nebo jiná startovací akce)",
    );
    await expect(list.locator(".group").nth(1).getByRole("button").first()).toContainText("×");
    // What the table has no columns for has no marks to explain
    const notes = list.locator(".group").last();
    await expect(notes.getByRole("heading", { level: 5 })).toHaveText([
        "Inspirace odkud",
        "Poznámka, další vlastnosti hry",
        "Zdroj",
    ]);
    await expect(notes.getByRole("button")).toHaveCount(0);
    await expect(notes.getByRole("link", { name: "Zdroj" })).toHaveAttribute(
        "href",
        "/projects/tv-hry/properties/zdroj/",
    );
    await expect(page.getByRole("heading", { name: "Legenda" })).toHaveCount(0);

    // A game's page, where a category is a part of the table
    await page.goto("/projects/tv-hry/games/atari-pong/");
    await expect(page.locator("table.tv-table tr.category")).toHaveText(categories);
    const play = page.locator("table.tv-table tbody").nth(1).locator("tr:not(.category) th");
    await expect(play).toHaveCount(19);
    await expect(play.first()).toHaveText("Ovládání");
    // The net is with the rest of the court, though the spreadsheet has it near its end
    await expect(play.nth(11)).toHaveText(/Generátor středové sítě/);
    await expect(play.nth(12)).toHaveText("Změna směru na síti");

    // A family's page has the columns of the comparison
    await page.goto("/projects/tv-hry/families/videomaster/");
    await expect(page.locator("table.matrix thead th.group")).toHaveText(categories.slice(0, 4));

    // A property's page, which leads to the properties listed before and after it
    await page.goto("/projects/tv-hry/properties/zmena-smeru-na-siti/");
    await expect(page.locator(".kicker")).toHaveText(/Vlastnost\s*·\s*Hra očima hráče/);
    await expect(page.locator(".neighbours nav a")).toHaveText([
        /Generátor středové sítě/,
        "Mantinely",
    ]);
});

test("a game without a ball leaves out what's only about games with one", async ({ page }) => {
    const properties = page.locator("table.tv-table").last().locator("tbody tr:not(.category) th");

    // "není – jiný princip hry"
    await page.goto("/projects/tv-hry/games/tv-tag/");
    await expect(properties).toHaveCount(25);
    await expect(properties.filter({ hasText: "Ovládání" })).toHaveCount(1);
    await expect(properties.filter({ hasText: "Odraz od pálky" })).toHaveCount(0);
    await expect(properties.filter({ hasText: "Volba rychlosti" })).toHaveCount(0);
    // A game of the family keeps what it does have: "Přepínačem 3 stupně rychlosti"
    await page.goto("/projects/tv-hry/games/m-a-ovechkin-skachki-dostihy/");
    await expect(properties.filter({ hasText: "Volba rychlosti" })).toHaveCount(1);
    await expect(properties.filter({ hasText: "Odraz od pálky" })).toHaveCount(0);

    // The family has a property as long as one of its games has something to say about it
    const columns = page.locator("table.matrix thead th.property");
    await page.goto("/projects/tv-hry/families/bez-mice/");
    await expect(columns).toHaveCount(25);
    await expect(columns.filter({ hasText: "Volba rychlosti" })).toHaveCount(1);
    await expect(columns.filter({ hasText: "Odraz od pálky" })).toHaveCount(0);
    await expect(columns.filter({ hasText: "Směr na síti" })).toHaveCount(0);

    // The other games list all properties, also the ones which they have nothing for
    await page.goto("/projects/tv-hry/games/magnavox-odyssey/");
    await expect(properties).toHaveCount(32);
    await page.goto("/projects/tv-hry/families/osciloskop/");
    await expect(columns).toHaveCount(29);
});

test("every property has an icon of its own", async ({ page }) => {
    await page.goto("/projects/tv-hry/games/");
    const properties = page.locator("#properties h5");
    await expect(properties).toHaveCount(32);
    await expect(properties.locator("svg")).toHaveCount(32);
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

    // The marks the value is abridged into in the comparison of all games
    await expect(controls.locator(".value-marks .mark")).toHaveCount(3);
    const mark = controls.locator(".value-marks .mark").first();
    await expect(mark).toHaveAttribute("title", "ovládání přímo na přístroji");
    // ...each of which says what it means in a tooltip, kept open by a click or a tap
    await page.waitForLoadState("networkidle");
    await mark.click();
    await page.mouse.move(5, 5);
    await expect(page.getByRole("tooltip")).toHaveText("ovládání přímo na přístroji");
    // Above the mark, not over the text which the mark is the shorthand of
    const edge = (locator: Locator, side: "top" | "bottom") =>
        locator.evaluate((element, side) => element.getBoundingClientRect()[side], side);
    expect(await edge(page.getByRole("tooltip"), "bottom")).toBeLessThan(await edge(mark, "top"));
    await page.getByRole("heading", { name: "Atari Pong" }).click();
    await expect(page.getByRole("tooltip")).toBeHidden();
    // ...which a value that's but a number goes without
    const players = page.getByRole("row", { name: /^Počet hráčů/ }).getByRole("cell");
    await expect(players).toHaveText("2");
    await expect(players.locator(".value-marks")).toHaveCount(0);

    // A cell merged across two properties has their marks once, where they're the same
    const sync = page.locator("td[rowspan='2']", { hasText: "Krystalový oscilátor" });
    await expect(sync.locator(".value-marks")).toHaveCount(1);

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

test("a family's page compares its games as the comparison of all games does", async ({ page }) => {
    await page.goto("/projects/tv-hry/families/videomaster/", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "Videomaster" })).toContainText("3 hry");
    // Families are a part of the games, the only item of the project's menu
    await expect(page.getByRole("link", { name: "Hry", exact: true })).toHaveClass(/active/);

    // The one table of the page: a row for each game of the family, a column for each property
    await expect(page.locator("table")).toHaveCount(1);
    const games = page.locator("table.matrix tbody tr:not(.versions, .gap)");
    await expect(games.locator("th.game")).toHaveText([
        "Videomaster MK III.",
        "Video Ball",
        "Syrelec Videoshoot",
    ]);
    await expect(page.locator("table.matrix thead th.property")).toHaveCount(29);

    // "(totéž)" stands for the value of the game it refers to, which the details quote
    const power = games.nth(2).locator('td.value a[aria-label^="Napájení:"]');
    await expect(power).toHaveAttribute("aria-label", /baterie/);
    await power.click();
    const details = page.getByRole("dialog");
    await expect(details.locator("blockquote")).toHaveText([
        "(totéž)",
        "Baterie 9V (nestabilizováno)",
    ]);
    await expect(details.getByRole("link", { name: "Videomaster MK III." })).toHaveAttribute(
        "href",
        "/projects/tv-hry/games/videomaster-mk-iii/",
    );

    // The games with a mark stand out among the ones of the family
    await details.getByRole("button", { name: "Zvýraznit hry se stejnou značkou" }).first().click();
    await expect(page.getByRole("status")).toContainText("z 3 her");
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
    // The comparison of all games used to be a page of its own
    await page.goto("/projects/tv-hry/comparison/");
    await expect(page).toHaveURL(/\/projects\/tv-hry\/games\/#games$/);
    await expect(page.getByRole("link", { name: "Srovnání", exact: true })).toHaveCount(0);
});

test("a property's games can be grouped by how they solve it", async ({ page }) => {
    await page.goto("/projects/tv-hry/properties/zvuk/", { waitUntil: "networkidle" });
    const rows = page.locator("table.tv-table tbody tr");
    await expect(rows).toHaveCount(59);
    await expect(rows.first()).toContainText("Brown Box");

    await page.getByRole("button", { name: "Podle řešení" }).click();
    await expect(page).toHaveURL(/\?order=solution$/);
    const groups = page.locator("tr.solution");
    await expect(groups).toHaveCount(7);
    // The most common solution first, and the games without a sound last
    await expect(groups.first()).toHaveText(/tóny\s*19 her/);
    await expect(groups.last()).toHaveText(/není\s*28 her/);
    await expect(rows.nth(1)).toContainText("Atari Pong");
    await expect(page.locator("table.tv-table tbody tr:not(.solution)")).toHaveCount(59);

    // The choice stays with the address
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByRole("button", { name: "Podle řešení" })).toHaveAttribute(
        "aria-pressed",
        "true",
    );
    await page.getByRole("button", { name: "Jako v přehledu" }).click();
    await expect(groups).toHaveCount(0);
    await expect(page).toHaveURL(/\/properties\/zvuk\/$/);

    // A property told in whole sentences has no marks to group its games by
    await page.goto("/projects/tv-hry/properties/inspirace-odkud/");
    await expect(page.getByRole("button", { name: "Podle řešení" })).toHaveCount(0);
});

test("a property's legend counts the games of each mark and highlights them", async ({ page }) => {
    await page.goto("/projects/tv-hry/properties/zvuk/", { waitUntil: "networkidle" });
    const legend = page.locator("#legend");
    const marks = legend.getByRole("button");
    // As in the legend of the comparison, the most common mark first
    await expect(marks).toHaveCount(6);
    await expect(marks.first()).toHaveText(/není\s*28×/);
    // Only the signs found in the property's values are explained
    await expect(legend.getByText("jen v rozšíření či s doplňky")).toBeVisible();
    await expect(legend.getByText(/^nejisté/)).toHaveCount(0);

    const clicks = legend.getByRole("button", { name: /cvakání/ });
    await expect(clicks).toContainText("8×");
    await clicks.click();
    await expect(clicks).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("status")).toContainText("zvýrazněno 8 z 59 her");
    const rows = page.locator("table.tv-table tbody tr");
    await expect(rows.and(page.locator(".dim"))).toHaveCount(51);
    await expect(rows.filter({ hasText: "ping-o-tronic" })).not.toHaveClass(/dim/);
    await expect(rows.filter({ hasText: "Atari Pong" })).toHaveClass(/dim/);

    // The games stay highlighted when they're grouped by their solution
    await page.getByRole("button", { name: "Podle řešení" }).click();
    await expect(page.locator("tr.solution")).toHaveCount(7);
    await expect(page.locator("table.tv-table tbody tr:not(.solution):not(.dim)")).toHaveCount(8);

    await page.getByRole("button", { name: "Zrušit zvýraznění" }).click();
    await expect(page.locator("table.tv-table .dim")).toHaveCount(0);
    await expect(clicks).toHaveAttribute("aria-pressed", "false");

    // The mark picked for a property isn't carried over to the next one
    await marks.first().click();
    await expect(page.getByRole("status")).toBeVisible();
    await page.locator(".neighbours nav a").last().click();
    await expect(page).not.toHaveURL(/\/properties\/zvuk\//);
    await expect(page.locator("#legend")).toBeVisible();
    await expect(page.getByRole("status")).toHaveCount(0);

    // A property told in whole sentences has no marks to explain
    await page.goto("/projects/tv-hry/properties/inspirace-odkud/");
    await expect(page.locator("#legend")).toHaveCount(0);
});
