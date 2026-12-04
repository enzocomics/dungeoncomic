"use client"
import { getPages } from "@/lib/directus/get-pages"
import Icon from "@/styles/icons"
import clsx from "clsx"
import { useRouter } from "next/navigation"
import { ComponentPropsWithoutRef } from "react"

export const ComicPageListItem = ({
	page, href, ...props
}: {
	href?: string;
	page: Awaited<ReturnType<typeof getPages>>[number];
} & ComponentPropsWithoutRef<"tr">) => {
	const router = useRouter()
	return <tr {...props} className={clsx(

		"cursor-pointer",
		// "md:grid",
		// "md:grid-cols-[auto_2fr_auto_auto_auto]",
		// "p-4",
		// "rounded",
		// "border-2",
		"border-neutral-200",
		"bg-neutral-100",
		"dark:bg-neutral-950",
		"hover:opacity-75",
		props.className
	)}
		onClick={() => href && router.push(href)}
	>
		<td>
			<input type="checkbox" />
		</td>
		{/* <Link
            {...props}
            className={clsx(
                "flex",
                "flex-wrap",
                "md:grid",
                "md:grid-cols-[auto_2fr_auto_auto_auto]",
                "p-4",
                "rounded",
                // "border-2",
                "border-neutral-200",
                "bg-neutral-100",
                "dark:bg-neutral-950",
                props.className
            )}
        > */}
		<td className={clsx(
			"px-4",
			"py-4",
			"text-right",
			"font-bold",
			// "align-top"
		)}
		>
			{page.comic_pagenum}
		</td>

		{/* <td className={clsx(
            ""
        )}>{page.thumbnail?.filename_disk} </td> */}

		<td className={clsx(
			"flex",
			"flex-col",
			"p-4",
		)}>
			<span className={clsx(
				// "font-bold",
				"text-sm"
			)}>
				{page.title}
			</span>
			<span className={clsx(
				"italic",
				"text-xs"
			)}>{page.subtitle}</span>
			<span className={clsx(
				"sm:hidden",
				"text-xs",
				"pt-2",
				"flex",
				"items-center"
			)}>
				<Icon name="circleCheck" className="size-4 text-green-600 mr-1" />
				<span className="capitalize"><span className="text-green-600">{page.status}</span></span>
				<span className="px-1.5 text-current/25">|</span>

				<Icon name="message" className="size-4 text-current/50 mr-1" />
				<span>
					Comments: {page.comments_count}
				</span>
			</span>
		</td>

		<td className={clsx(
			"p-4",
			"hidden",
			"sm:table-cell",
			"text-xs",
			"align-middle",
		)}>
			<Icon name="circleCheck" className="size-4 text-green-600 mr-1 inline-block" />
			<span className="capitalize"><span className="text-green-600 ">{page.status}</span></span>
		</td>

		<td className={clsx(
			"py-4",
			"px-1.5",
			"hidden",
			"sm:table-cell",
			"text-center",
			"text-sm",
			"font-platform-mono"
		)}>
			<span className={clsx(
				"bg-neutral-500/7",
				"dark:bg-neutral-850",
				"py-1",
				"px-1",

				"block",
				"rounded"
			)}>
				{/* {String(page.comments_count) !== "0" ? page.comments_count : ""} */}
				{page.comments_count}
			</span>
		</td>

		{/* </Link> */}
	</tr>
}
