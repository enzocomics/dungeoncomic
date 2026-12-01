/**----------------------------------- */
// LIBRARIES
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
// COMPONENTS
import DashboardHomePageUI from "@/ui/dashboard/pages/home"
import { Suspense } from "react"
import ProfilePageUI from "@/ui/dashboard/pages/profile"
import { connection } from "next/server"
import { redirect } from "next/navigation"
// export const instant = false

/**-----------------------------------
 * Dasboard PAGE ROUTE
 */
export default async function SettingsPage() {
	redirect("/settings/profile")
	// await connection()
	// return <Suspense><ProfilePageUI /></Suspense>
}

/** ------------------------------------------------ **
 * Page Metadata
 * - Will override the global site metadata
 * - Can use the same page parameters
 ** ------------------------------------------------ **/
export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations("auth")
	return {
		title: t("pages.dashboard.title"),
	}
}