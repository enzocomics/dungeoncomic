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
import { ComponentPropsWithoutRef } from "react"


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
		<div className={clsx(
			"grid",
			"gap-y-2",
		)}>
			{pages && pages.length > 0 ? pages.map((page, index) => {
				return <ComicPageListItem key={index}
					href={`${comicPath}/edit/pages/${page.comic_pagenum}`}
					page={page}
				>

				</ComicPageListItem>
			}) : <>No pages exist</>}
		</div>
	</>
}

const ComicPageListItem = ({
	page,
	...props
}: {
	page: Awaited<ReturnType<typeof getPages>>[number]
} & ComponentPropsWithoutRef<typeof Link>) => {
	return <Link
		{...props}
		className={clsx(
			"flex",
			"flex-wrap",
			"md:grid",
			"md:grid-cols-5",
			"p-4",
			"rounded",
			// "border-2",
			"border-neutral-200",
			"bg-neutral-100",
			"dark:bg-neutral-950",
			props.className
		)}
	>
		<div className={clsx(
			// "basis-auto"
			"w-1/4",
		)}>{page.comic_pagenum}</div>

		{/* <div className={clsx(
			""
		)}>{page.thumbnail?.filename_disk} </div> */}

		<div className={clsx(
			"grow",
			"w-3/4",
			"flex",
			"flex-col",
			// "basis-full",
		)}>
			<span className={clsx(
				"font-bold"
			)}>{page.title}</span>
			<span className={clsx(
				"italic"
			)}>{page.subtitle}</span>
		</div>

		<div className={clsx(
		)}>{page.status}</div>

		<div className={clsx(
			""
		)}>{page.comments_count}</div>
		<div className={clsx(
			""
		)}></div>

	</Link>
}