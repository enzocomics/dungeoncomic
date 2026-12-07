"use client"
// LIBRARIES
import Icon, { icons } from "@/styles/icons"
import clsx from "clsx"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ComponentPropsWithoutRef } from "react"
import { DashboardNavTabLink } from "../nav-tab"
import type { getComic } from "@/lib/directus/get-comics"
import getComicPath from "@/ui/comic/functions/get-comic-path"
import { firstPathSegments, lastPathSegment } from "@/ui/comic/functions/get-path-segments"

export const ClientDashboardNavTab = ({
	comicPath,
	icon,
	iconOnly = false,
	iconRight = false,
	segments,
	...props
}: {
	comicPath?: Awaited<ReturnType<typeof getComicPath>>
	icon?: keyof typeof icons
	iconOnly?: boolean
	iconRight?: boolean
	segments?: number
} & ComponentPropsWithoutRef<typeof Link>) => {

	const pathname = usePathname()
	const isCurrent = pathname == props?.href
		// Allow subpages
		|| firstPathSegments(pathname, segments) === firstPathSegments(String(props?.href), segments)
		// TODO: this is super messy but currently works, please clean up somehow
		// Allow page & pages to still be current
		// i.e. `dungeoncomic.com/d/tutorial/edit/pages` or `dungeoncomic.com/d/tutorial/create/page`
		|| (
			(
				lastPathSegment(pathname, 2) === "page"
				|| lastPathSegment(pathname, 1) === "page"
			)
			&& lastPathSegment(String(props?.href), 1) === "pages"
		)
		// Allow create & edit to still be current 
		|| (
			lastPathSegment(pathname, 2) === "create"
			&& lastPathSegment(String(props?.href), 2) === "edit"
			&& lastPathSegment(pathname, 1) === lastPathSegment(String(props?.href), 1)
		)

	return <>
		<DashboardNavTabLink
			data-current={isCurrent ? true : undefined}
			{...props} >
			{icon && !iconRight &&
				<Icon name={icon} className={clsx(
					"size-4",
					"h-6",
				)} />
			}
			<span className={clsx(
				icon && !iconOnly && !iconRight && "ml-1.5",
				icon && !iconOnly && iconRight && "mr-1.5",
			)}>
				{props.children}
			</span>
			{icon && iconRight &&
				<Icon name={icon} className={clsx(
					"size-4",
				)} />
			}
		</DashboardNavTabLink>
	</>
}