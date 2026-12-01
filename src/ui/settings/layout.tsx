
import { verifySession } from "@/data/session"
import { DashboardNav, DashboardSection } from "@/ui/dashboard/components/nav"
import { ClientDashboardNavTab } from "@/ui/dashboard/components/client/nav-tab"
import clsx from "clsx"
import { accountMenuNavigation } from "../platform/components/data/account-menu-links"
import Icon from "@/styles/icons"

export default async function SettingsRootLayoutUI({
	children
}: {
	children: React.ReactNode
}) {
	const session = await verifySession()
	return <>
		<DashboardNav>
			{session && accountMenuNavigation(session)?.map((item, index) => {
				if (item && item.href)
					return <ClientDashboardNavTab key={index} href={item.href} className={clsx(
						item.name == "Content" && "ml-auto",
					)}>
						{item.icon &&
							<Icon name={item.icon} className={clsx(
								"size-4",
								"mr-2",
								"text-current/50",
							)} />
						}
						{item.name}
					</ClientDashboardNavTab>
			}
			)}
		</DashboardNav >
		<DashboardSection>
			{children}
		</DashboardSection>
	</>
}