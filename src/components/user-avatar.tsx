import { directusURL } from "@/data/env"
import { verifySession } from "@/data/session"
import Icon from "@/styles/icons"
import clsx from "clsx"
import Image from "next/image"
import { ComponentPropsWithoutRef } from "react"

type ImageProps = Partial<ComponentPropsWithoutRef<typeof Image>>
type IconProps = Partial<ComponentPropsWithoutRef<typeof Icon>>
type UserAvatarProps = ImageProps | IconProps

export default function UserAvatar({
	session,
	...props
}: {
	session?: Awaited<ReturnType<typeof verifySession>>
} & UserAvatarProps) {
	return <>
		{session && session.avatar &&
			<Image
				{...(props as ImageProps)}
				src={`${directusURL}/assets/${session.avatar.filename_disk}`}
				alt={session.avatar.description || ""}
				width={session.avatar.width || "64"}
				height={session.avatar.height || "64"}
				className={
					clsx(
						"rounded-full",
						// Transition
						"transition-all",
						"ease-in-out",
						"duration-300",
						// Diff
						"opacity-100",
						"bg-platform-accent-700",
						"group-data-open:opacity-0",
						props.className
					)
				}
			/>
		}
		{(!session || (session && !session.avatar)) &&
			<Icon
				{...(props as IconProps)}
				name="skull" className={clsx(
					"p-1",
					"rounded-full",
					// Transition
					"transition-all",
					"ease-in-out",
					"duration-300",
					"group-hover:duration-0",
					// Diff
					"opacity-100",
					"text-white",
					"bg-platform-accent-700",
					"group-data-open:opacity-0",
					"group-data-open:rotate-45",
					props.className
				)} />
		}
	</>
}