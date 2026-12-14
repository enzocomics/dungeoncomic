import Icon from "@/styles/icons"
import clsx from "clsx"
import Link from "next/link"
import { ComponentPropsWithoutRef } from "react"

/** ---
 * Takes an array of items and creates page navigation UI
 * 
 * @param items - the array of items being paginated
 * @param itemsPerPage - defaults to 5. This should match the query setting
 * @param page - the current page number (obtained from the route/query param) 
 * @param path - the base path of the route being paginated
 * 
 */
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
	const lastItemNum = (!page || page == maxPagesNum) ? totalItemsNum : firstItemNum + itemsPerPage - 1

	// Creates a list of pages that collapses gaps of two or more pages into ellipses (...)
	// But takes into the account the current page, and always shows adjacent ones
	// i.e. 1, 2, 3, 4, 5 (current), 6, 7, 8, 9, 10 becomes 1, 2, ..., 4, 5, 6, ..., 9, 10
	function getPageItems(totalPages: number, currentPage: number) {
		// Create the page numbers we want to show:
		const visiblePages = new Set([ // SET removes duplicates
			// First two pages
			1,
			2,
			// Last two pages
			totalPages - 1,
			totalPages,
			// Current page and its neighbours
			currentPage - 1,
			currentPage,
			currentPage + 1,
		])

		const pages = [...visiblePages] // turn the SET into an array
			.filter((p) => p >= 1 && p <= totalPages) // removes page numbers outside valid range (i.e. 0, or anything above maxpages)
			.sort((a, b) => a - b) // sort from smallest to largest

		const items = [] // this will be the final array

		for (let i = 0; i < pages.length; i++) { // loop over every page number
			if (i > 0) { // checks if it is the first page number in the array
				const gap = pages[i] - pages[i - 1] // calculate the distance between this page and the previous visible page

				if (gap === 2) { // if the gap is 2, add the page instead of an ellipsis
					items.push(pages[i] - 1); // Show the one intervening page
				} else if (gap > 2) { // if hte gap is larger than 2, add the ellipsis
					items.push("...")
				}
			}

			items.push(pages[i])
		}

		return items
	}

	const pageItems = getPageItems(maxPagesNum, page ? page : 1)



	// Build a list of links
	let pageLinks = []
	for (let p = 1; p < maxPagesNum + 1; p++) {
		pageLinks.push(
			<PaginationLink
				current={p === page}
				key={p}
				href={`${path}/${p}`}>
				{p}
			</PaginationLink>
		)
	}

	return <>
		{/* 	Only display pagination if there is more than one page */}
		{maxPagesNum > 1 &&
			<div {...props}
				className={clsx(
					"mt-4",
					"flex",
					"gap-1",
					"items-center",
					"justify-between",
				)}>

				<span className={clsx(
					"text-xs",
					"hidden",
					"sm:block",
					// "grow",
				)}>
					Showing {firstItemNum} to {lastItemNum} of {totalItemsNum} {lastItemNum == 1 ? `item` : `items`}
				</span>

				{/* Optional children block */}
				<div className={clsx(
					"hidden",
					"sm:block",
					"ml-2",
					"text-xs",
					"grow",
				)}>
					{props.children}
				</div>

				{maxPagesNum > 1 &&
					<>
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

						{/* Page Numbers List */}
						<div className={clsx(
							"hidden",
							"sm:flex",
							"gap-1",
						)}>
							{pageItems.map((item, index) => {
								return item === "..." ? <PaginationGap
									key={index}>
									...
								</PaginationGap>
									:
									<PaginationLink
										current={item === page}
										key={index}
										href={`${path}/${item}`}>
										{item}
									</PaginationLink>
							}
							)}
						</div>

						{/* Optional children block */}
						<div className={clsx(
							"block",
							"sm:hidden",
							"text-xs",
						)}>
							{props.children}
						</div>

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
					</>
				}
			</div>
		}
	</>
}

export const PaginationButton = ({
	disable = false,
	...props
}: {
	disable?: boolean
} & ComponentPropsWithoutRef<typeof Link>) => {

	if (disable)
		return <PaginationDisabledLink className={props.className} >
			{props.children}
		</PaginationDisabledLink>

	return <PaginationLink {...props}>
		{props.children}
	</PaginationLink>
}

const PaginationLink = ({
	current,
	...props
}: {
	current?: boolean
} & ComponentPropsWithoutRef<typeof Link>) => {
	return <Link {...props}
		className={clsx(
			props.className,
			"px-2.5",
			"py-1.5",
			"text-sm",
			"md:text-xs",
			"rounded",
			"flex",
			"items-center",
			current ? [
				// "text-platform-accent-500",
				"font-bold",

				// "text-white",
				// "bg-platform-accent-500",
			] : [
				"text-platform-accent-500",
				"bg-neutral-100",
				"dark:bg-neutral-800/50",

				"hover:bg-platform-accent-700",
				"hover:text-platform-accent-100",
				// Transition
				"hover:duration-0",
				"transition-all",
				"ease-in-out",
				"duration-300",
			],
			"focus:outline-platform-accent-500",
			"outline-4",
			"outline-transparent",
			// "text-white",
		)}>
		{props.children}
	</Link>
}

const PaginationDisabledLink = ({ ...props }: ComponentPropsWithoutRef<"div">) => {
	return <div {...props}
		className={clsx(
			"px-2.5",
			"py-1.5",
			"text-sm",
			"rounded",
			"flex",
			"items-center",
			"bg-neutral-100",
			"text-neutral-400",
			"dark:bg-neutral-800",
			"opacity-30",
			"dark:opacity-25",
		)}>
		{props.children}
	</div>
}


const PaginationGap = ({ ...props }: {} & ComponentPropsWithoutRef<"span">) => {
	return <span {...props}
		className={clsx(
			"px-2.5",
			"py-1.5",
			"text-sm",

		)}>
		{props.children}
	</span>
}