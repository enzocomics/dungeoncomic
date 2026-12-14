"use client"
import { detailedDate, relativeDate } from "@/lib/dayjs"
import clsx from "clsx"
import { ComponentPropsWithoutRef } from "react"
import { Badge } from "./badge"

export function Time({
	time,
	...props
}: {
	time: string
} & ComponentPropsWithoutRef<"time">) {
	return <time {...props}
		dateTime={new Date(time).toISOString()}
		// title={detailedDate(new Date(time))}
		className={clsx(
			props.className,
			"group/time",
			// "h-full",
			"relative",
		)}
	>
		<div className="relative">
			<span className={clsx()}>{relativeDate(new Date(time))}</span>
			<Badge color="black" className={clsx(
				"opacity-0",
				"group-hover/time:opacity-100",
				"group-hover/time:duration-0",
				"transition-opacity",
				"duration-300",
				"ease-in-out",
				"absolute",
				// "bottom-full",
				"left-1/2",
				"bottom-full",
				"-translate-x-1/2",
				"drop-shadow-md",
				"drop-shadow-black/40",
				"mb-2",
				// Arrow
				"before:absolute",
				"before:z-10",
				"before:left-1/2",
				"before:-translate-x-1/2",
				"before:top-full",

				"before:h-0 before:w-0",
				"before:border-l-7 before:border-r-7",
				"before:border-t-7",
				"before:border-l-transparent before:border-r-transparent",
				"before:border-t-black",
				// "before:rotate-180"
			)}>{detailedDate(new Date(time))}</Badge>
		</div>
	</time >
}