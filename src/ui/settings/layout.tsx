import { PropsWithChildren } from "react"
import { verifySession } from "@/data/session"
import { redirect } from "next/navigation"
import { getSettings } from "@/lib/directus/get-settings"
import { DashboardNav, DashboardSection } from "@/ui/dashboard/components/nav"
import { ClientDashboardNavTab } from "@/ui/dashboard/components/client/nav-tab"
import clsx from "clsx"

export default async function SettingsRootLayoutUI({
	children
}: {
	children: React.ReactNode
}) {
	const settings = await getSettings()
	const session = await verifySession()
	const userCanUpdateSettings = session?.permissions?.settings?.update?.access === "full"
	return <>
		<DashboardNav>
			<ClientDashboardNavTab icon="user" href="/settings/profile">
				Profile
			</ClientDashboardNavTab>
			<ClientDashboardNavTab icon="gear" href="/settings/account">
				Account
			</ClientDashboardNavTab>
			{userCanUpdateSettings &&
				<>
					<ClientDashboardNavTab className={clsx(
						"ml-auto"
					)} postTypeSlug={settings.comic_type_name_slug} href="/settings/content" icon="fileLines">Site Content</ClientDashboardNavTab>
					<ClientDashboardNavTab postTypeSlug={settings.comic_type_name_slug} href="/settings/theme" icon="paintbrush">Theme</ClientDashboardNavTab>
					<ClientDashboardNavTab postTypeSlug={settings.comic_type_name_slug} href="/settings/site" icon="gear">Site
						Settings</ClientDashboardNavTab>
				</>
			}
			{/* <ClientDashboardNavTab postTypeSlug={settings.comic_type_name_slug} href="/dashboard" icon="gaugeHigh">Dashboard</ClientDashboardNavTab>
			<ClientDashboardNavTab className={clsx(
				"ml-auto"
			)} postTypeSlug={settings.comic_type_name_slug} href="/dashboard/profile" icon="skull">Profile</ClientDashboardNavTab>
			<ClientDashboardNavTab postTypeSlug={settings.comic_type_name_slug} href="/dashboard/account" icon="user">Account</ClientDashboardNavTab> */}
		</DashboardNav >
		<DashboardSection>
			{children}
		</DashboardSection>
	</>
}