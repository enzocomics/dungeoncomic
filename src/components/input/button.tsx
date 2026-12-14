
import { ComponentPropsWithoutRef, ComponentPropsWithRef } from "react"
import Link from "next/link"
import { Button } from "@headlessui/react"
import clsx from "clsx"
import Icon, { icons } from "@/styles/icons"

export function SmallComicButton({
	className,
	color,
	icon,
	...props
}: ComponentPropsWithoutRef<"button"> & {
	icon?: { name: keyof typeof icons, position: "left" | "right" }
}) {

	return <Button
		{...props}
		className={
			clsx(
				className,
				// Functionality
				"cursor-pointer",
				// Structure
				"flex",
				"flex-row",
				"gap-x-1.5",
				// Spacing
				"py-1",
				icon?.position == "left" && [
					"pl-1",
					"pr-2",
				],
				icon?.position == "right" && [
					"pl-2",
					"pr-1",
				],
				!icon && "px-2",
				// Appearance
				"rounded-sm",
				"border-y-2",
				"font-platform-labels",
				// States
				"hover:duration-0",
				"active:translate-px",
				// Transition
				"transition-all",
				"ease-in-out",
				"duration-300",
				// Colors
				"text-white",
				color == "red" && [
					"bg-red-500",
					"border-t-red-400",
					"border-b-red-600",
					"hover:bg-red-600",
					"hover:border-t-red-500",
					"hover:border-b-red-700",
				],
				color == "green" && [
					"bg-green-500",
					"border-t-green-400",
					"border-b-green-600",
					"hover:bg-green-600",
					"hover:border-t-green-500",
					"hover:border-b-green-700",
				],
				color == "orange" && [
					"bg-orange-500",
					"border-t-orange-400",
					"border-b-orange-600",
					"hover:bg-orange-600",
					"hover:border-t-orange-500",
					"hover:border-b-orange-700",
				],
				!color && [
					"bg-platform-accent-500",
					"border-t-platform-accent-400",
					"border-b-platform-accent-600",
					"hover:bg-platform-accent-600",
					"hover:border-t-platform-accent-500",
					"hover:border-b-platform-accent-700",
				]
			)
		}
	>
		{icon &&
			<Icon name={icon.name} className={
				clsx(
					icon.position == "left" && [
						"order-first",
					],
					icon.position == "right" && [
						"order-last",
					],
					"size-4",
					"lg:size-5",
				)
			} />
		}
		<span className={
			clsx(
				"order-1"
			)
		}>
			{props.children}
		</span>
	</Button>

}

export function ComicButton({
	className,
	disabled,
	visited = false,
	...props }:
	| ({
		as?: "button",
		disabled?: boolean,
		visited?: boolean
	} & ComponentPropsWithRef<"button">)
	| ({
		as?: "link",
		disabled?: boolean,
		visited?: boolean
	} & ComponentPropsWithRef<typeof Link>)
) {
	const classes = clsx(
		className,

		"p-4",
		"w-full",
		"flex",
		"items-center",
		"justify-center",
		"rounded-sm",
		"text-white",
		"text-base",
		"lg:text-lg",
		"font-platform-labels",
		"font-semibold",
		// "border-y-2",
		// "border-t-white/40",
		// "border-b-black/20",
		disabled ? [
			"cursor-not-allowed",
			"bg-neutral-500",
			"opacity-20",
		] : [
			"cursor-pointer",
			// Appearance
			"bg-platform-accent-600",
			visited && "visited:bg-platform-accent-400",
			// States
			"hover:duration-0",
			"hover:bg-platform-accent-700",
			"active:translate-px",
			"active:bg-platform-accent-900",
			// Transition
			"transition-all",
			"ease-in-out",
			"duration-300",
			// Outline
			"outline-transparent",
			"focus:outline-4",
			"focus:outline-offset-4",
			"focus:outline-platform-accent-500",
		]
	)

	// logic here that returns Button or Link conditionally

	if (props.as === "link") {
		const { as, ...linkProps } = props
		return <Link className={classes} {...linkProps}>
			{linkProps.children}
		</Link>
	}
	if (props.as === "button") {
		const { as, ...buttonProps } = props
		return <Button {...buttonProps} className={classes}>
			{props.children}
		</Button>
	}
}

export function PlatformButton({
	className,
	...props
}: ComponentPropsWithoutRef<"button">) {
	return <Button
		{...props}
		className={clsx(
			className,
			// Spacing
			"py-1",
			// Appearance
			"rounded",
			// Colours
			"border-y-2",
			"border-t-white/40",
			"border-b-black/20",
			"border-t-platform-accent-300",
			// Text
			"text-white",
			"text-base",
			"font-platform-labels",
			// States
			props.disabled ? [
				"cursor-not-allowed",
				"bg-neutral-500",
				"opacity-20",
			] : [
				"cursor-pointer",
				// Appearance
				"bg-platform-accent-500",
				"visited:bg-neutral-500",
				// States
				"hover:duration-0",
				"hover:bg-platform-accent-700",
				"active:translate-px",
				"active:bg-platform-accent-900",
				// Transition
				"transition-all",
				"ease-in-out",
				"duration-300",
				// Outline
				"outline-transparent",
				"focus:outline-4",
				"focus:outline-offset-4",
				"focus:outline-platform-accent-500",
			]
		)}
	>
		{props.children}
	</Button>
}