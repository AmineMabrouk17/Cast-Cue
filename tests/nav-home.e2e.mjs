/**
 * Home-link regression check, run against a deployment:
 *
 *   BASE_URL=https://cast-cue.cast-cue.workers.dev node tests/nav-home.e2e.mjs
 *
 * Asserts that clicking Home from /search and from a media page lands on "/"
 * through client-side routing, that Home carries aria-current="page" only on
 * "/", and that the footer Browse copy behaves the same.
 *
 * Set SESSION_COOKIE (a full `name=value` pair) to exercise the logged-in
 * case, where "/" used to redirect to /dashboard.
 */
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { chromium } from "playwright";

const baseUrl = process.env.BASE_URL;
if (!baseUrl) {
	console.error("Set BASE_URL to the app origin, e.g. https://cast-cue.cast-cue.workers.dev");
	process.exit(2);
}

const origin = new URL(baseUrl).origin;
const sessionCookie = process.env.SESSION_COOKIE;
const executablePath =
	process.env.CHROMIUM_PATH ??
	"/root/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome";
const browser = await chromium.launch(
	existsSync(executablePath) ? { executablePath } : {},
);
const failures = [];

async function check(name, run) {
	try {
		await run();
		console.log(`PASS ${name}`);
	} catch (error) {
		failures.push(name);
		console.error(`FAIL ${name}: ${error.message}`);
	}
}

async function open(page, path) {
	await page.goto(`${origin}${path}`, {
		waitUntil: "domcontentloaded",
		timeout: 90000,
	});
	await page.locator('nav[aria-label="Primary"]').waitFor({
		state: "attached",
		timeout: 90000,
	});
}

async function newPage(viewport = { width: 1280, height: 720 }) {
	const context = await browser.newContext({ viewport });
	if (sessionCookie) {
		const [name, ...rest] = sessionCookie.split("=");
		await context.addCookies([
			{ name, value: rest.join("="), url: origin, httpOnly: true, sameSite: "Lax" },
		]);
	}
	return context.newPage();
}

const page = await newPage();

for (const start of ["/search", "/media/movie/27205"]) {
	await check(`header Home from ${start}`, async () => {
		await open(page, start);
		assert.equal(
			await page
				.locator('nav[aria-label="Primary"] a:has-text("Home")')
				.first()
				.getAttribute("aria-current"),
			null,
		);

		// Marker survives only when navigation stays client-side.
		await page.evaluate(() => {
			window.__navMarker = "kept";
		});
		await page.click('nav[aria-label="Primary"] a:has-text("Home")');
		await page.waitForURL(`${origin}/`, { timeout: 90000 });
		await page.waitForTimeout(500);

		assert.equal(new URL(page.url()).pathname, "/");
		assert.equal(await page.evaluate(() => window.__navMarker), "kept");
		assert.equal(
			await page
				.locator('nav[aria-label="Primary"] a:has-text("Home")')
				.first()
				.getAttribute("aria-current"),
			"page",
		);
	});
}

await check("footer Browse Home state", async () => {
	await open(page, "/search");
	assert.equal(
		await page
			.locator('nav[aria-label="Browse"] a:has-text("Home")')
			.first()
			.getAttribute("aria-current"),
		null,
	);

	await page.click('nav[aria-label="Browse"] a:has-text("Home")');
	await page.waitForURL(`${origin}/`, { timeout: 90000 });
	await page.waitForTimeout(500);
	assert.equal(new URL(page.url()).pathname, "/");
	assert.equal(
		await page
			.locator('nav[aria-label="Browse"] a:has-text("Home")')
			.first()
			.getAttribute("aria-current"),
		"page",
	);
});

await check("mobile menu Home from /search", async () => {
	const mobile = await newPage({ width: 390, height: 844 });
	await open(mobile, "/search");
	await mobile.getByRole("button", { name: "Open menu" }).click();
	const menuHome = mobile
		.locator('nav[aria-label="Mobile"] a:has-text("Home")')
		.first();
	assert.equal(await menuHome.getAttribute("aria-current"), null);

	await menuHome.click();
	await mobile.waitForURL(`${origin}/`, { timeout: 90000 });
	await mobile.waitForTimeout(500);
	assert.equal(new URL(mobile.url()).pathname, "/");
	await mobile.getByRole("button", { name: "Open menu" }).click();
	assert.equal(
		await mobile
			.locator('nav[aria-label="Mobile"] a:has-text("Home")')
			.first()
			.getAttribute("aria-current"),
		"page",
	);
	await mobile.context().close();
});

await browser.close();

if (failures.length > 0) {
	console.error(`\n${failures.length} check(s) failed.`);
	process.exit(1);
}
console.log("\nAll Home navigation checks passed.");
