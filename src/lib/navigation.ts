/**
 * Whether a navigation link points at the current page.
 *
 * Top-level links such as Home ("/") and Dashboard ("/dashboard") only match
 * exactly, so Dashboard is not highlighted while browsing Library or Notes.
 */
export function isActiveLink(href: string, pathname: string): boolean {
	if (href === "/" || href === "/dashboard") return pathname === href;
	return pathname === href || pathname.startsWith(`${href}/`);
}
