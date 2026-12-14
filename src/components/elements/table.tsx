import clsx from "clsx"
import { ComponentPropsWithoutRef } from "react"


export const TableWrapper = (
	props: ComponentPropsWithoutRef<"div">
) => {
	return <div
		{...props}
		className={clsx(
			props.className,
			"group/table",
			"relative",
			"bg-neutral-100",
			"dark:bg-white/5",
			"border-2",
			"border-neutral-200",
			"dark:border-white/10",
			"p-px",
			"rounded"
		)}
	>
		{props.children}
	</div>
}; export const Table = (
	props: ComponentPropsWithoutRef<"div">
) => {
	return <div
		{...props}
		className={clsx(
			props.className,
			"table",
			"border-collapse",
			"w-full",
			"font-platform-labels",
			"text-sm"
		)}
	>
		{props.children}
	</div>
};
export const TableHeaderGroup = (
	props: ComponentPropsWithoutRef<"div">
) => {
	return <div
		{...props}
		className={clsx(
			props.className,
			"table-header-group",
			"font-semibold",
			"bg-neutral-100",
			"dark:bg-white/5"
		)}
	>
		{props.children}
	</div>
};
export const TableRow = (
	props: ComponentPropsWithoutRef<"div">
) => {
	return <div
		{...props}
		className={clsx(
			props.className,
			"table-row"
		)}
	>
		{props.children}
	</div>
};
export const TableCell = (
	props: ComponentPropsWithoutRef<"div">
) => {
	return <div
		{...props}
		className={clsx(
			props.className,
			"table-cell",
			"align-middle",
			"px-2",
			"py-4"
		)}>
		{props.children}
	</div>
}

