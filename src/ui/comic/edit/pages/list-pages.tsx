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
import { Checkbox } from "@/components/input/checkbox"
import { Badge } from "@/components/elements/badge"
import { Pagination, PaginationButton } from "@/components/elements/pagination"
import { notFound } from "next/navigation"
import { Time } from "@/components/elements/time"
import { Table, TableCell, TableHeaderGroup, TableRow, TableWrapper } from "@/components/elements/table"
import ClientListPages from "./client/list-pages"


export default async function EditComicListPagesUI({
	comicID,
	pagination
}: {
	comicID?: number
	pagination?: number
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



	const itemsPerPage = 10
	const allPages = await getPages({
		filter: {
			comic: {
				_eq: comicID
			}
		},
	})

	const maxPages = Math.ceil(allPages.length / itemsPerPage)

	const pages = await getPages({
		filter: {
			comic: {
				_eq: comicID
			}
		},
		limit: itemsPerPage,
		page: pagination
	})

	if (pagination && pagination > maxPages) notFound()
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
				href={`${comicPath}/create/page`}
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
			<>
				<ClientListPages
					pages={pages}
					path={comicPath}
				/>
			</>
			:
			<>No Pages Exist</>
		}
		<Pagination
			items={allPages}
			itemsPerPage={itemsPerPage}
			page={pagination}
			path={`${comicPath}/edit/pages`}
		/>
	</>
}


