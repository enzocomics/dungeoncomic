
/**----------------------------------- */
// LIBRARIES
import Link from "next/link"
import { CloseButton, Popover, PopoverButton, PopoverPanel } from "@headlessui/react"

// FUNCTIONS
import clsx from "clsx"
// STYLES
import Icon, { icons } from "@/styles/icons"

// DATA
import { directusURL } from "@/data/env"
import { verifySession } from "@/data/session"
import { usePathname, useRouter } from "next/navigation"
import Image from "next/image"
import { AuthModalSchema, useGlobalContext } from "@/ui/platform/context"
import { ComponentPropsWithoutRef, SetStateAction } from "react"
import { AuthLink } from "@/components/auth"
import { getComic } from "@/lib/directus/get-comics"
import { useTranslations } from "next-intl"
import { LogoutButton } from "@/components/auth-client"
import StatusMessage from "@/components/status-message"
import { getSettings } from "@/lib/directus/get-settings"

export const ComicNavCloseButton = ({
	item,
	...props
}: {
	item: any
} & ComponentPropsWithoutRef<typeof Link>) => {
	return <CloseButton
		as={Link}
		href={item.href || ""}
		aria-current={item.current ? 'page' : undefined}
		className={clsx(
			props.className,
			"flex",
			"items-center",
			"px-5",
			"py-2",
			"text-sm",
			"hover:bg-platform-accent-500",
			"dark:hover:bg-platform-accent-700",
			"hover:text-white",
			"hover:duration-0",
			// Transition
			"transition-all",
			"ease-in-out",
			"duration-300",
			item.current ? [
				"text-white",
				"bg-platform-accent-400",
				"dark:bg-platform-accent-600/50",
				"hover:bg-platform-accent-700",
			] : [
				"hover:bg-platform-accent-100",
				"dark:hover:bg-white/5",
			],
		)}
	>
		{item.icon &&
			<Icon name={item.icon} className={clsx(
				"size-5",
				"mr-4",
			)} />
		}
		{item.name}
	</CloseButton>
}