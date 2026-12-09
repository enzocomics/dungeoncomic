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
			"group",
			// "h-full",
			"relative",
		)}
	>
		<div className="relative">
			<span className={clsx()}>{relativeDate(new Date(time))}</span>
			<Badge color="black" className={clsx(
				"hidden!",
				"group-hover:inline-flex!",
				"absolute",
				// "bottom-full",
				"left-1/2",
				"top-1/2",
				"-translate-1/2",
				"drop-shadow-md",
				"drop-shadow-black/40",
			)}>{detailedDate(new Date(time))}</Badge>
		</div>
	</time>
}