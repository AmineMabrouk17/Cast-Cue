import test from "node:test";
import assert from "node:assert/strict";
import { isActiveLink } from "../src/lib/navigation.ts";

test("Home is active only on /", () => {
	assert.equal(isActiveLink("/", "/"), true);
	for (const pathname of [
		"/search",
		"/media/movie/27205",
		"/media/series/1396",
		"/media/episode/1396/1/1",
		"/dashboard",
		"/dashboard/library",
		"/dashboard/settings",
	]) {
		assert.equal(
			isActiveLink("/", pathname),
			false,
			`Home must not be active on ${pathname}`,
		);
	}
});

test("section links stay active inside their own section", () => {
	assert.equal(isActiveLink("/search", "/search"), true);
	assert.equal(isActiveLink("/dashboard/library", "/dashboard/library"), true);
	assert.equal(isActiveLink("/dashboard/library", "/dashboard/library/123"), true);
});

test("Dashboard does not light up for its child pages", () => {
	assert.equal(isActiveLink("/dashboard", "/dashboard"), true);
	assert.equal(isActiveLink("/dashboard", "/dashboard/library"), false);
	assert.equal(isActiveLink("/dashboard", "/dashboard/notes"), false);
});

/**
 * Regression guard for the reported bug: the Home route used to redirect a
 * signed-in session to /dashboard, so clicking Home never landed on "/" and
 * never showed the active state. The landing page must render for everyone.
 */
test("Home does not redirect signed-in users away from /", async () => {
	const { readFile } = await import("node:fs/promises");
	const source = await readFile(
		new URL("../src/app/page.tsx", import.meta.url),
		"utf8",
	);
	assert.doesNotMatch(
		source,
		/\bredirect\s*\(/,
		"src/app/page.tsx must not redirect; Home always renders on /",
	);
	assert.doesNotMatch(
		source,
		/\bgetServerSession\s*\(/,
		"src/app/page.tsx must not branch on the session; Home works logged in or out",
	);
});

