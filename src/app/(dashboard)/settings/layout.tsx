import { PropsWithChildren } from "react"
import { verifySession } from "@/data/session"
import { redirect } from "next/navigation"
import DashboardRootLayoutUI from "@/ui/dashboard/layout"
import { connection } from "next/server"
import SettingsRootLayoutUI from "@/ui/settings/layout"

export const instant = false

export default async function SettingsLayout({
	children,
}: LayoutProps<"/settings">) {
	return <>
		<SettingsLayoutContent>
			{children}
		</SettingsLayoutContent>
	</>
}

async function SettingsLayoutContent({
	...props
}: {
} & PropsWithChildren) {
	await connection()
	const user = await verifySession()
	// Only show this route if the user is logged in
	if (user)
		return <SettingsRootLayoutUI>
			{props.children}
		</SettingsRootLayoutUI>
	else redirect("/login")
}
