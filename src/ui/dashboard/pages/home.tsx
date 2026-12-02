/**----------------------------------- */
// I18N
import { useTranslations } from "next-intl"
import { ListPageItem, ListPageItemLogo, ListPageList } from "@/ui/platform/pages/comics-list"
import { getTranslations } from "next-intl/server"
import { getComics } from "@/lib/directus/get-comics"
import clsx from "clsx"
import { verifySession } from "@/data/session"
import { getSettings } from "@/lib/directus/get-settings"
import Link from "next/link"
import { PageTitleH1 } from "@/components/page"
import { connection } from "next/server"
import { ComicButton } from "@/components/input/button"
import Icon from "@/styles/icons"

export const instant = false

/**-----------------------------------
 * Dasboard Page UI
 */
export default async function DashboardHomePageUI() {
	await connection()
	const t = await getTranslations("auth")
	const user = await verifySession()
	const settings = await getSettings()
	const comics = await getComics({
		user_created: {
			"id": {
				"_eq": user?.id
			}
		}
	})

	const userCanCreateComics = user?.permissions?.comics?.create?.access === "full"

	return <>
		<PageTitleH1 className={clsx(
			"flex",
			"flex-col",
			"gap-y-4",
			"md:flex-row",
			"items-center",
		)}>
			<span className={clsx(
				"grow"
			)}>
				My {settings.comic_type_name_plural} ({comics.length})
			</span>
			{userCanCreateComics &&
				<ComicButton as="link"
					href={`/dashboard/${settings.comic_type_name_slug}/create`}
					className={clsx(
						"md:w-auto!",
						"text-sm!",
						"h-9",
					)}>
					<Icon name="plus" className={clsx(
						"size-4",
						"mr-2"
					)} />
					Create New {settings.comic_type_name}
				</ComicButton>
			}
		</PageTitleH1>
		<div
			className={clsx(
				"gap-2",
				"grid",
				"grid-cols-1",
				"sm:grid-cols-2",
				"lg:grid-cols-3",
			)}>
			{
				comics?.map((c, index) => {
					let href
					switch (settings.routing_mode) {
						case "multiple-multiple": {
							href = `/${settings.comic_type_name_slug}/${c.slug}/edit/pages`
						}
							break
						case "single-multiple": {
							href = `/${c.slug}/edit/pages`
						}
							break
						case "single-single": {

							href = settings.frontpage_comic?.id === c.id
								? `/edit/pages`
								: `/dashboard/${settings.comic_type_name_slug}/${c.id}/`
						}
					}

					return <ListPageItem
						key={index}
						href={href}
						accentColor={c.accent_color}
						banner={c.banner}
						title={c.title}
					>
						<ListPageItemLogo comic={c} />
						{/* <ListPageItemThumb thumbnail={c.thumbnail} /> */}
						{/* <ListPageItemDetails> */}
						{/* <ListPageItemTitle title={c.title} /> */}
						{/* </ListPageItemDetails> */}
					</ListPageItem>
				})
			}
		</div>
	</>
}