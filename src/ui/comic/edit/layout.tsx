import { ComponentPropsWithoutRef, PropsWithChildren } from "react"
import { verifySession } from "@/data/session"
import { redirect } from "next/navigation"
import { DashboardNav, DashboardSection } from "@/ui/dashboard/components/nav"
import { ClientComicSettingsNavTab, ClientDashboardNavTab } from "@/ui/dashboard/components/client/nav-tab"
import type { getComic } from "@/lib/directus/get-comics"
import getComicPath from "@/ui/comic/functions/get-comic-path"
import clsx from "clsx"
import { getSettings } from "@/lib/directus/get-settings"


export default async function ComicSettingsLayout({
	comic,
	...props }: {
		comic: Awaited<ReturnType<typeof getComic>>
	} & PropsWithChildren) {

	const comicPath = await getComicPath(comic)
	const settings = await getSettings()
	let segments
	switch (settings.routing_mode) {
		case "single-single": {
			segments = 2
		} break
		case "single-multiple": {
			segments = 3
		} break
		case "multiple-multiple": {
			segments = 4
		} break
	}

	return <>
		<DashboardNav>
			<ClientComicSettingsNavTab
				icon="anglesLeft"
				// iconOnly={true}
				href={`/dashboard`}
				title="Return to Dashboard"
				className={clsx(
					"bg-override-accent-500",
					"text-white",
					"hover:bg-override-accent-700!",
				)}
				segments={segments}
			><span className={clsx(
				// "sr-only"
			)}>Dashboard</span></ClientComicSettingsNavTab>
			<ClientComicSettingsNavTab
				icon="fileLines"
				comicPath={comicPath}
				href={`${comicPath}/edit/pages`}
				segments={segments}
			>
				Pages
			</ClientComicSettingsNavTab>
			<ClientComicSettingsNavTab
				comicPath={comicPath}
				href={`${comicPath}/edit/content`}
				icon="fileLines"
				segments={segments}
			>
				Content
			</ClientComicSettingsNavTab>
			<ClientComicSettingsNavTab
				comicPath={comicPath}
				href={`${comicPath}/edit/theme`}
				icon="paintbrush"
				segments={segments}
			>
				Theme
			</ClientComicSettingsNavTab>
			<ClientComicSettingsNavTab
				icon="gear"
				comicPath={comicPath}
				href={`${comicPath}/edit/settings`}
				segments={segments}
			>
				Settings
			</ClientComicSettingsNavTab>
		</DashboardNav>
		<DashboardSection>
			{props.children}
		</DashboardSection>
	</>
}

