import Link from "next/link";
import { Logo } from "./logo";
import { NavLink } from "./nav-link";

const BROWSE_LINKS = [
	{ href: "/", label: "Home" },
	{ href: "/search", label: "Search" },
	{ href: "/login", label: "Start tracking" },
] as const;

const APP_LINKS = [
	{ href: "/dashboard", label: "Dashboard" },
	{ href: "/dashboard/import", label: "Import" },
	{ href: "/dashboard/stats", label: "Stats" },
	{ href: "/dashboard/settings", label: "Settings" },
] as const;

const LINK_CLASS = "text-sm text-muted transition-colors duration-300 hover:text-foreground";
const BROWSE_LINK_CLASS = "text-sm transition-colors duration-300 hover:text-foreground";
const INACTIVE_LINK_CLASS = "text-muted";
const ACTIVE_LINK_CLASS = "font-medium text-foreground";
const HEADING_CLASS = "text-sm font-semibold uppercase tracking-widest text-foreground";

export function AppFooter() {
	return (
		<footer className="border-t border-border bg-elevated">
			<div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
				<div className="flex flex-col gap-3">
					<Logo />
					<p className="text-sm leading-relaxed text-muted">
						Your personal cinema archive. Track every movie, series, and episode — rate
						what you watch, keep notes on what mattered.
					</p>
				</div>
				<nav aria-label="Browse">
					<h2 className={HEADING_CLASS}>Browse</h2>
					<ul className="flex flex-col gap-2 pt-3">
						{BROWSE_LINKS.map((link) => (
							<li key={link.href}>
								<NavLink
									href={link.href}
									className={BROWSE_LINK_CLASS}
									activeClassName={ACTIVE_LINK_CLASS}
									inactiveClassName={INACTIVE_LINK_CLASS}
								>
									{link.label}
								</NavLink>
							</li>
						))}
					</ul>
				</nav>
				<nav aria-label="The app">
					<h2 className={HEADING_CLASS}>The app</h2>
					<ul className="grid grid-cols-2 gap-x-4 gap-y-2 pt-3">
						{APP_LINKS.map((link) => (
							<li key={link.href}>
								<Link href={link.href} className={LINK_CLASS}>
									{link.label}
								</Link>
							</li>
						))}
					</ul>
				</nav>
				<div>
					<h2 className={HEADING_CLASS}>Your library</h2>
					<p className="pt-3 text-sm leading-relaxed text-muted">
						Private by default. Sign in to start a library, or import the history you already
						keep elsewhere.
					</p>
					<ul className="flex flex-col gap-2 pt-3">
						<li>
							<Link href="/search" className={LINK_CLASS}>
								Find something to watch
							</Link>
						</li>
						<li>
							<Link href="/dashboard/import" className={LINK_CLASS}>
								Import from Letterboxd or Trakt
							</Link>
						</li>
						<li>
							<Link href="/dashboard/settings" className={LINK_CLASS}>
								Manage your public profile
							</Link>
						</li>
					</ul>
				</div>
			</div>
			<div className="border-t border-border py-6">
				<p className="text-center text-xs text-muted">
					© <span suppressHydrationWarning>{new Date().getFullYear()}</span> Cast n Cue. All
					rights reserved.
				</p>
			</div>
		</footer>
	);
}
