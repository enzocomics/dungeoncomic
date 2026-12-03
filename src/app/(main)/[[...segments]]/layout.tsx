/**----------------------------------- */
// LIBRARIES
import { notFound, redirect } from "next/navigation"
// DATA
import { getSettings } from "@/lib/directus/get-settings"
// FUNCTIONS
import { resolveRoute } from "@/ui/platform/functions/resolver"
// UI
import { ComicRootLayout } from "@/ui/comic/layout"
import PlatformRootLayout from "@/ui/platform/layout"
import ClientLandingPageHeader from "@/ui/comic/components/@header/effects"
import { getComic } from "@/lib/directus/get-comics"
import { ClientComicPageHeaderTitle } from "@/ui/comic/components/client/comic-page-header-title"
import { PlatformMainArticle } from "@/ui/platform/components/main"
import { PlatformHeaderLogo } from "@/ui/platform/components/header-logo"
import { Suspense } from "react"
import ComicSettingsLayout from "@/ui/comic/edit/layout"

export const instant = false

export default async function Layout({
	children,
	params
}: {
	children: React.ReactNode
	params: Promise<{ segments?: string[] }>
}) {
	const { segments = [] } = await params
	const settings = await getSettings()
	const route = await resolveRoute(segments, settings.routing_mode)

	return <>
		<LayoutContent params={params}>
			{children}
		</LayoutContent>

	</>
}

/**----------------------------------- */
async function LayoutContent({
	children,
	params
}: {
	children: React.ReactNode
	params: Promise<{ segments?: string[] }>
}) {
	"use cache: private"
	const { segments = [] } = await params
	const settings = await getSettings()
	const route = await resolveRoute(segments, settings.routing_mode)

	if (!route) notFound()

	switch (route.type) {
		/**----------------------------------- */
		case "platform-homepage": {
			return <>
				<PlatformRootLayout header={
					<Suspense>
						<ClientLandingPageHeader settings={settings} />
					</Suspense>
				}>
					{children}
				</PlatformRootLayout>
			</>
		}

		/**----------------------------------- */
		case "platform-content-type-page":
		case "platform-user-page": {
			if (settings.routing_mode === "single-single") {
				let comic = await getComic({ slug: settings.frontpage_comic?.slug })
				if (comic)
					return <>
						<ComicRootLayout header={
							<ClientComicPageHeaderTitle comic={comic} />
						}
							slug={comic.slug}
						>
							{children}
						</ComicRootLayout>
					</>
				notFound()
			} else return <>
				<PlatformRootLayout header={
					<PlatformHeaderLogo />
				}>
					{children}
				</PlatformRootLayout>
			</>
		}

		/**----------------------------------- */
		case "comic-landing-page": {
			let comic = await getComic({ slug: route.comicSlug })
			if (comic)
				return <>
					<ComicRootLayout header={
						<ClientLandingPageHeader comic={comic} settings={settings} />
					}
						slug={comic.slug}
					>
						{children}
					</ComicRootLayout>
				</>
			notFound()
		}
		/**----------------------------------- */
		case "comic-single-page": {
			let comic = await getComic({ slug: route.comicSlug })
			if (comic)
				return <>
					<ComicRootLayout header={
						<ClientComicPageHeaderTitle comic={comic} />
					}
						slug={comic.slug}
					>
						{children}
					</ComicRootLayout>
				</>
			notFound()
		}
		/**----------------------------------- */
		case "comic-dashboard-action": {
			// Navigating to the naked subroute redirects to the comic edit dashboard
			redirect("./edit/pages")
		}
		/**----------------------------------- */
		case "comic-dashboard-page":
		case "comic-named-page":
			{
				// TODO:
				let comic = await getComic({ slug: route.comicSlug })
				if (comic)
					return <>
						<ComicRootLayout header={
							<ClientComicPageHeaderTitle comic={comic} />
						}
							slug={comic.slug}
						>
							<PlatformMainArticle>
								{(route.pageSlug === "edit" || route.pageSlug === "create") &&
									<ComicSettingsLayout comic={comic}>
										{children}
									</ComicSettingsLayout>
								}
								{(route.pageSlug !== "edit" && route.pageSlug !== "create") &&
									<>
										{children}
									</>
								}
							</PlatformMainArticle>
						</ComicRootLayout>
					</>
				notFound()
			}

		/**----------------------------------- */
		case "comic-single-page-action":
			{
				// TODO:
				let comic = await getComic({ slug: route.comicSlug })
				if (comic)
					return <>
						<ComicRootLayout header={
							<ClientComicPageHeaderTitle comic={comic} />
						}
							slug={comic.slug}
						>
							<PlatformMainArticle>
								{route.pageAction === "edit" &&
									<ComicSettingsLayout comic={comic}>
										{children}
									</ComicSettingsLayout>
								}
								{route.pageAction !== "edit" &&
									<>
										{children}
									</>
								}
							</PlatformMainArticle>
						</ComicRootLayout>
					</>
				notFound()
			}
	}
}