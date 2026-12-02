/**----------------------------------- */
// DATA
import { getComic } from "@/lib/directus/get-comics"
import { getSettings } from "@/lib/directus/get-settings"
import { getUser } from "@/lib/directus/get-users"

// TYPES & HELPER FUNCTIONS
type PageAction = "edit" | "preview"

function isPageAction(value: unknown) {
	return value === "edit" || value === "preview"
}

// #TODO: in the future this should dynamically fetch any pages created by the user (i.e. archive, about, cast, etc)
type ComicNamedPage = "archive" | "edit"

function isComicNamedPage(value: unknown) {
	return value === "archive" || value === "edit"
}

type ComicDashboardPage = "options" | "theme" | "content" | "settings" | "pages"

function isComicDashboardPage(value: unknown) {
	return (
		value === "options" ||
		value === "theme" ||
		value === "content" ||
		value === "settings" ||
		value === "pages"
	)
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
			pageSlug: ComicNamedPage
			pageAction: ComicDashboardPage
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
			pageAction: PageAction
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
			const [comicPageNumOrName, pageAction, level3, invalid] = segments

			// Comic slug is the selected frontpage comic, falling back to the first existing comic
			let comic = settings.frontpage_comic || (await getComic({}))

			// Any routes deeper than pageAction are invalid
			if (invalid) return null

			/**----------------------------------- */
			// If no level 1 route is defined
			// - `dungeoncomic.com`
			if (!comicPageNumOrName) {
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
			// If the level 1 route is NOT a number, and the plural users type
			// - `dungeoncomic.com/users`
			if (
				!/^\d+$/.test(comicPageNumOrName) &&
				comicPageNumOrName === settings.user_type_name_plural_slug
			)
				return {
					type: "platform-content-type-page",
					postTypeSlug: comicPageNumOrName,
				}

			/**----------------------------------- */
			// If the level 1 route is NOT a number, and is a valid named page
			// - `dungeoncomic.com/archive`
			if (
				!/^\d+$/.test(comicPageNumOrName) &&
				isComicNamedPage(comicPageNumOrName) &&
				!pageAction
			)
				return {
					type: "comic-named-page",
					comicSlug: comic.slug,
					pageSlug: comicPageNumOrName,
				}

			/**----------------------------------- */
			// If the level 1 route is NOT a number, and is the edit page
			// - `dungeoncomic.com/edit`
			if (
				!/^\d+$/.test(comicPageNumOrName) &&
				comicPageNumOrName === "edit" &&
				isComicDashboardPage(pageAction) &&
				!level3
			)
				return {
					type: "comic-dashboard-page",
					comicSlug: comic.slug,
					pageSlug: comicPageNumOrName,
					pageAction: pageAction,
				}

			/**----------------------------------- */
			// If the level 1 route is a number + no subroute
			// - `dungeoncomic.com/1`
			if (/^\d+$/.test(comicPageNumOrName) && !pageAction)
				return {
					type: "comic-single-page",
					comicSlug: comic.slug,
					pageNum: Number(comicPageNumOrName),
				}

			/**----------------------------------- */
			// If level 1 route is defined and not a number,
			// and level 2 is also defined and not a number,
			// and level 3 is undefined: comic landing page
			// - `dungeoncomic.com/d/tutorial`
			if (
				!/^\d+$/.test(comicPageNumOrName) &&
				!/^\d+$/.test(pageAction) &&
				!level3
			) {
				return {
					type: "platform-user-page",
					postTypeSlug: comicPageNumOrName,
					usernameSlug: pageAction,
				}
			}

			/**----------------------------------- */
			// If the level 1 route is edit
			// - `dungeoncomic.com/edit/pages/1`
			if (
				comicPageNumOrName === "edit" &&
				pageAction === "pages" &&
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
			const [
				comicSlugOrContentType,
				comicPageNumOrName,
				level3,
				level4,
				invalid,
			] = segments

			// Any routes deeper than pageAction are invalid
			if (invalid) return null

			/**----------------------------------- */
			// If no level 1 route is defined: platform homepage
			// - `dungeoncomic.com`
			if (!comicSlugOrContentType) {
				return { type: "platform-homepage" }
			}

			/**----------------------------------- */
			// If level 1 route is a contentTypePage,
			//  with no subroute: comic landing page
			// - `dungeoncomic.com/comictitle`
			if (
				(await isContentTypePage(comicSlugOrContentType)) &&
				!comicPageNumOrName
			) {
				return {
					type: "platform-content-type-page",
					postTypeSlug: comicSlugOrContentType,
				}
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number, with no subroute: comic landing page
			// - `dungeoncomic.com/comictitle`
			if (!/^\d+$/.test(comicSlugOrContentType) && !comicPageNumOrName) {
				return {
					type: "comic-landing-page",
					comicSlug: comicSlugOrContentType,
				}
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number,
			// with a subroute that is a valid named page
			// - `dungeoncomic.com/comictitle/archive`
			if (
				!/^\d+$/.test(comicSlugOrContentType) &&
				isComicNamedPage(comicPageNumOrName) &&
				!level3
			) {
				return {
					type: "comic-named-page",
					comicSlug: comicSlugOrContentType,
					pageSlug: comicPageNumOrName,
				}
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number,
			// and level 2 is the "edit" route,
			// and level 3 is a valid comic dashboard page
			if (
				!/^\d+$/.test(comicSlugOrContentType) &&
				comicPageNumOrName === "edit" &&
				isComicDashboardPage(level3) &&
				!level4
			) {
				return {
					type: "comic-dashboard-page",
					comicSlug: comicSlugOrContentType,
					pageSlug: comicPageNumOrName,
					pageAction: level3,
				}
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number,
			// with a subroute that IS a number,
			// with no page action: comic single page
			// - `dungeoncomic.com/comictitle/1`
			if (
				!/^\d+$/.test(comicSlugOrContentType) &&
				/^\d+$/.test(comicPageNumOrName) &&
				!level3
			) {
				return {
					type: "comic-single-page",
					comicSlug: comicSlugOrContentType,
					pageNum: Number(comicPageNumOrName),
				}
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number,
			// and level 2 is also defined and not a number,
			// and level 3 is undefined: comic landing page
			// - `dungeoncomic.com/d/tutorial`
			if (
				!/^\d+$/.test(comicSlugOrContentType) &&
				!/^\d+$/.test(comicPageNumOrName) &&
				!level3
			) {
				return {
					type: "platform-user-page",
					postTypeSlug: comicSlugOrContentType,
					usernameSlug: comicPageNumOrName,
				}
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number,
			// and level 2 = edit,
			// and level 3 is pages,
			// and level 4 is a number
			// - `dungeoncomic.com/comictitle/edit/pages/1`
			if (
				!/^\d+$/.test(comicSlugOrContentType) &&
				comicPageNumOrName === "edit" &&
				level3 === "pages" &&
				/^\d+$/.test(level4)
			) {
				return {
					type: "comic-single-page-action",
					comicSlug: comicSlugOrContentType,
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
			const [
				postTypeSlug,
				postNameSlug,
				comicPageNumOrName,
				level4,
				level5,
				invalid,
			] = segments

			let comic = await getComic({ slug: postNameSlug })

			// Any routes deeper than pageAction are invalid
			if (invalid) return null

			/**----------------------------------- */
			// If no level 1 route is defined: platform homepage
			// - `dungeoncomic.com`
			if (!postTypeSlug) {
				return { type: "platform-homepage" }
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number, with no subroute: category page
			// - `dungeoncomic.com/d`
			if (!/^\d+$/.test(postTypeSlug) && !postNameSlug) {
				return {
					type: "platform-content-type-page",
					postTypeSlug: postTypeSlug,
				}
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number,
			// and level 2 is also defined and not a number,
			// and level 3 is undefined: comic landing page
			// - `dungeoncomic.com/d/tutorial`
			if (
				!/^\d+$/.test(postTypeSlug) &&
				!/^\d+$/.test(postNameSlug) &&
				!comicPageNumOrName
			) {
				return comic
					? {
							type: "comic-landing-page",
							postTypeSlug: postTypeSlug,
							comicSlug: comic.slug,
						}
					: {
							type: "platform-user-page",
							postTypeSlug: postTypeSlug,
							usernameSlug: postNameSlug,
						}
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number,
			// and level 2 is also defined and not a number,
			// and level 3 is a valid named page: comic named page
			// - `dungeoncomic.com/d/tutorial/settings`
			if (
				!/^\d+$/.test(postTypeSlug) &&
				!/^\d+$/.test(postNameSlug) &&
				isComicNamedPage(comicPageNumOrName) &&
				!level4
			) {
				return (
					comic && {
						type: "comic-named-page",
						postTypeSlug: postTypeSlug,
						comicSlug: comic.slug,
						pageSlug: comicPageNumOrName,
					}
				)
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number,
			// and level 2 is also defined and not a number,
			// and level 3 is the edit page,
			// and level 4 is a valid comic dashboard page: comic-dashboard-page
			// - `dungeoncomic.com/d/tutorial/edit`
			if (
				!/^\d+$/.test(postTypeSlug) &&
				!/^\d+$/.test(postNameSlug) &&
				comicPageNumOrName === "edit" &&
				isComicDashboardPage(level4) &&
				!level5
			) {
				return (
					comic && {
						type: "comic-dashboard-page",
						postTypeSlug: postTypeSlug,
						comicSlug: comic.slug,
						pageSlug: comicPageNumOrName,
						pageAction: level4,
					}
				)
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number,
			// and level 2 is also defined and not a number,
			// and level 3 is a number, with no subroute
			// - `dungeoncomic.com/d/tutorial/1`
			if (
				!/^\d+$/.test(postTypeSlug) &&
				!/^\d+$/.test(postNameSlug) &&
				/^\d+$/.test(comicPageNumOrName) &&
				!level4
			) {
				return (
					comic && {
						type: "comic-single-page",
						postTypeSlug: postTypeSlug,
						comicSlug: comic.slug,
						pageNum: Number(comicPageNumOrName),
					}
				)
			}

			/**----------------------------------- */
			// If level 1 route is defined and not a number,
			// and level 2 is also defined and not a number,
			// and level 3 is "edit",
			// and level 4 is "pages",
			// and level 5 is the page number
			// - `dungeoncomic.com/d/tutorial/edit/1`
			if (
				!/^\d+$/.test(postTypeSlug) &&
				!/^\d+$/.test(postNameSlug) &&
				comicPageNumOrName === "edit" &&
				level4 === "pages" &&
				// /^\d+$/.test(comicPageNumOrName) &&
				/^\d+$/.test(level5)
			) {
				return (
					comic && {
						type: "comic-single-page-action",
						postTypeSlug: postTypeSlug,
						comicSlug: comic.slug,
						pageNum: Number(level5),
						pageAction: comicPageNumOrName,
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
