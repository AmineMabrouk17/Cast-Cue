"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { isActiveLink } from "@/lib/navigation";

type NavLinkProps = {
	href: string;
	children: ReactNode;
	className?: string;
	activeClassName?: string;
	inactiveClassName?: string;
	onClick?: () => void;
};

/**
 * A link that reports whether it points at the current page.
 *
 * The header, mobile menu, and footer all render through this component, so
 * `aria-current="page"` and the active styling cannot drift apart. It takes
 * only strings so a server component (the footer) can use it too.
 */
export function NavLink({
	href,
	children,
	className,
	activeClassName,
	inactiveClassName,
	onClick,
}: NavLinkProps) {
	const pathname = usePathname();
	const active = isActiveLink(href, pathname);
	const stateClassName = active ? activeClassName : inactiveClassName;

	return (
		<Link
			href={href}
			aria-current={active ? "page" : undefined}
			className={[className, stateClassName].filter(Boolean).join(" ")}
			onClick={onClick}
		>
			{children}
		</Link>
	);
}
