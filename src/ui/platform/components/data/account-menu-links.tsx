export type AccountMenuNavItems = (
	false
	| {
		icon?: keyof typeof icons
		name?: string
		type?: "spacer" | "category"
		href?: string
		modal?: string
	}
)[] | [] | null | undefined


import { verifySession } from "@/data/session"
import { icons } from "@/styles/icons"

export const accountMenuNavigation = (
	session: Awaited<ReturnType<typeof verifySession>>
): AccountMenuNavItems => {
	const userCanUpdateSettings = session?.permissions?.settings?.update?.access === "full"
	return session && [
		// { name: "View Profile", icon: "user", href: `/${settings.user_type_name_slug}/${session.username}` },
		{ type: "spacer", },
		{ name: "User Settings", type: "category", },
		{ name: "Edit Profile", icon: "userPen", href: "/settings/profile" },
		{ name: "Account Settings", icon: "userGear", href: "/settings/account" },
		{ type: "spacer", },

		userCanUpdateSettings && { name: "Site Administration", type: "category", },
		userCanUpdateSettings && { name: "Content", icon: "fileLines", href: "/settings/content" },
		userCanUpdateSettings && { name: "Theme", icon: "paintbrush", href: "/settings/theme" },
		userCanUpdateSettings && { name: "Settings", icon: "gear", href: "/settings/site" },
		userCanUpdateSettings && { type: "spacer", href: "" },
	] satisfies AccountMenuNavItems
}

export const accountMenuAuthNav = [
	{ name: "Login", icon: "rightToBracket", href: "/login", modal: "login" },
	{ name: "Sign up", icon: "userPlus", href: "/register", modal: "register" },
]
