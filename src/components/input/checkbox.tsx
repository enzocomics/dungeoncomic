"use client"
import * as Headless from '@headlessui/react'
import clsx from 'clsx'
import { RefObject, useState } from "react"

export function Checkbox({
	className,
	checked,
	indeterminate,
	onChange,
	ref,
	...props
}: {
	className?: string
	ref?: RefObject<null>
}
	& Omit<Headless.CheckboxProps, "as" | "className">) {
	// const [enabled, setEnabled] = useState(false)
	return <Headless.Checkbox
		data-slot="control"
		{...props}
		ref={ref}
		indeterminate={indeterminate}
		checked={checked}
		// defaultValue={enabled}
		// onChange={setEnabled}
		onChange={(e) => {
			// Toggle current state
			// setEnabled(current => !current)
			onChange?.(e)
		}}
		className={clsx(
			className,
			"group",
			"block",
			"size-4",
			"rounded",
			"border",
			"border-neutral-300",
			"bg-white",
			"dark:border-white/10",
			"dark:bg-white/5",
			"data-checked:border-platform-accent-500",
			"data-checked:bg-platform-accent-500",
			"data-indeterminate:bg-platform-accent-500",
		)}

	>
		<svg
			className={clsx(
				"pointer-events-none col-start-1 row-start-1 size-3.5 self-center justify-self-center stroke-white group-has-disabled:stroke-gray-950/25 dark:group-has-disabled:stroke-white/25"
			)}
			viewBox="0 0 14 14"
			fill="none"
		>
			<path
				className={clsx(
					"opacity-0 group-data-checked:opacity-100"
				)}
				d="M3 8L6 11L11 3.5"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				className={clsx(
					"opacity-0 group-data-indeterminate:opacity-100"
				)}
				d="M3 7H11"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	</Headless.Checkbox>
}