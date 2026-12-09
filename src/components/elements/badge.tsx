import { TailwindColors } from "@/lib/directus/schema";
import clsx from "clsx";
import { ComponentPropsWithoutRef } from "react";

export function Badge({
	className,
	color = "red",
	...props
}: {
	className?: string
	color?: "neutral" | "red" | "green" | "blue" | "black" | string
	// | TailwindColors
} & ComponentPropsWithoutRef<"span">) {

	let tailwindClasses = [
		color == "black" && [
			"bg-black",
			"text-white",
			"inset-ring-black",
		],
		color == "blue" && [
			"bg-blue-50",
			"text-blue-600",
			"inset-ring-blue-500/10",
			"dark:text-blue-400",
			"dark:bg-blue-400/10",
			"dark:inset-ring-blue-400/20",
		],
		color == "green" && [
			"bg-green-50",
			"text-green-600",
			"inset-ring-green-500/10",
			"dark:text-green-400",
			"dark:bg-green-400/10",
			"dark:inset-ring-green-400/20",
		],
		color == "neutral" && [
			"bg-neutral-50",
			"text-neutral-600",
			"inset-ring-neutral-500/10",
			"dark:text-neutral-400",
			"dark:bg-neutral-400/10",
			"dark:inset-ring-neutral-400/20",
		],
		color == "red" && [
			"bg-red-50",
			"text-red-600",
			"inset-ring-red-500/10",
			"dark:text-red-400",
			"dark:bg-red-400/10",
			"dark:inset-ring-red-400/20",
		],
		color == "yellow" && [
			"bg-yellow-50",
			"text-yellow-600",
			"inset-ring-yellow-500/10",
			"dark:text-yellow-400",
			"dark:bg-yellow-400/10",
			"dark:inset-ring-yellow-400/20",
		]
	]

	return <span
		{...props}
		className={clsx(
			className,
			tailwindClasses,
			"inline-flex",
			"items-center",
			"rounded-md",
			"px-2",
			"py-1",
			"text-xs",
			"font-medium",
			"inset-ring",
		)}
	>
		{props.children}
	</span>
}