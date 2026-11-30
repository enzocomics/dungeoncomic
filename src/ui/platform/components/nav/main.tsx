/**----------------------------------- */
// LIBRARIES

// FUNCTIONS
import clsx from "clsx"
// STYLES


// DATA

import { verifySession } from "@/data/session"


import { ComponentPropsWithoutRef } from "react"

import { getComic } from "@/lib/directus/get-comics"
import StatusMessage from "@/components/status-message"
import { getSettings } from "@/lib/directus/get-settings"
import MainMenu from "@/ui/platform/components/nav/client/menu-main"
import NavMenu from "@/ui/platform/components/nav/client/nav-wrapper"
import AccountMenu from "@/ui/platform/components/nav/client/menu-account"
/*
	TODO:
	- Make this page NOT a client component
	- Make NavMenu a client component and move to its own, where it can use Pathname by itself
	- MainMenu has to be a client component too, but it can be called from here as well, and be a child of NavMenu
	- Once this component is no longer a client component, we can just fetch the data we need (session, settings, etc) instead of prop drilling 
*/
export default async function MainNav({
	// session,
	menu = false,
	comic,
	children,
	// settings
}: {
	// session?: Awaited<ReturnType<typeof verifySession>>
	menu?: boolean
	comic?: Awaited<ReturnType<typeof getComic>>
	children?: React.ReactNode
	// settings: Awaited<ReturnType<typeof getSettings>>
}) {
	const session = await verifySession()
	const settings = await getSettings()

	// RENDER NAV MENU
	return <>
		<SiteHeader>
			<StatusMessage />
			<NavMenu comic={comic} settings={settings}>
				<MainMenu settings={settings} menu={true} />
				{/* COMIC PAGE TITLE/LOGO */}
				<div className={clsx(
					"h-full",
					"w-full",
					"flex",
					"mx-auto",
					"justify-center",
					comic?.logo ? [
						"items-center"
					] : [
						"items-start",
					],
				)}>
					{children}
				</div>
				<AccountMenu session={session} settings={settings} />
			</NavMenu>
		</SiteHeader>
	</>
}

/**----------------------------------- */
function SiteHeader(props: ComponentPropsWithoutRef<"header">) {
	return <header className={clsx(
		// Structure
		"sticky!",
		"z-50",
		"top-0",
	)}>
		{props.children}
	</header>
}

/**-----------------------------------
 * NAVIGATION LAYOUT
 * ---
 * - Main Navigation Popover Menu
 * - User/Account Popover Menu
 * 
 * */