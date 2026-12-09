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
import { ComponentPropsWithoutRef } from "react"
import { Badge } from "@/components/elements/badge"
import { Pagination, PaginationButton } from "@/components/elements/pagination"
import { notFound } from "next/navigation"
import { Time } from "@/components/elements/time"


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

	// console.log(allPages.length, itemsPerPage, maxPages)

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
			<div className={clsx(
				"bg-neutral-100",
				"dark:bg-white/5",
				"border-2",
				"border-neutral-200",
				"dark:border-white/10",
				"p-px",
				"rounded",
			)}>
				<div className={clsx(
					"table",
					"border-collapse",
					"w-full",
					"font-platform-labels",
					"text-sm",
				)}>
					<div className={clsx(
						"table-header-group",
						"font-semibold",
						"bg-neutral-100",
						"dark:bg-white/5",
					)}>
						<div className={clsx(
							"table-row",
						)}>

							<TableCell className={clsx(
								"w-6",
								"md:w-12",
								// "pr-0!"
							)}>
								<Checkbox className={clsx(
									"mx-auto",
									"cursor-pointer"
								)} />
							</TableCell>

							<TableCell className={clsx(
								// "w-12",
								"hidden!",
								"md:table-cell!",
								"text-center",
								"text-xs",
								"text-current/50",
								"text-nowrap"
							)}>
								#
							</TableCell>

							<TableCell className={clsx(
								"text-xs",
								"text-current/50",
							)}>
								Title
							</TableCell>

							{/* <TableCell className={clsx(
								"hidden!",
								"md:table-cell!"
							)}>
								Next Page(s)
							</TableCell> */}

							<TableCell className={clsx(
								"hidden!",
								"md:table-cell!",
								"text-xs",
								"text-current/50",
								"text-center"
							)}>
								Status
							</TableCell>

							<TableCell className={clsx(
								"hidden!",
								"md:table-cell!",
								"text-center",
								// "font-normal",
								"text-xs",
								"text-current/50",
							)}>
								Published
							</TableCell>


							<TableCell className={clsx(
								"hidden!",
								"md:table-cell!",
								"text-center",
								// "font-normal",
								"text-xs",
								"text-current/50",
								"w-12",
							)}>
								Views
							</TableCell>

							<TableCell className={clsx(
								"hidden!",
								"md:table-cell!",
								"text-center",
								// "font-normal",
								"text-xs",
								"text-current/50",
								"w-12",
							)}>
								Likes
							</TableCell>

							<TableCell className={clsx(
								"hidden!",
								"md:table-cell!",
								"text-center",
								// "font-normal",
								"text-xs",
								"text-current/50",
								"w-12",
							)}>
								Comments
							</TableCell>



						</div>{/* eo Row */}
					</div>{/* eo Header Group */}

					{pages.map((page, index) => {
						let badgeColor = "neutral"
						switch (page.status) {
							case "draft": { badgeColor = "neutral" } break
							case "private": { badgeColor = "yellow" } break
							case "scheduled": { badgeColor = "blue" } break
							case "published": { badgeColor = "green" } break
						}
						return <Link href={`${comicPath}/edit/page/${page.comic_pagenum}`} key={index}
							className={clsx(
								"w-full",
								"table-row",
								"bg-white",
								"dark:bg-neutral-800",
								// "border-y",

								"border-t",
								"border-neutral-200",
								"dark:border-white/10",
								"cursor-pointer",
								"hover:bg-neutral-100/10",
								"hover:transition-none",
								// Transition
								"transition-all",
								"ease-in-out",
								"duration-300",
								// "has-data-checked:bg-platform-accent-300",
								"-outline-offset-1",
								"focus:outline-2",
								"outline-platform-accent-500",
								"rounded",
								"has-data-checked:text-platform-accent-500",
								"has-data-checked:bg-platform-accent-50",
								"has-data-checked:hover:bg-platform-accent-100",
								"dark:has-data-checked:text-platform-accent-300",
								"dark:has-data-checked:bg-platform-accent-950",
								"dark:has-data-checked:hover:bg-platform-accent-900"
								// "has-data-checked:text-white",
							)}>


							<TableCell className={clsx(
								// "md:w-12",
							)}>
								<Checkbox className={clsx(
									"mx-auto"
								)} />
							</TableCell>

							<TableCell className={clsx(
								// "w-12",
								"text-center",
								"hidden!",
								"md:table-cell!",
							)}>
								{page.comic_pagenum}
							</TableCell>

							<TableCell className={clsx(
								// "pl-0",
							)}>
								<span className={clsx(
									"block",
									"font-semibold",
								)}>
									<span className={clsx(
										"inline",
										"mr-0.5",
										"md:hidden",
										"font-bold",
										"text-current/50"
									)}>{page.comic_pagenum}
										<span className={clsx(
											"ml-0.5",
											"font-normal",
											// "text-current/50"
										)}>∙</span>
									</span>
									{page.title}
								</span>
								{page.subtitle &&
									<span className={clsx(
										"block",
										"pt-0.5",
										"pb-0.5",
										"text-xs",
										"text-current/50",
										"italic"
									)}>
										{page.subtitle}
									</span>
								}
								<div className={clsx(
									"md:hidden",
									"mt-1.5",
									"flex",
									"gap-x-1",
								)}>

									<Badge
										color={badgeColor}
										className={clsx(
											"capitalize",
										)}>
										{page.status}
									</Badge>

									<Badge
										color="neutral"
										className={clsx(
											"capitalize",
										)}>
										{page.comments_count} {page.comments_count == 1 ? `comment` : `comments`}
									</Badge>

								</div>
							</TableCell>


							<TableCell className={clsx(
								"hidden!",
								"md:table-cell!",
								"text-center"
							)}>
								<Badge
									color={badgeColor}
									className={clsx(
										"capitalize",
									)}>
									{page.status}
								</Badge>
							</TableCell>

							<TableCell className={clsx(
								"hidden!",
								"md:table-cell!",
								"text-xs",
								"text-center",
								"text-current/70",
								"whitespace-nowrap",
							)}>
								{page.date_published &&
									<Time time={page.date_published} />
								}
								{/* Fall back to create date if there is no publish date */}
								{!page.date_published && page.status === "published" &&
									<Time time={page.date_created} />
								}
							</TableCell>

							{/* TODO: VIEW COUNT */}
							<TableCell className={clsx(
								"hidden!",
								"md:table-cell!",

								"text-xs",
								"text-center",
								"text-current/70",
								"whitespace-nowrap"
							)}>
								<span>{Math.ceil(Math.random() * 1000)}</span>
								{/* <span className="sr-only">{page.comments_count == 1 ? `comment` : `comments`}</span> */}
								<Icon name="eye" className={clsx(
									"inline-block",
									"size-4",
									"ml-1",
									"-translate-y-0.5",
									"text-current/40"
								)} />
							</TableCell>

							{/* TODO: LIKE COUNT */}
							<TableCell className={clsx(
								"hidden!",
								"md:table-cell!",

								"text-xs",
								"text-center",
								"text-current/70",
								"whitespace-nowrap"
							)}>
								<span>{page.likes_count}</span>
								{/* <span className="sr-only">{page.comments_count == 1 ? `comment` : `comments`}</span> */}
								<Icon name="heart" className={clsx(
									"inline-block",
									"size-4",
									"ml-1",
									"-translate-y-0.5",
									"text-current/40"
								)} />
							</TableCell>

							{/* COMMENT COUNT */}
							<TableCell className={clsx(
								"hidden!",
								"md:table-cell!",

								"text-xs",
								"text-center",
								"text-current/70"
							)}>
								<span>{page.comments_count}</span>
								<span className="sr-only">{page.comments_count == 1 ? `comment` : `comments`}</span>
								<Icon name="message" className={clsx(
									"inline-block",
									"size-4",
									"ml-1",
									"-translate-y-0.5",
									"text-current/40"
								)} />
							</TableCell>





							{/* <TableCell className={clsx(
							)}> */}

							{/* <div className={clsx(
									"flex",
									"flex-row",
									"items-center",
									"justify-center",
									"rounded",
									"font-semibold",
									"text-xs",
									"p-2",
									"md:py-1",
									"md:px-3",
									"text-white",
									"bg-platform-accent-500",
									"whitespace-nowrap"
								)}>
									<Icon name="penToSquare" className={clsx("size-3", "mr-1")} />
									<span>Edit</span>
								</div> */}
							{/* </TableCell> */}
						</Link>
					})}
				</div >
			</div>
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

const TableCell = (
	props: ComponentPropsWithoutRef<"div">
) => {
	return <div
		{...props}
		className={clsx(
			props.className,
			"table-cell",
			"align-middle",
			"px-2",
			"py-4",
		)}>
		{props.children}
	</div>
}
