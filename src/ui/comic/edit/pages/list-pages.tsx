/**----------------------------------- */
// LIBRARIES
import Link from "next/link"
import clsx from "clsx"
// DATA
import { fonts } from "@/styles/fonts"
import { getSettings } from "@/lib/directus/get-settings"
// import { verifySession } from "@/data/session"
// UI
import Icon, { icons } from "@/styles/icons"
import { colorVariants } from "@/styles/colors"
import { PageTitleH1 } from "@/components/page"
import { getFieldDescriptions, ListFieldsField, SettingsSection } from "@/ui/dashboard/functions/list-fields"
import DashboardForm, { type CollectionDataAction } from "@/ui/dashboard/components/client/form"
import { marked } from "marked"
import { getComic, getComicPage, getComics } from "@/lib/directus/get-comics"
import { ComicButton } from "@/components/input/button"
import { getPages } from "@/lib/directus/get-pages"
import getComicPath from "@/ui/comic/functions/get-comic-path"
import { ComicPageListItem } from "./client/comic-page-list-item"
import { m } from "motion/react"


export default async function EditComicListPagesUI({
	comicID,
}: {
	comicID?: number
}) {
	const settings = await getSettings()

	// const sections = await getSections(comicID, formType)
	// const fieldDescriptions = await getFieldDescriptions(sections)

	const comicType = settings.comic_type_name

	// Retrieve comic if an ID was provided
	const [comic] = comicID ? await getComics({
		id: {
			_eq: comicID
		}
	}) : [null]

	const comicPath = comic ? await getComicPath(comic) : ""

	const pages = await getPages({
		comic: {
			_eq: comicID
		}
	})

	return <>
		<PageTitleH1 className={clsx(
			"flex",
			"flex-col",
			"gap-y-4",
			"md:flex-row",
			"items-center",
		)}>
			<div className={clsx(
				"flex",
				"flex-col",
			)}>
				<span className={clsx(
					"text-sm",
					"font-normal",
					"italic",
					"mt-1",
					"ml-7",
				)}>
					{comic?.title}
				</span>
				<span className={clsx(
					"flex",
					"items-center"
				)}>
					<Icon name="fileLines" className={clsx(
						"size-5",
						"mr-2",
						"text-base-content/50",
						"inline",
					)} />

					<span>Pages</span>
				</span>
			</div>

			<ComicButton as="link"
				href={`${comicPath}/create/pages`}
				className={clsx(
					"ml-auto",
					"md:w-auto!",
					"text-sm!",
					"h-9",
					"self-end",
				)}>
				<Icon name="plus" className={clsx(
					"size-4",
					"mr-2"
				)} />
				New Page
			</ComicButton>
		</PageTitleH1>
		{pages && pages.length > 0 ?
			<table className={clsx(
				"w-full",
				"border-separate",
				"border-spacing-y-0.5",
				"border-spacing-x-0.5",

			)}>
				<thead>
					<tr className={clsx(
						"text-left",
						"text-xs",
						"bg-neutral-200",
						"dark:bg-neutral-800/50",
					)}>
						<th>
							<input type="checkbox" />
						</th>

						<th className={clsx(
							"px-2",
							"py-2",
							"text-center",
							"align-middle"
						)}>
							<span>Page</span>
							<Icon name="sortDown" className="size-4 inline-block -translate-y-1" />
						</th>
						<th className={clsx(
							"px-4",
							"py-2"
						)}>Page Title</th>
						<th className={clsx(
							"hidden",
							"sm:table-cell",
							"px-4",
							"py-2"
						)}>Status</th>
						<th className={clsx(
							"hidden",
							"sm:table-cell",
							"px-4",
							"py-2",
							"text-center",
							"align-middle"
						)}>
							<Icon name="message" className={clsx(
								"size-4",
								"inline-block",
								"translate-x-px"
							)} />
						</th>
					</tr>

				</thead>
				<tbody className={clsx(
					"gap-2",
				)}>
					{pages.map((page, index) => {
						return <ComicPageListItem
							key={index}
							href={`${comicPath}/edit/pages/${page.comic_pagenum}`}
							page={page}
						>

						</ComicPageListItem>
					})
					}
				</tbody>
			</table>
			:
			<>
				No pages exist
			</>
		}
	</>
}

