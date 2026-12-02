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
import { getComic, getComics } from "@/lib/directus/get-comics"
import { ComicButton } from "@/components/input/button"
import { getPages } from "@/lib/directus/get-pages"
import getComicPath from "@/ui/comic/functions/get-comic-path"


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
		</PageTitleH1>
		{pages && pages.length > 0 ? pages.map((page, index) => {
			return <Link key={index}
				href={`${comicPath}/edit/pages/${page.comic_pagenum}`}
			>
				{page.comic_pagenum} - {page.title} <br />
				{page.status} <br /> <br />
			</Link>
		}) : <>No pages exist</>}
	</>
}