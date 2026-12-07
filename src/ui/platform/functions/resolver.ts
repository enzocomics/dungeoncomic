/**----------------------------------- */
// DATA
import { getComic } from "@/lib/directus/get-comics"
import { getSettings } from "@/lib/directus/get-settings"
import { getUser } from "@/lib/directus/get-users"

// Comic Routes
const comicDashboardActions = ["edit", "create"] as const
const comicDashboardPages = [
	"content",
	"options",
	"page",
	"pages",
	"settings",
	"theme",
] as const
const comicNamedPages = ["archive", "cast"] as const

// TYPES & HELPER FUNCTIONS
type ComicDashboardAction = (typeof comicDashboardActions)[number]
type ComicDashboardPage = (typeof comicDashboardPages)[number]
type ComicNamedPage = (typeof comicNamedPages)[number]

function isComicNamedPage(value: unknown): value is ComicNamedPage {
	return comicNamedPages.some((route) => route === value)
}

function isComicDashboardAction(value: unknown): value is ComicDashboardAction {
	return comicDashboardActions.some((route) => route === value)
}

function isComicDashboardPage(value: unknown): value is ComicDashboardPage {
	return comicDashboardPages.some((route) => route === value)
}

type ContentTypePage =
	| Awaited<ReturnType<typeof getSettings>>["comic_type_name_slug"]
	| Awaited<ReturnType<typeof getSettings>>["comic_type_name_plural_slug"]
	| Awaited<ReturnType<typeof getSettings>>["user_type_name_slug"]
	| Awaited<ReturnType<typeof getSettings>>["user_type_name_plural_slug"]

async function isContentTypePage(value: unknown) {
	const settings = await getSettings()
	const postTypeNameSlug = settings.comic_type_name_slug
	const postTypeNamePluralSlug = settings.comic_type_name_plural_slug
	const userTypeNameSlug = settings.user_type_name_slug
	const userTypeNamePluralSlug = settings.user_type_name_plural_slug

	return (
		value === postTypeNameSlug ||
		value === postTypeNamePluralSlug ||
		value === userTypeNameSlug ||
		value === userTypeNamePluralSlug
	)
}

/**----------------------------------- */
// RESOLVED ROUTE TYPES
export type ResolvedRoute =
	| {
			type: "platform-homepage"
	  }
	| {
			type: "platform-content-type-page"
			postTypeSlug?: ContentTypePage
	  }
	| {
			type: "platform-user-page"
			postTypeSlug?: string
			usernameSlug: Awaited<ReturnType<typeof getUser>>["username"]
	  }
	| {
			type: "comic-landing-page"
			postTypeSlug?: string
			comicSlug: Awaited<ReturnType<typeof getComic>>["slug"]
	  }
	| {
			type: "comic-named-page"
			postTypeSlug?: string
			comicSlug: Awaited<ReturnType<typeof getComic>>["slug"]
			pageSlug: ComicNamedPage
	  }
	| {
			type: "comic-dashboard-page"
			postTypeSlug?: string
			comicSlug: Awaited<ReturnType<typeof getComic>>["slug"]
			pageSlug: ComicDashboardAction
			pageAction: ComicDashboardPage
			pagination?: number
	  }
	| {
			type: "comic-single-page"
			postTypeSlug?: string
			comicSlug: Awaited<ReturnType<typeof getComic>>["slug"]
			pageNum: number
	  }
	| {
			type: "comic-single-page-action"
			postTypeSlug?: string
			comicSlug: Awaited<ReturnType<typeof getComic>>["slug"]
			pageNum: number
			pageAction: ComicDashboardAction
	  }
	| {
			type: "comic-dashboard-action"
			postTypeSlug?: string
			comicSlug: Awaited<ReturnType<typeof getComic>>["slug"]
			action?: ComicDashboardAction
	  }

/**----------------------------------- */
export async function resolveRoute(
	segments: string[],
	routingMode: Awaited<ReturnType<typeof getSettings>>["routing_mode"],
): Promise<ResolvedRoute | null> {
	const settings = await getSettings()

	// ROUTE RESOLVER
	switch (routingMode) {
		case "single-single": {
			/**---------------------------------------------------------------------- */
			// Single Creator, Single Comic
			// - Comic lives at root: `dungeoncomic.com`
			// - Pages live at first-level route: `dungeoncomic.com/1`, `dungeoncomic.com/settings`

			// Structure:
			// - `root`:
			//       comic landing page,
			// - `root/[comicPageNumOrName]`:
			//       comic single/content page, comic action
			// - `root/[comicPageNumOrName]/[pageAction]`:
			//       comic single/content page edit/preview
			// - `root/[comicPageNumOrName]/[pageAction]/[invalid]`:
			//       404

			// Get the possible segments
			const [level1, level2, level3, invalid] = segments

			// Comic slug is the selected frontpage comic, falling back to the first existing comic
			let comic = settings.frontpage_comic || (await getComic({}))

			// Any routes deeper than pageAction are invalid
			if (invalid) return null

			/**----------------------------------- */
			// If no level 1 route is defined
			// - `dungeoncomic.com`
			if (!level1) {
				if (comic)
					// If any comic exists, return the landing page
					return {
						type: "comic-landing-page",
						comicSlug: comic.slug,
					}
				else
					// fallback to platform homepage if no comic exists
					return { type: "platform-homepage" }
			}

			/**----------------------------------- */
			// If the level 1 route is NOT a number, and the singular OR plural users type, and NO subroute
			// - `dungeoncomic.com/users`
			if (
				!/^\d+$/.test(level1) &&
				(level1 === settings.user_type_name_plural_slug ||
					level1 === settings.user_type_name_slug) &&
				!level2
			)
				return {
					type: "platform-content-type-page",
					postTypeSlug: level1,
				}

			/**----------------------------------- */
			// If the level 1 route is NOT a number, and is a valid named page
			// - `dungeoncomic.com/archive`
			if (!/^\d+$/.test(level1) && isComicNamedPage(level1) && !level2)
				return {
					type: "comic-named-page",
					comicSlug: comic.slug,
					pageSlug: level1,
				}

			/**----------------------------------- */
			// If the level 1 route is NOT a number,
			// and a comic Dashboard Action (edit, create)
			// and there is no subroute
			// - `dungeoncomic.com/edit` or `dungeoncomic.com/create`
			if (!/^\d+$/.test(level1) && isComicDashboardAction(level1) && !level2)
				return {
					type: "comic-dashboard-action",
					comicSlug: comic.slug,
				}

			/**----------------------------------- */
			// If the level 1 route is NOT a number, and a comic Dashboard Action (edit, create)
			// and level 2 is a valid dashboard page, and there is NO subroute
			// - `dungeoncomic.com/edit/pages` or `dungeoncomic.com/create/pages`
			if (
				(!/^\d+$/.test(level1) &&
					isComicDashboardAction(level1) &&
					isComicDashboardPage(level2) &&
					!level3) ||
				// OR if it's a dashboard page, and there IS a subroute, that is a number
				(!/^\d+$/.test(level1) &&
					isComicDashboardAction(level1) &&
					isComicDashboardPage(level2) &&
					/^\d+$/.test(level3) &&
					!invalid)
			)
				return {
					type: "comic-dashboard-page",
					comicSlug: comic.slug,
					pageSlug: level1,
					pageAction: level2,
					pagination: level3 ? Number(level3) : undefined,
				}

			/**----------------------------------- */
			// If the level 1 route is a number + no subroute
			// - `dungeoncomic.com/1`
			if (/^\d+$/.test(level1) && !level2)
				return {
					type: "comic-single-page",
					comicSlug: comic.slug,
					pageNum: Number(level1),
				}

			/**----------------------------------- */
			// If level 1 route is defined and not a number,
			// and level 2 is also defined and not a number,
			// and level 3 is undefined: platform user page
			// - `dungeoncomic.com/u/enzocomics`
			if (!/^\d+$/.test(level1) && !/^\d+$/.test(level2) && !level3) {
				return {
					type: "platform-user-page",
					postTypeSlug: level1,
					usernameSlug: level2,
				}
			}

			/**----------------------------------- */
			// If the level 1 route is a dashboard action (edit or create) and the subroute is a number
			// - `dungeoncomic.com/edit/page/1`
			if (
				isComicDashboardAction(level1) &&
				level2 === "page" &&
				/^\d+$/.test(level3)
			)
				return {
					type: "comic-single-page-action",
					comicSlug: comic.slug,
					pageNum: Number(level3),
					pageAction: "edit",
				}

			/**----------------------------------- */
			// All other cases-- return nothing (404)
			return null
		}

		case "single-multiple": {
			/**---------------------------------------------------------------------- */
			// Single Creator, Multiple Comics
			// - Comics live at first-level route: `dungeoncomic.com/comicname`
			// - Pages live at second-level nested route: `dungeoncomic.com/comicname/1`, `dungeoncomic.com/comicname/settings`

			// Structure:
			// - `root`:
			//       platform homepage
			// - `root/[comicSlugOrContentType]`:
			//       comic landing page, platform page
			// - `root/[comicSlugOrContentType]/[comicPageNumOrName]`:
			//       comic single/content page, comic action (settings)
			// - `root/[comicSlugOrContentType]/[comicPageNumOrName]/[pageAction]`:
			//       comic single/content page edit/preview
			// - `root/[comicSlugOrContentType]/[comicPageNumOrName]/[pageAction][invalid]`:
			//       404

			// Get the possible segments
			const [level1, level2, level3, level4, invalid] = segments

			let comic = await getComic({ slug: level1 })

			// Any routes deeper than pageAction are invalid
			if (invalid) return null

			/**----------------------------------- */
			// If no level 1 route is defined: platform homepage
			// - `dungeoncomic.com`
			if (!level1) {
				return { type: "platform-homepage" }
			}

			/**----------------------------------- */
			// If level 1 route is a contentTypePage,
			//  with no subroute: comic landing page
			// - `dungeoncomic.com/comictitle`
			if ((await isContentTypePage(level1)) && !level2) {
				return {
					type: "platform-content-type-page",
					postTypeSlug: level1,
				}
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number, with no subroute: comic landing page
			// - `dungeoncomic.com/comictitle`
			if (!/^\d+$/.test(level1) && !level2) {
				return {
					type: "comic-landing-page",
					comicSlug: level1,
				}
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number,
			// with a subroute that is a valid named page
			// - `dungeoncomic.com/comictitle/archive`
			if (!/^\d+$/.test(level1) && isComicNamedPage(level2) && !level3) {
				return {
					type: "comic-named-page",
					comicSlug: level1,
					pageSlug: level2,
				}
			}

			/**----------------------------------- */
			// If the level 1 route is NOT a number,
			// and a comic Dashboard Action (edit, create)
			// and there is no subroute
			// - `dungeoncomic.com/edit` or `dungeoncomic.com/create`
			if (!/^\d+$/.test(level1) && isComicDashboardAction(level2) && !level3)
				return {
					type: "comic-dashboard-action",
					comicSlug: comic.slug,
				}

			/**--------------------------------
			 * --- */
			// If level 1 route is defined and not a number,
			// and level 2 is the "edit" route,
			// and level 3 is a valid comic dashboard page
			// - `dungeoncomic.com/tutorial/edit/pages` or `dungeoncomic.com/tutorial/create/pages`

			if (
				(!/^\d+$/.test(level1) &&
					isComicDashboardAction(level2) &&
					isComicDashboardPage(level3) &&
					!level4) ||
				// OR if it IS a dashboard page, with a pagination number
				(!/^\d+$/.test(level1) &&
					isComicDashboardAction(level2) &&
					isComicDashboardPage(level3) &&
					/^\d+$/.test(level4) &&
					!invalid)
			) {
				return {
					type: "comic-dashboard-page",
					comicSlug: level1,
					pageSlug: level2,
					pageAction: level3,
					pagination: level4 ? Number(level4) : undefined,
				}
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number,
			// with a subroute that IS a number,
			// with no page action: comic single page
			// - `dungeoncomic.com/comictitle/1`
			if (!/^\d+$/.test(level1) && /^\d+$/.test(level2) && !level3) {
				return {
					type: "comic-single-page",
					comicSlug: level1,
					pageNum: Number(level2),
				}
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number,
			// and level 2 is also defined and not a number,
			// and level 3 is undefined: comic landing page
			// - `dungeoncomic.com/d/tutorial`
			if (!/^\d+$/.test(level1) && !/^\d+$/.test(level2) && !level3) {
				return {
					type: "platform-user-page",
					postTypeSlug: level1,
					usernameSlug: level2,
				}
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number,
			// and level 2 = edit,
			// and level 3 is pages,
			// and level 4 is a number
			// - `dungeoncomic.com/comictitle/edit/page/1`
			if (
				!/^\d+$/.test(level1) &&
				level2 === "edit" &&
				level3 === "page" &&
				/^\d+$/.test(level4)
			) {
				return {
					type: "comic-single-page-action",
					comicSlug: level1,
					pageNum: Number(level4),
					pageAction: "edit",
				}
			}

			/**----------------------------------- */
			// All other cases-- return nothing (404)
			return null
		}

		case "multiple-multiple": {
			/**---------------------------------------------------------------------- */
			// Multiple Creators, Multiple Comics
			// - Comics live in a nested route with type prefix: `dungeoncomic.com/d/comicname`
			// - Pages live in a nested route with type & comic prefix:
			//   `dungeoncomic.com/d/comicname/1`, `dungeoncomic.com/d/comicname/settings`
			// - Users live in a nested route with type prefix: `dungeoncomic.com/u/username`

			// Structure:
			// - `root`:
			//      platform homepage
			// - `root/[postTypeSlug]`:
			//       comic type prefix, platform page
			// - `root/[postTypeSlug]/[postNameSlug]`:
			//       comic landing page, user profile page
			// - `root/[postTypeSlug]/[postNameSlug]/[comicPageNumOrName]`:
			//       comic single/content page, comic action (settings)
			// - `root/[postTypeSlug]/[postNameSlug]/[comicPageNumOrName]/[pageAction]`:
			//       comic single/content page edit/preview
			// - `root/[postTypeSlug]/[postNameSlug]/[comicPageNumOrName]/[pageAction]/[invalid]`:
			//       404

			// Get the possible segments
			const [level1, level2, level3, level4, level5, invalid] = segments

			let comic = await getComic({ slug: level2 })

			// Any routes deeper than pageAction are invalid
			if (invalid) return null

			/**----------------------------------- */
			// If no level 1 route is defined: platform homepage
			// - `dungeoncomic.com`
			if (!level1) {
				return { type: "platform-homepage" }
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number, with no subroute: category page
			// - `dungeoncomic.com/d`
			if (!/^\d+$/.test(level1) && !level2) {
				return {
					type: "platform-content-type-page",
					postTypeSlug: level1,
				}
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number,
			// and level 2 is also defined and not a number,
			// and level 3 is undefined: comic landing page
			// - `dungeoncomic.com/d/tutorial`
			if (!/^\d+$/.test(level1) && !/^\d+$/.test(level2) && !level3) {
				return comic
					? {
							type: "comic-landing-page",
							postTypeSlug: level1,
							comicSlug: comic.slug,
						}
					: {
							type: "platform-user-page",
							postTypeSlug: level1,
							usernameSlug: level2,
						}
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number,
			// and level 2 is also defined and not a number,
			// and level 3 is a valid named page: comic named page
			// - `dungeoncomic.com/d/tutorial/settings`
			if (
				!/^\d+$/.test(level1) &&
				!/^\d+$/.test(level2) &&
				isComicNamedPage(level3) &&
				!level4
			) {
				return (
					comic && {
						type: "comic-named-page",
						postTypeSlug: level1,
						comicSlug: comic.slug,
						pageSlug: level3,
					}
				)
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number,
			// and level 2 is also defined and not a number,
			// and level 3 is the comic dashboard action (edit/create),
			// and there is NO subroute
			// - `dungeoncomic.com/d/tutorial/edit`
			if (
				!/^\d+$/.test(level1) &&
				!/^\d+$/.test(level2) &&
				isComicDashboardAction(level3) &&
				!level4
			) {
				return (
					comic && {
						type: "comic-dashboard-action",
						postTypeSlug: level1,
						comicSlug: comic.slug,
						action: level3,
					}
				)
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number,
			// and level 2 is also defined and not a number,
			// and level 3 is the comic dashboard action (edit/create),
			// and level 4 is a valid comic dashboard page: comic-dashboard-page
			// and there is NO subroute
			// - `dungeoncomic.com/d/tutorial/edit/settings`
			if (
				(!/^\d+$/.test(level1) &&
					!/^\d+$/.test(level2) &&
					isComicDashboardAction(level3) &&
					isComicDashboardPage(level4) &&
					!level5) ||
				// OR if it iS a dashboard page, with a pagination number subroute
				(!/^\d+$/.test(level1) &&
					!/^\d+$/.test(level2) &&
					isComicDashboardAction(level3) &&
					isComicDashboardPage(level4) &&
					/^\d+$/.test(level5) &&
					!invalid)
			) {
				return (
					comic && {
						type: "comic-dashboard-page",
						postTypeSlug: level1,
						comicSlug: comic.slug,
						pageSlug: level3,
						pageAction: level4,
						pagination: level5 ? Number(level5) : undefined,
					}
				)
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number,
			// and level 2 is also defined and not a number,
			// and level 3 is a number, with no subroute
			// - `dungeoncomic.com/d/tutorial/1`
			if (
				!/^\d+$/.test(level1) &&
				!/^\d+$/.test(level2) &&
				/^\d+$/.test(level3) &&
				!level4
			) {
				return (
					comic && {
						type: "comic-single-page",
						postTypeSlug: level1,
						comicSlug: comic.slug,
						pageNum: Number(level3),
					}
				)
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number,
			// and level 2 is also defined and not a number,
			// and level 3 is "edit",
			// and level 4 is "page",
			// and level 5 is the page number
			// - `dungeoncomic.com/d/tutorial/edit/1`
			if (
				!/^\d+$/.test(level1) &&
				!/^\d+$/.test(level2) &&
				level3 === "edit" &&
				level4 === "page" &&
				// /^\d+$/.test(comicPageNumOrName) &&
				/^\d+$/.test(level5)
			) {
				return (
					comic && {
						type: "comic-single-page-action",
						postTypeSlug: level1,
						comicSlug: comic.slug,
						pageNum: Number(level5),
						pageAction: level3,
					}
				)
			}

			/**----------------------------------- */
			// All other cases-- return nothing (404)
			return null
		}

		default: {
			return null
		}
	}
}
