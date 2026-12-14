"use client"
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
import { ComicButton, SmallComicButton } from "@/components/input/button"
import { getPages } from "@/lib/directus/get-pages"
import getComicPath from "@/ui/comic/functions/get-comic-path"
import { m } from "motion/react"
import { Checkbox } from "@/components/input/checkbox"
import { Badge } from "@/components/elements/badge"
import { Pagination, PaginationButton } from "@/components/elements/pagination"
import { notFound } from "next/navigation"
import { Time } from "@/components/elements/time"
import { Table, TableCell, TableHeaderGroup, TableRow, TableWrapper } from "@/components/elements/table"
import { useLayoutEffect, useRef, useState } from "react"
import ComicPageThumbnail from "@/components/comic-page-thumbnail"

export default function ClientListPages({
	pages,
	path,
	children
}: {
	path: string,
	pages: Awaited<ReturnType<typeof getPages>>
	children?: React.ReactNode
}) {

	const checkbox = useRef<any>(null)
	const [checked, setChecked] = useState(false)
	const [indeterminate, setIndeterminate] = useState(false)
	const [selectedPages, setSelectedPages] = useState<Array<number>>([])
	const allPages = pages.map((page) => page.comic_pagenum)

	useLayoutEffect(() => {
		const isIndeterminate = selectedPages.length > 0 && selectedPages.length < pages.length
		setChecked(selectedPages.length === pages.length)
		setIndeterminate(isIndeterminate)
		checkbox.current.indeterminate = isIndeterminate
	}, [selectedPages])

	function toggleAll() {
		// If the "select all" checkbox is clicked:
		setSelectedPages(
			// If it's already checked, or indeterminate,
			checked || indeterminate
				// Clear the selections
				? []
				// Otherwise, add all pages to the selected pages state
				: allPages
		)
		// Set to checked only if it isn't already checked or indeterminate
		setChecked(!checked && !indeterminate)
		// Remove indeterminate attribute
		setIndeterminate(false)
	}


	return <>
		<TableWrapper>
			<Table>
				<TableHeaderGroup>
					<TableRow>
						{/* CHECKBOXES HEADER */}
						<TableCell className={clsx(
							"w-6",
							"md:w-12",
							// "pr-0!"
						)}>
							<Checkbox className={clsx(
								"mx-auto",
								"cursor-pointer"
							)}
								ref={checkbox}
								checked={checked}
								indeterminate={indeterminate}
								onChange={toggleAll}
							/>
						</TableCell>

						{/* COMIC PAGE NUMBER HEADER */}
						<TableCell className={clsx(
							// "w-12",
							"hidden!",
							"md:table-cell!",
							"text-center",
							"text-xs",
							"text-current/50",
							"text-nowrap",
							// "group-has-data-checked/table:opacity-0"
						)}>
							#

						</TableCell>


						{/* COMIC THUMBNAIL HEADER */}
						{/* <TableCell className={clsx(
							// "w-12",
							"hidden!",
							"md:table-cell!",
							"text-center",
							"text-xs",
							"text-current/50",
							"text-nowrap",
						)}>

						</TableCell> */}

						{/* COMIC PAGE TITLE HEADER */}
						<TableCell className={clsx(
							"text-xs",
							"text-current/50",
							"relative",
						)}>
							<span className={clsx(
								"group-has-data-checked/table:opacity-0",
							)}>
								Title
							</span>

							<div className={clsx(
								"absolute",
								"top-1/2",
								"-translate-y-1/2",
								"hidden",
								"group-has-data-checked/table:flex",
								"text-xs",
								"gap-2",
								"z-10",
							)}>
								<SmallComicButton>Publish <span className={clsx(
									"sr-only",
									"lg:not-sr-only"
								)}>Selected</span></SmallComicButton>
								<SmallComicButton color="orange">Unpublish <span className={clsx(
									"sr-only",
									"lg:not-sr-only"
								)}>Selected</span></SmallComicButton>
								<SmallComicButton color="red">Delete <span className={clsx(
									"sr-only",
									"lg:not-sr-only"
								)}>Selected</span></SmallComicButton>
							</div>
						</TableCell>

						{/* COMIC PAGE STATUS HEADER */}
						<TableCell className={clsx(
							"hidden!",
							"md:table-cell!",
							"text-xs",
							"text-current/50",
							"text-center",
							"w-24",
						)}>
							Status
						</TableCell>

						{/* COMIC PAGE PUBLISHED DATE HEADER */}
						<TableCell className={clsx(
							"hidden!",
							"md:table-cell!",
							"text-center",
							// "font-normal",
							"text-xs",
							"text-current/50",
							"w-24"
						)}>
							Published
						</TableCell>

						{/* COMIC PAGE VIEWS HEADER */}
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

						{/* COMIC PAGE LIKES HEADER */}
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

						{/* COMIC PAGE COMMENTS HEADER */}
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

					</TableRow>{/* eo Row */}
				</TableHeaderGroup>{/* eo Header Group */}

				{pages.map((page, index) => {
					let badgeColor = "neutral"
					switch (page.status) {
						case "draft": { badgeColor = "neutral" } break
						case "private": { badgeColor = "yellow" } break
						case "scheduled": { badgeColor = "blue" } break
						case "published": { badgeColor = "green" } break
					}
					return <Link href={`${path}/edit/page/${page.comic_pagenum}`} key={index}
						className={clsx(
							"group",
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
							)}
								checked={selectedPages.includes(page.comic_pagenum)}
								onChange={(checked) => {
									// If this is checked, add it to the state of the selected pages array
									setSelectedPages(
										checked
											? [...selectedPages, page.comic_pagenum]
											: selectedPages.filter((p) => p !== page.comic_pagenum)
									)
								}}

								customImage={
									<div className={clsx(
										"relative",
										"grid",
										"place-content-center",
										"rounded",
										"group-has-data-checked:bg-platform-accent-500",
									)}>
										<ComicPageThumbnail page={page}
											className={clsx(
												"w-14",
												"border-2",
												"border-neutral-300",
												"group-has-data-checked:grayscale",
												"group-has-data-checked:opacity-10",
											)}
										/>
										<Icon name="check" className={clsx(
											"absolute",
											"left-1/2",
											"top-1/2",
											"-translate-1/2",
											"size-6/12",
											"opacity-0",
											"text-white",
											"group-has-data-checked:opacity-100",
										)} />
									</div>
								}
							/>
						</TableCell>

						{/* COMIC PAGE NUMBER */}
						<TableCell className={clsx(
							// "w-12",
							"text-center",
							"hidden!",
							"md:table-cell!",
						)}>
							{page.comic_pagenum}
						</TableCell>


						{/* COMIC THUMBNAIL */}
						{/* <TableCell className={clsx(
							// "w-12",
							"text-center",
							"hidden!",
							"md:table-cell!",
							"align-middle",
							"px-1.5!",
							"py-1.5!",
							"w-14",
						)}>
							<ComicPageThumbnail page={page}
								className={clsx(
									"w-14",
									"group-has-data-checked:grayscale"
								)}
							/>
						</TableCell> */}


						{/* COMIC PAGE TITLE */}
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
										"group-has-data-checked:grayscale"
									)}>
									{page.status}
								</Badge>

								<Badge
									color="neutral"
									className={clsx(
										"capitalize",
										"group-has-data-checked:grayscale"
									)}>
									{page.comments_count} {page.comments_count == 1 ? `comment` : `comments`}
								</Badge>

							</div>
						</TableCell>

						{/* COMIC PAGE STATUS */}
						<TableCell className={clsx(
							"hidden!",
							"md:table-cell!",
							"text-center"
						)}>
							<Badge
								color={badgeColor}
								className={clsx(
									"capitalize",
									"group-has-data-checked:grayscale"
								)}>
								{page.status}
							</Badge>
						</TableCell>

						{/* PAGE DATE PUBLISHED */}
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

						{/* PAGE VIEWS COUNT */}
						<TableCell className={clsx(
							"hidden!",
							"md:table-cell!",

							"text-xs",
							"text-center",
							"text-current/70",
							"whitespace-nowrap"
						)}>
							<span>{page.views}</span>
							{/* <span className="sr-only">{page.comments_count == 1 ? `comment` : `comments`}</span> */}
							<Icon name="eye" className={clsx(
								"inline-block",
								"size-4",
								"ml-1",
								"-translate-y-0.5",
								"text-current/40"
							)} />
						</TableCell>

						{/* PAGE LIKE COUNT */}
						<TableCell className={clsx(
							"hidden!",
							"md:table-cell!",

							"text-xs",
							"text-center",
							"text-current/70",
							"whitespace-nowrap"
						)}>
							<span>{page.likes_count}</span>
							<Icon name="heart" className={clsx(
								"inline-block",
								"size-4",
								"ml-1",
								"-translate-y-0.5",
								"text-current/40"
							)} />
						</TableCell>

						{/* PAGE COMMENT COUNT */}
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

					</Link>
				})}
			</Table >
		</TableWrapper>
		{children}
	</>
}