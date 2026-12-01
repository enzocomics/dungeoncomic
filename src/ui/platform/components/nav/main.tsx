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

/**-----------------------------------
 * NAVIGATION LAYOUT
 * 
 * */
export default async function MainNav({
	comic,
	children,
}: {
	comic?: Awaited<ReturnType<typeof getComic>>
	children?: React.ReactNode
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
