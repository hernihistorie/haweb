import { readFileSync } from "fs";
import { expect, test } from "@playwright/test";
import file from "../../data/nas-files/bulanci/versions/bulanci_v1.82.exe.json" with { type: "json" };

/**
 * The files are on the NAS; the tests get a small stand-in for one of them from
 * tests/fixtures/coruscant (see playwright.config.ts)
 */
const URL = "/download/bulanci/versions/bulanci_v1.82.exe";
const { blake3 } = file;
const standIn = readFileSync(
    `tests/fixtures/coruscant/blobs/blake3/${blake3.slice(0, 2)}/${blake3}`,
);

test("a file downloads under the last part of its name", async ({ request }) => {
    const response = await request.get(URL);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-disposition"]).toContain(
        "filename*=UTF-8''bulanci_v1.82.exe",
    );
    expect(response.headers()["content-type"]).toBe(
        "application/vnd.microsoft.portable-executable",
    );
    expect(await response.body()).toEqual(standIn);
});

test("a file supports Range requests", async ({ request }) => {
    const response = await request.get(URL, { headers: { Range: "bytes=0-9" } });
    expect(response.status()).toBe(206);
    expect(response.headers()["content-range"]).toBe(`bytes 0-9/${standIn.length}`);
    expect(await response.body()).toEqual(standIn.subarray(0, 10));
});

test("only the files in the list download", async ({ request }) => {
    for (const url of [
        "/download/bulanci/versions/bulanci_v9.99.exe",
        "/download/bulanci/versions",
        `/download/blobs/blake3/${blake3.slice(0, 2)}/${blake3}`,
        "/download/bulanci/versions/..%2f..%2f..%2fpackage.json",
    ]) {
        expect((await request.get(url)).status(), url).toBe(404);
    }
});

test("the Play page links to the original versions", async ({ page }) => {
    // The player isn't part of the website (nginx serves it in production)
    await page.route("**/play/bulanci/**", (route) =>
        route.fulfill({ contentType: "text/html", body: "<title>player</title>" }),
    );
    await page.goto("/projects/bulanci/play/");
    const link = page.getByRole("link", { name: /Stáhnout verzi 1\.82/ });
    await expect(link).toHaveAttribute("href", URL);
    await expect(link).toContainText("21.4 MiB");
    const [download] = await Promise.all([page.waitForEvent("download"), link.click()]);
    expect(download.suggestedFilename()).toBe("bulanci_v1.82.exe");
});
