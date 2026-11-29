import { expect, test, type Locator, type Page } from "@playwright/test";

// The comparison abridges the values of the spreadsheet of the article "Televizní hry 100x
// jinak" into marks (see src/data/tv-hry/classify.ts), so these go by what's written in it.

// The table of the games' page, which a family's page has a part of
const PATH = "/projects/tv-hry/games/";

const gameRow = (page: Page, name: string) =>
    page.locator("table.matrix tbody tr", {
        has: page.locator("th.game").getByRole("link", { name, exact: true }),
    });

/** Opens the comparison and waits for its scripts, without which a value is but a link */
const openHydrated = (page: Page) => page.goto(PATH, { waitUntil: "networkidle" });

/** The value of a game, which says in words what its marks stand for */
const value = (page: Page, game: string, property: string) =>
    gameRow(page, game).locator(`td.value a[aria-label^="${property}:"]`);

test("the comparison has a row for each game and a column for each property", async ({ page }) => {
    await page.goto(PATH);
    await expect(page.getByRole("heading", { name: /^Všechny hry/ })).toBeVisible();
    // The only table of the games is the one which compares them
    await expect(page.locator("table")).toHaveCount(1);

    await expect(page.locator("table.matrix tbody tr:not(.versions, .gap)")).toHaveCount(59);
    const properties = page.locator("table.matrix thead th.property");
    await expect(properties).toHaveCount(29);
    await expect(properties.first()).toHaveText("Technologie");
    // The property's name as written in the spreadsheet, and its page
    await expect(properties.getByRole("link", { name: "Zvuk" })).toHaveAttribute(
        "href",
        "/projects/tv-hry/properties/zvuk/",
    );

    // The versions of a game are listed under their common heading, and set apart from the
    // games after them
    await expect(page.locator("tr.versions").first()).toHaveText("TV Football & other games");
    const after = (game: string) => gameRow(page, game).locator("xpath=following-sibling::tr[1]");
    await expect(after("simple game (Tennis)")).not.toHaveClass(/gap/);
    await expect(after("Football")).toHaveClass(/gap/);
    await expect(after("Electronic Hockey")).not.toHaveClass(/gap/);
});

/** How far something is from the top of the window, and from its left */
const place = (locator: Locator) =>
    locator.evaluate((element) => {
        const { top, left } = element.getBoundingClientRect();
        return { top: Math.round(top), left: Math.round(left) };
    });

test("with a mouse, the table is shown whole and the page scrolls along it", async ({ page }) => {
    await openHydrated(page);
    const frame = page.locator(".frame");
    expect(await frame.evaluate((frame) => frame.scrollHeight - frame.clientHeight)).toBe(0);
    expect(await frame.evaluate((frame) => frame.scrollWidth - frame.clientWidth)).toBe(0);

    // The heading and the names of the games stay in sight, down the page and sideways
    const heading = page.locator("table.matrix thead");
    const last = page.locator("table.matrix tbody tr").last();
    expect((await place(heading)).top).toBeGreaterThan(100);
    await expect(last).not.toBeInViewport();
    await last.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(600, 0));
    expect(await page.evaluate(() => window.scrollX)).toBeGreaterThanOrEqual(600);
    await expect.poll(() => place(heading)).toMatchObject({ top: 0 });
    await expect.poll(() => place(last.locator("th.game"))).toMatchObject({ left: 0 });
    await expect(last).toBeInViewport();
    await expect(heading.getByRole("link", { name: "Zvuk" })).toBeInViewport();

    // The heading leaves with the table
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(heading).not.toBeInViewport();
});

/** The table in a box of its own, where the heading and the names of the games stay in sight */
async function expectBox(page: Page, height: number) {
    const frame = page.locator(".frame");
    expect(await frame.evaluate((frame) => frame.clientHeight)).toBeLessThan(height);
    await frame.scrollIntoViewIfNeeded();
    await frame.evaluate((frame) => frame.scrollTo(600, 1500));
    const box = await place(frame);
    const heading = page.locator("table.matrix thead");
    const game = page.locator("table.matrix tbody th.game").last();
    // Within the border of the box
    await expect.poll(() => place(heading)).toMatchObject({ top: box.top + 1 });
    await expect.poll(() => place(game)).toMatchObject({ left: box.left + 1 });
}

/** The page is no wider than the screen, which it would otherwise be shrunk to fit */
const expectFit = async (page: Page) =>
    expect(
        await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBe(0);

test.describe("on a tablet", () => {
    test.use({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true });

    test("the table scrolls within its own box", async ({ page }) => {
        await openHydrated(page);
        await expectFit(page);
        await expect(page.getByRole("button", { name: "Zobrazit vlastnosti" })).toBeHidden();
        await expect(page.locator("table.matrix thead th.property:visible")).toHaveCount(29);
        await expectBox(page, 768);
    });
});

test.describe("on a phone", () => {
    test.use({ viewport: { width: 412, height: 840 }, hasTouch: true, isMobile: true });

    test("the table is the list of the games until their properties are asked for", async ({
        page,
    }) => {
        await openHydrated(page);
        await expectFit(page);

        // As long as the games and as wide as the page, with the names in full
        const frame = page.locator(".frame");
        expect(await frame.evaluate((frame) => frame.scrollWidth - frame.clientWidth)).toBe(0);
        expect(await frame.evaluate((frame) => frame.clientHeight)).toBeGreaterThan(840);
        await expect(page.locator("table.matrix thead th:visible")).toHaveText([
            "Hra",
            "Země",
            "Rok",
            "Rodina",
        ]);
        await expect(page.locator("table.matrix td.value:visible")).toHaveCount(0);
        const name = gameRow(page, "Brown Box (prototyp #7, Sanders Associates) +předchůdci");
        await expect(name.locator("td.meta")).toHaveText(["USA", "1968", "Odyssey"]);
        expect(
            await name.locator("th.game a").evaluate((a) => a.scrollWidth - a.clientWidth),
        ).toBeLessThanOrEqual(0);

        // A mark picked in the legend has its games stand out in the list too
        await page
            .locator("#properties")
            .getByRole("button", { name: /cvakání/ })
            .tap();
        await expect(page.getByRole("status")).toContainText("zvýrazněno 8 z 59 her");
        await expect(gameRow(page, "Atari Pong")).toHaveClass(/dim/);
        await page.getByRole("button", { name: "Zrušit zvýraznění" }).tap();

        // The properties, as on a tablet
        await page.getByRole("button", { name: "Zobrazit vlastnosti" }).tap();
        await expect(page.locator("table.matrix thead th.property:visible")).toHaveCount(29);
        await expect(value(page, "Atari Pong", "Zvuk")).toBeVisible();
        await expectFit(page);
        await expectBox(page, 840);

        await page.getByRole("button", { name: "Skrýt vlastnosti" }).tap();
        await expect(page.locator("table.matrix td.value:visible")).toHaveCount(0);
        await expectFit(page);
    });
});

test("every value of the spreadsheet is abridged into marks", async ({ page }) => {
    await page.goto(PATH);
    // What a value is shown as when classify.ts can't read it, e.g. after it's reworded
    await expect(page.locator("table.matrix .lucide-circle-dashed")).toHaveCount(0);
    await expect(page.locator('td.value a[aria-label*="nezařazeno"]')).toHaveCount(0);

    await expect(value(page, "Atari Pong", "Zvuk")).toHaveAttribute("aria-label", "Zvuk: tóny: 3");
    await expect(value(page, "Atari Pong", "Ovládání")).toHaveAttribute(
        "aria-label",
        "Ovládání: ovládání přímo na přístroji, potenciometr, start hry mincí",
    );
    await expect(value(page, "Atari Pong", "Ovládání").locator("svg")).toHaveCount(3);
    await expect(value(page, "Atari Pong", "Počet hráčů")).toHaveText("2");
    // The colour of the value's cell in the spreadsheet
    await expect(value(page, "Atari Pong", "Technologie").locator("..")).toHaveAttribute(
        "style",
        /--stripe: ?#e327ff/,
    );
    // What goes by an abbreviation is lettered rather than drawn
    await expect(value(page, "Atari Pong", "Technologie").locator("svg")).toHaveCount(2);
    await expect(value(page, "Atari Pong", "Technologie")).toHaveAttribute(
        "aria-label",
        "Technologie: digitálně: čítače hodinových impulsů, logika TTL",
    );
});

test("what the marks leave out of a value is flagged", async ({ page }) => {
    await page.goto(PATH);
    // "Dle místa na pálce, 8 segmentů (…), s chybou"
    await expect(value(page, "Atari Pong", "Odraz od pálky")).toHaveAttribute(
        "aria-label",
        /podle místa dopadu na pálce \(s chybou či nefunkční\)/,
    );
    await expect(value(page, "Atari Pong", "Odraz od pálky").locator(".bug")).toBeVisible();
    // "Jen v rozšíření: 3 tóny (…)"
    await expect(value(page, "Tele-Tennis", "Zvuk").locator(".flags")).toHaveText("+");
    // "1 deska ?"
    await expect(value(page, "TV Tag", "Konstrukce").locator(".flags")).toHaveText("?");
    // An aside on a value isn't about the value: "Zvuk není. (Doplněk VM5 údajně měl zvuk…)"
    await expect(value(page, "Videomaster MK III.", "Zvuk")).toHaveAttribute(
        "aria-label",
        "Zvuk: není",
    );
});

test("a value says what its marks mean in a tooltip", async ({ page }) => {
    await openHydrated(page);
    const tooltip = page.getByRole("tooltip");
    const controls = value(page, "Atari Pong", "Ovládání");
    const meaning = "Ovládání: ovládání přímo na přístroji, potenciometr, start hry mincí";
    // Without scripts, the browser shows it
    await expect(controls).toHaveAttribute("title", meaning);

    // One tooltip for the value, whichever of its marks is pointed at
    await controls.locator(".mark").nth(1).hover();
    await expect(tooltip).toHaveText(meaning);
    await expect(controls).not.toHaveAttribute("title");
    await controls.locator(".mark").nth(2).hover();
    await expect(tooltip).toHaveText(meaning);
    await expect(controls.locator("[data-tip]")).toHaveCount(0);
    // ...with what the signs beside the marks say
    await value(page, "Atari Pong", "Odraz od pálky").locator(".bug").hover();
    await expect(tooltip).toHaveText(/^Odraz od pálky: .+ \(s chybou či nefunkční\)$/);
    await page.mouse.move(5, 5);
    await expect(tooltip).toBeHidden();

    // Also for a value reached by the keyboard
    await controls.focus();
    await page.keyboard.press("Tab");
    await expect(tooltip).toHaveText(/^Podání míče: automaticky, s prodlevou/);
    await page.keyboard.press("Escape");
    await expect(tooltip).toBeHidden();

    // The marks of the legend have their meaning written beside them
    await page.locator("#properties .entry .look").first().hover();
    await expect(page.locator("#properties .entry [data-tip]")).toHaveCount(0);
    await expect(tooltip).toBeHidden();

    // The tooltip gives way to the details of a value
    await controls.hover();
    await expect(tooltip).toBeVisible();
    await controls.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(tooltip).toBeHidden();
});

test("a value's details have the author's text, also of the game it refers to", async ({
    page,
}) => {
    await openHydrated(page);
    const details = page.getByRole("dialog");
    await expect(details).toBeHidden();

    // "(totéž)" stands for the value of the game before it in the spreadsheet
    const serve = value(page, "Il ping pong sulla tivù", "Podání míče");
    await expect(serve).toHaveAttribute(
        "aria-label",
        "Podání míče: tlačítko zviditelní skrytý míč na čáře",
    );
    await serve.click();
    await expect(details).toBeVisible();
    await expect(details.getByRole("link", { name: "Il ping pong sulla tivù" })).toHaveAttribute(
        "href",
        "/projects/tv-hry/games/il-ping-pong-sulla-tivu/",
    );
    await expect(details.locator("blockquote")).toHaveText([
        "(totéž)",
        /^Tlačítkem z čáry \(zviditelní míč až při kolizi se správnou čárou\)/,
    ]);
    await expect(details.getByRole("link", { name: "Tele-Tennis" })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(details).toBeHidden();

    // The details of another value replace the ones which are open
    await value(page, "Atari Pong", "Zvuk").click();
    await expect(details.locator("blockquote")).toHaveText(/^3 tóny digitálně/);
    await value(page, "Atari Pong", "Počet hráčů").click();
    await expect(details.locator("blockquote")).toHaveText("2");
});

test("the legend counts the games of each mark and highlights them in the table", async ({
    page,
}) => {
    await openHydrated(page);
    const sound = page.locator("#properties section", {
        has: page.getByRole("heading", { name: "Zvuk" }),
    });
    const clicks = sound.getByRole("button", { name: /cvakání/ });
    await expect(clicks).toContainText("8×");

    await clicks.click();
    await expect(clicks).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("status")).toContainText("zvýrazněno 8 z 59 her");
    await expect(page.locator("table.matrix tbody tr.dim")).toHaveCount(51);
    await expect(gameRow(page, "ping-o-tronic")).not.toHaveClass(/dim/);
    await expect(gameRow(page, "Atari Pong")).toHaveClass(/dim/);

    await page.getByRole("button", { name: "Zrušit zvýraznění" }).click();
    await expect(page.locator("table.matrix tbody tr.dim")).toHaveCount(0);
});
