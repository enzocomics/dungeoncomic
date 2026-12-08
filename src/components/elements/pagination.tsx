import Icon from "@/styles/icons"
import clsx from "clsx"
import Link from "next/link"
import { ComponentPropsWithoutRef } from "react"

export function Pagination({
	items,
	itemsPerPage = 5,
	page,
	path,
	...props
}: {
	items: Array<unknown>
	itemsPerPage?: number
	page?: number
	path?: string
} & ComponentPropsWithoutRef<"div">) {

	const totalItemsNum = items.length
	const maxPagesNum = Math.ceil(totalItemsNum / itemsPerPage)
	const firstItemNum = 1 + (((page ? page : 1) - 1) * itemsPerPage)
	const lastItemNum = page == maxPagesNum ? totalItemsNum : firstItemNum + itemsPerPage - 1

	return maxPagesNum > 1
		? <div {...props}
			className={clsx(
				"mt-4",
				"flex",
				"items-center",
				"justify-between",
			)}>
			{/* Previous Page Button */}
			<PaginationButton
				// Disable the button when it's the first page
				disable={!(page !== undefined && page > 1 && page <= maxPagesNum)}
				href={`${path}/${(page !== undefined && page > 1) ? page - 1 : ""}`}
				className={clsx()}
			>
				<Icon name="angleLeft" className={clsx("size-4", "mr-1")} />
				<span>Previous</span>
			</PaginationButton>


			<span className={clsx(
				"text-xs",
				"hidden",
				"sm:block"
			)}>Showing {firstItemNum} to {lastItemNum} of {totalItemsNum} results</span>

			{/* Next Page Button */}
			<PaginationButton
				// Disable the button on the last page
				disable={!(page !== maxPagesNum && maxPagesNum !== 1)}
				href={`${path}/${(page ?? 1) + 1}`}
				className={clsx(
					"justify-self-end"
				)}
			>
				<span>Next</span>
				<Icon name="angleRight" className={clsx("size-4", "ml-1")} />
			</PaginationButton>
		</div>
		: null
}

export const PaginationButton = ({
	disable = false,
	...props
}: {
	disable?: boolean
} & ComponentPropsWithoutRef<typeof Link>) => {

	if (disable)
		return <PaginationDisabledLink>
			{props.children}
		</PaginationDisabledLink>

	return <PaginationLink {...props}>
		{props.children}
	</PaginationLink>
}

const PaginationLink = ({
	...props
}: {} & ComponentPropsWithoutRef<typeof Link>) => {
	return <Link {...props}
		className={clsx(
			props.className,
			"px-2.5",
			"py-1.5",
			"text-sm",
			"rounded",
			"flex",
			"items-center",
			"bg-platform-accent-300",
			"text-white",
		)}>
		{props.children}
	</Link>
}

const PaginationDisabledLink = ({ ...props }: ComponentPropsWithoutRef<"div">) => {
	return <div {...props}
		className={clsx(
			"px-2",
			"py-1.5",
			"text-sm",
			"rounded",
			"flex",
			"items-center",
			"bg-neutral-200",
			"text-neutral-400",
			"opacity-50",
		)}>
		{props.children}
	</div>
}
