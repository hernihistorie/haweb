import { expect, test, type Page } from "@playwright/test";

const WIDE = { width: 1440, height: 900 };
const NARROW = { width: 390, height: 844 };

// Wait for hydration, because the menu does not open before it
const openHydrated = (page: Page) => page.goto("/", { waitUntil: "networkidle" });

function nav(page: Page) {
    return page.getByRole("navigation", { name: "Hlavní menu" });
}

test.describe("wide screens", () => {
    test.use({ viewport: WIDE });

    test("the keyboard opens and closes a submenu", async ({ page }) => {
        await openHydrated(page);
        const toggle = nav(page).getByRole("button", { name: /O nás/ });
        const contacts = nav(page).getByRole("link", { name: "Kontakty" });

        await toggle.focus();
        await page.keyboard.press("Enter");
        await expect(toggle).toHaveAttribute("aria-expanded", "true");
        await expect(contacts).toBeVisible();

        await page.keyboard.press("Escape");
        await expect(contacts).toHaveCount(0);
        await expect(toggle).toBeFocused();
    });

    test("a click outside the menu closes a submenu", async ({ page }) => {
        await openHydrated(page);
        await nav(page)
            .getByRole("button", { name: /Projekty/ })
            .click();
        await expect(nav(page).getByRole("link", { name: "Naše projekty" })).toBeVisible();

        await page.locator("main").click({ position: { x: 10, y: 10 } });
        await expect(nav(page).getByRole("link", { name: "Naše projekty" })).toHaveCount(0);
    });

    test("the burger button is not visible", async ({ page }) => {
        await openHydrated(page);
        await expect(nav(page).getByRole("button", { name: "Menu" })).toBeHidden();
    });
});

test.describe("narrow screens", () => {
    test.use({ viewport: NARROW });

    test("the closed drawer is hidden", async ({ page }) => {
        await openHydrated(page);
        await expect(nav(page).getByRole("link", { name: "Novinky" })).toBeHidden();
    });

    test("the drawer has the submenus and the social media links", async ({ page }) => {
        await openHydrated(page);
        const burger = nav(page).getByRole("button", { name: "Menu" });
        await burger.click();
        await expect(burger).toHaveAttribute("aria-expanded", "true");
        await expect(nav(page).getByRole("link", { name: "Novinky" })).toBeVisible();
        await expect(nav(page).getByRole("link", { name: "YouTube" })).toBeVisible();

        await nav(page).getByRole("button", { name: /O nás/ }).click();
        await nav(page).getByRole("link", { name: "Kontakty" }).click();
        await expect(page).toHaveURL(/\/contact\/?$/);
        await expect(nav(page).getByRole("link", { name: "Novinky" })).toBeHidden();
    });

    test("Escape closes the drawer", async ({ page }) => {
        await openHydrated(page);
        const burger = nav(page).getByRole("button", { name: "Menu" });
        await burger.click();
        await expect(nav(page).getByRole("link", { name: "Novinky" })).toBeVisible();

        await page.keyboard.press("Escape");
        await expect(nav(page).getByRole("link", { name: "Novinky" })).toBeHidden();
        await expect(burger).toBeFocused();
    });

    test("Tab stays in the open drawer", async ({ page }) => {
        await openHydrated(page);
        const burger = nav(page).getByRole("button", { name: "Menu" });
        await burger.click();
        await burger.focus();

        await page.keyboard.press("Shift+Tab");
        await expect(nav(page).getByRole("link", { name: "Discord" })).toBeFocused();
        await page.keyboard.press("Tab");
        await expect(burger).toBeFocused();
    });

    test("the closed drawer does not show when the window becomes narrow", async ({ page }) => {
        await page.setViewportSize(WIDE);
        await openHydrated(page);
        await page.setViewportSize(NARROW);
        await page.waitForTimeout(100);
        // Read the style once, because a retry would wait until a slide finishes
        const visibility = await page
            .locator("#site-nav-panel")
            .evaluate((panel) => getComputedStyle(panel).visibility);
        expect(visibility).toBe("hidden");
    });

    test("the page does not scroll while the drawer is open", async ({ page }) => {
        await openHydrated(page);
        await nav(page).getByRole("button", { name: "Menu" }).click();
        await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
    });
});
