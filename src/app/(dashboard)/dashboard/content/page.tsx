import { verifySession } from "@/data/session"
import ContentPageUI from "@/ui/dashboard/pages/content"

import { notFound } from "next/navigation"
import { connection } from "next/server"

export const instant = false

export default async function Page() {
	await connection()
	const session = await verifySession()
	const userCanUpdateSettings = session?.permissions?.settings?.update?.access === "full"
	if (userCanUpdateSettings)
		return <ContentPageUI />
	else
		notFound()
}