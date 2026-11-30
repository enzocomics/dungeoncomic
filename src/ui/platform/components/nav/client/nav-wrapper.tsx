"use client"
/**----------------------------------- */
// LIBRARIES
import Link from "next/link"
import { CloseButton, Popover, PopoverButton, PopoverPanel } from "@headlessui/react"
import { useTheme } from "@teispace/next-themes"
// FUNCTIONS
import clsx from "clsx"
// STYLES
import Icon, { icons } from "@/styles/icons"
import Seal from "@/styles/seal"
// DATA
import { directusURL } from "@/data/env"
import { verifySession } from "@/data/session"
import { usePathname, useRouter } from "next/navigation"
import Image from "next/image"
import { AuthModalSchema, useGlobalContext } from "@/ui/platform/context"
import { Component, ComponentPropsWithoutRef, SetStateAction } from "react"
import { AuthLink } from "@/components/auth"
import type { getComic } from "@/lib/directus/get-comics"
import { useTranslations } from "next-intl"
import { LogoutButton } from "@/components/auth-client"
import StatusMessage from "@/components/status-message"
import type { getSettings } from "@/lib/directus/get-settings"



export default function NavMenu({
	comic,
	settings,
	...props }: {
		comic?: Awaited<ReturnType<typeof getComic>>
		settings: Awaited<ReturnType<typeof getSettings>>
	} & ComponentPropsWithoutRef<"nav">) {

	const pathname = usePathname()
	const hasLogo = !!(comic?.logo)
	const hasBanner = !!(comic?.banner)
	const routingMode = settings.routing_mode
	const comicPostTypeSlug = settings.comic_type_name_slug

	let isLandingPage = false
	if (routingMode === "single-single") {
		isLandingPage = !!(pathname === `/`)
	}
	if (routingMode === "single-multiple") {
		isLandingPage = !!(pathname === `/${comic?.slug}`)
	}
	if (routingMode === "multiple-multiple") {
		isLandingPage = !!(pathname === `/${comicPostTypeSlug}/${comic?.slug}`)
	}


	return <nav
		className={clsx(
			// Position
			"mx-auto",
			"min-w-xs",
			"max-w-6xl",
			// "mx-auto",
			"w-full",
			// Spacing
			"md:py-4",
			"md:px-6",
			// Functionality
			"pointer-events-none",
			"relative",
			"grid",
			"justify-between",
			// "items-center",
			"overflow-x-clip",
			"md:overflow-x-visible",
			"grid-cols-[72px_minmax(0,1fr)_72px]",
			"md:grid-cols-[128px_minmax(0,1fr)_128px]",

			// Logo
			comic?.logo && "h-20",
			comic?.logo && !comic?.banner ? [
				// Logo + NO banner
				"md:h-20",
			] : [
				// Logo + Banner
				"h-20",
				"md:h-27",
			],

			// COSMETIC "FILL" BAR
			comic && !isLandingPage && [
				"after:pointer-events-none",
				"after:absolute",
				"after:-z-10",
				"after:top-0",
				"after:left-1/2",
				"after:-translate-x-1/2",
				"after:md:top-4",
				"after:w-[calc(200vw)]",
				"after:md:w-[calc(100%-48px)]",
				"after:md:rounded",
				"after:left-1/2",
				"after:-translate-x-1/2",
				"after:h-13",
				hasLogo ? [
					"after:bg-transparent",
				] : [
					// "after:translate-y-3.5",
					// "after:md:translate-y-0",
					// "md:translate-y-",
					"after:bg-neutral-800/80",
					"dark:after:bg-neutral-900/90",
					// "after:backdrop-blur-xs",
					"after:border-b-6",
					"after:border-platform-accent-900",
				]
			],
		)}
	>
		{props.children}
	</nav>
}