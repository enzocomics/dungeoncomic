"use client"
/**----------------------------------- */
// LIBRARIES
import Link from "next/link"
import { CloseButton, Popover, PopoverButton, PopoverPanel } from "@headlessui/react"
import { useTheme } from "@teispace/next-themes"
// FUNCTIONS
import clsx from "clsx"
// STYLES
import Icon, { icons } from "@/styles/icons"
import Seal from "@/styles/seal"
// DATA
import { directusURL } from "@/data/env"
import { verifySession } from "@/data/session"
import { usePathname, useRouter } from "next/navigation"
import Image from "next/image"
import { AuthModalSchema, useGlobalContext } from "@/ui/platform/context"
import { Component, ComponentPropsWithoutRef, SetStateAction } from "react"
import { AuthLink } from "@/components/auth"
import { getComic } from "@/lib/directus/get-comics"
import { useTranslations } from "next-intl"
import { LogoutButton } from "@/components/auth-client"
import StatusMessage from "@/components/status-message"
import { getSettings } from "@/lib/directus/get-settings"
import { ComicButton } from "@/components/input/button"
import UserAvatar from "@/components/user-avatar"
import { accountMenuAuthNav, accountMenuNavigation, type AccountMenuNavItems } from "@/ui/platform/components/data/account-menu-links"
// import { ComicNavCloseButton } from "./close-button"
// import MainMenu from "./nav/client/menu-main"
// import NavMenu from "./nav/client/nav-wrapper"


export default function AccountMenu({
	session,
	menu = false,
	comic,
	children,
	settings
}: {
	session?: Awaited<ReturnType<typeof verifySession>>
	menu?: boolean
	comic?: Awaited<ReturnType<typeof getComic>>
	children?: React.ReactNode
	settings: Awaited<ReturnType<typeof getSettings>>
}) {
	//Hooks
	const router = useRouter()
	const pathname = usePathname()
	const { theme, setTheme } = useTheme()

	const t = useTranslations()

	const hasLogo = !!(comic?.logo)
	const hasBanner = !!(comic?.banner)
	const routingMode = settings.routing_mode
	const comicPostTypeSlug = settings.comic_type_name_slug
	const isSingleUserSingleComicSite = !!(routingMode == "single-single")
	const isMultiUserMultiComicSite = !!(routingMode == "multiple-multiple")
	const userCanUpdateSettings = session?.permissions?.settings?.update?.access === "full"


	return <div className={clsx(
		"flex",
		"m-1.5",
		"gap-1",
		"items-start",
		"justify-end",
	)}>
		<Link href="/dashboard" title="Dashboard" className={clsx(
			"inline",
			// "justify-self-end",
			"pointer-events-auto",
			// "m-1.5",
			// "ml-13.5",
			"group",
			"relative",
			"flex",
			"rounded",
			// Functionality
			"cursor-pointer",
			// Appearance
			"bg-black/50",
			"p-1",
			"data-open:bg-platform-accent-600",
			"dark:data-open:bg-platform-accent-700",
			"rounded",
			// Hover

			"hover:duration-0",
			"hover:bg-platform-accent-600",
			"active:translate-px",
			"active:bg-platform-accent-900",
			// Transition
			"transition-all",
			"ease-in-out",
			"duration-300",
			// Outline
			"outline-transparent",
			"focus:outline-4",
			"focus:outline-offset-2",
			"focus:outline-platform-accent-500",
		)}>
			<div className={clsx(
				"flex",
				"items-center",
				"bg-platform-accent-700",
				"group-data-open:opacity-0",
				"group-data-open:rotate-45",
				"text-white",
				"rounded-xs",
				// "p-1",
			)}>
				<Icon
					name="gaugeHigh" className={clsx(
						"size-7",
						"p-1",
						// Transition
						"transition-all",
						"ease-in-out",
						"duration-300",
						"group-hover:duration-0",
						// Diff
						"opacity-100",
					)} />
				<span className={clsx(
					"sr-only",
					"md:not-sr-only",
					"text-xs",
					"font-platform-labels",
					"md:pl-0.5",
					"md:pr-2"
				)}>
					Dashboard
				</span>
			</div>
		</Link>
		{/* ACCOUNT MENU POPOVER */}
		<Popover>
			<PopoverButton className={clsx(
				"justify-self-end",
				"pointer-events-auto",
				// "m-1.5",
				// "ml-13.5",
				"group",
				"relative",
				"flex",
				"rounded",
				// Functionality
				"cursor-pointer",
				// Appearance
				"bg-black/50",
				"p-1",
				"data-open:bg-platform-accent-600",
				"dark:data-open:bg-platform-accent-700",
				"rounded",
				// Hover

				"hover:duration-0",
				"hover:bg-platform-accent-600",
				"active:translate-px",
				"active:bg-platform-accent-900",
				// Transition
				"transition-all",
				"ease-in-out",
				"duration-300",
				// Outline
				"outline-transparent",
				"focus:outline-4",
				"focus:outline-offset-2",
				"focus:outline-platform-accent-500",
			)}>
				<span className="sr-only group-data-open:hidden">
					{t("navigation.open-user-nav")}
				</span>
				<span className="hidden group-data-open:sr-only">
					{t("navigation.close-user-nav")}
				</span>
				<span className={
					clsx(
						"relative",
						"size-7",
					)
				}>
					<UserAvatar session={session} className={clsx(
						"rounded-xs!"
					)} />
					<Icon name="xmark" className={clsx(
						"text-white",
						"size-7",
						"p-1",
						"shrink-0",
						// Transition
						"transition-all",
						"ease-in-out",
						"duration-300",
						//
						"absolute",
						"left-0",
						"top-0",
						"opacity-0",
						"-rotate-45",
						// "group-hover:duration-0",
						// Diff
						"group-data-open:group-hover:duration-100",
						"group-data-open:opacity-100",
						"group-data-open:rotate-0",
					)} />

				</span>
			</PopoverButton>

			<PopoverPanel
				as="nav"
				transition
				className={clsx(
					"pointer-events-auto",
					// Transitions
					"transition-all",
					"ease-in-out",
					"data-closed:opacity-0",
					"data-closed:duration-300",
					"md:data-closed:scale-90",
					"opacity-100",
					"data-open:duration-none",
					"scale-100",
					// Position
					// "data-closed:right-120",
					// "data-closed:right-full",
					"data-closed:-right-full",
					"md:data-closed:right-6",
					"right-0",
					"md:right-6",
					// "right-full",
					"md:origin-top-right",
					"absolute",
					"z-50",
					hasBanner ? [ // BANNER
						hasLogo ? [ // BANNER + LOGO
							"top-13",
							"md:top-17",
						] : [ // BANNER + NO LOGO
							"top-13",
							"md:top-17",
						],
					] : [ // NO BANNER
						hasLogo ? [ // NO BANNER + LOGO
							"top-13",
							"md:top-17",
						] : [ // NO BANNER + NO LOGO
							"top-13",
							"md:top-17",
						]
					],
					// Size & Spacing
					"min-w-60",
					"max-w-lg",
					"rounded-sm",
					"drop-shadow-2xl",
					"drop-shadow-neutral-900/45",
				)}
			>
				{({ close }) => (
					<div className={
						clsx(
							// Appearance
							"rounded-sm",
							"md:rounded",
							// Colours
							"bg-base-1",
							"dark:bg-base-3",
							"dark:outline",
							"dark:-outline-offset-1",
							"dark:outline-base-5/50",
							// Arrow
							"before:absolute",
							"before:z-10",
							"before:-top-2.5",
							"before:right-3.5",

							"before:h-0 before:w-0",
							"before:border-l-11 before:border-r-11",
							"before:border-t-11",
							"before:border-l-transparent before:border-r-transparent",
							"before:border-t-base-1 dark:before:border-t-base-3",
							"before:rotate-180"
						)
					}>
						<section className={
							clsx(
								"py-2",
								"font-platform-labels",
							)
						}>

							{session &&
								<>

									<div className={clsx(
										"px-1.5",
										"flex",
										"flex-col",
										"gap-1"
									)}>
										{/* User Profile Button */}
										<CloseButton
											as={Link}
											href={`/${settings.user_type_name_slug}/${session.username}`}
											className={clsx(
												"flex",
												"items-center",
												"py-2",
												"px-3",
												"gap-2",
												"rounded",
												"hover:bg-platform-accent-500",
												"hover:text-white",
												// Transition
												"hover:transition-none",
												"transition-all",
												"ease-in-out",
												"duration-300",
												"focus:transition-none",
												"focus:outline-4",
												"focus:-outline-offset-2",
												"focus:outline-platform-accent-500",
											)}>
											<UserAvatar session={session} className={clsx(
												"size-8",
											)} />
											<div>

												{session.name &&
													<span className={clsx(
														"block",
														"text-sm",

														"font-bold"
													)}>{session.name}</span>
												}
												<span className={clsx(
													"block",
													"text-sm",

													"text-current/50",
												)}>@{session.username}</span>
											</div>
										</CloseButton>


										{/* Dashboard Button */}
										{/* <CloseButton as={Link} href="/dashboard" className={clsx(
											"flex",
											"items-center",
											// "justify-center",
											"px-3.5",
											"py-2",
											"rounded",
											"text-white",
											"bg-platform-accent-500",
											"font-platform-labels",
											"text-sm",
											"font-bold",
											// States
											"hover:duration-0",
											"hover:bg-platform-accent-700",
											"active:translate-px",
											"active:bg-platform-accent-900",
											// Transition
											"transition-all",
											"ease-in-out",
											"duration-300",
											// Outline
											"outline-transparent",
											"focus:outline-4",
											"focus:outline-offset-2",
											"focus:outline-platform-accent-500",
										)}>
											<Icon name="gaugeHigh" className={clsx(
												"size-4",
												"mr-2",
											)} />
											<span>Dashboard</span>
										</CloseButton> */}


									</div>
								</>
							}
							{session && accountMenuNavigation(session)?.map((item, index) => {
								if (item && item.type == "spacer")
									return <div key={index} className={clsx(
										"border-t",
										"my-2",
										// "border-dashed",
										"mx-0",
										"border-neutral-500/20"
									)} />
								else if (item && item.type == "category")
									return <div key={index} className={clsx(
										"pt-2",
										"pb-1",
										"px-5",
										"font-bold",
										"text-current/30",
										"text-xs"
									)}>
										{item.name}
									</div>
								else if (item && item.href)
									return <CloseButton
										as={Link}
										key={index}
										href={item.href}
										className={
											clsx(
												"flex",
												"items-center",
												"px-5",
												"py-1.5",
												"text-sm",
												"hover:bg-platform-accent-500",
												"dark:hover:bg-platform-accent-700",
												"hover:text-white",
												"hover:duration-0",
												// Transition
												"transition-all",
												"ease-in-out",
												"duration-300",
												"focus:transition-none",
												"focus:outline-4",
												"focus:-outline-offset-4",
												"focus:outline-platform-accent-500",
											)
										}
									>
										{item.icon &&
											<Icon name={item.icon} className={clsx(
												"size-4",
												"mr-2",
												"text-current/30"
											)} />
										}
										<span>
											{item.name}
										</span>
									</CloseButton>
							})}
							{!session && accountMenuAuthNav.map((item, index) => {
								if (item)
									return <AuthLink
										isModal={true}
										modal={item.modal as AuthModalSchema}
										key={index}
										// href={item.href}
										className={
											clsx(
												"flex",
												"items-center",
												"px-4",
												"py-2",
												"text-sm",
												"hover:bg-platform-accent-500",
												"dark:hover:bg-platform-accent-700",
												"hover:text-white",
												"hover:duration-0",
												// Transition
												"transition-all",
												"ease-in-out",
												"duration-300",
												"focus:transition-none",
												"focus:outline-4",
												"focus:-outline-offset-4",
												"focus:outline-platform-accent-500",
											)
										}
										// Because <AuthLink> has a preventDefault on it
										onClick={() => close()}
									>
										{item.icon &&
											<Icon name={item.icon as keyof typeof icons} className={clsx(
												"size-4",
												"mr-2",
												"text-current/30"
											)} />
										}
										<span>
											{item.name}
										</span>
									</AuthLink>
							})}
							{session &&
								// Use a regular anchor tag instead of <Link> because we want to force a refresh
								<CloseButton as={LogoutButton} className={
									clsx(
										"flex",
										"items-center",
										"w-full",
										"text-left",
										"cursor-pointer",
										"px-4",
										"py-2",
										"text-sm",
										"hover:bg-platform-accent-500",
										"dark:hover:bg-platform-accent-700",
										"hover:text-white",
										"hover:duration-0",
										// Transition
										"transition-all",
										"ease-in-out",
										"duration-300",
										"focus:transition-none",
										"focus:outline-4",
										"focus:-outline-offset-4",
										"focus:outline-platform-accent-500",
									)}
								>
									<Icon name="rightFromBracket" className={clsx(
										"size-4",
										"mr-2",
										"text-current/30"
									)} />
									<span>
										{t("auth.logout")}
									</span>
								</CloseButton>
							}
						</section>
						{/* MODE TOGGLER */}
						<section className={
							clsx(
								"flex",
								"px-4",
								"py-2",
								"justify-center",
								"bg-base-2/20",
								"dark:bg-base-2/50",
							)
						}>
							<div className={
								clsx(
									"p-1",
									"gap-x-1",
									"items-center",
									"justify-center",
									"rounded-2xl",
									"bg-base-2/40",
									"dark:bg-base-2",
								)
							} >
								<div
									data-theme={theme}
									className={
										clsx(
											"group",
											"relative",
											"flex",
										)
									}>
									<button className={
										clsx(
											"relative",
											"z-1",
											"peer",
											"peer/system",
											"flex",
											"items-center",
											"justify-center",
											"cursor-pointer",
											"p-1",
											"px-2",
											"rounded-2xl",
											// Transition
											"transition-all",
											"ease-in-out",
											"duration-300",
											// Button Specific
											theme == "system" && "text-white",
											"group-data-[theme=system]:group-hover:text-base-content",
											"hover:text-white!",
										)
									}
										onClick={(e) => (setTheme("system"))}
									>
										<Icon name="desktop" className={
											clsx(
												"size-5",
											)
										} />
									</button>
									<button className={
										clsx(
											"relative",
											"z-1",
											"peer/light",
											"flex",
											"peer",
											"items-center",
											"justify-center",
											"cursor-pointer",
											"p-1",
											"px-2",
											"rounded-2xl",
											// Transition
											"transition-all",
											"ease-in-out",
											"duration-300",
											// Button Specific
											theme == "light" && "text-white",
											"group-data-[theme=light]:group-hover:text-base-content",
											"hover:text-white!",
										)
									}
										onClick={(e) => (setTheme("light"))}
									>
										<Icon name="sun" className={
											clsx(
												"size-5",
											)
										} />
									</button>
									<button className={
										clsx(
											"relative",
											"z-1",
											"peer",
											"peer/dark",
											"flex",
											"items-center",
											"justify-center",
											"cursor-pointer",
											"p-1",
											"px-2",
											"rounded-2xl",
											// Transition
											"transition-all",
											"ease-in-out",
											"duration-300",
											// Button Specific
											theme == "dark" && "text-white",
											"group-data-[theme=dark]:group-hover:text-base-content",
											"hover:text-white!",
										)
									}
										onClick={(e) => (setTheme("dark"))}
									>
										<Icon name="moon" className={
											clsx(
												"size-5",
											)
										} />
									</button>
									<span className={
										clsx(
											// Toggle
											"block",
											"absolute",
											"top-1/2",
											"-translate-1/2",
											"size-7",
											"bg-platform-accent-500",
											"dark:bg-platform-accent-500/50",
											"rounded-full",
											// "-z-1",
											"scale-100",
											"peer-hover:scale-120",
											"dark:peer-hover:bg-platform-accent-500/90",
											"peer-hover/system:left-4.5",
											"peer-hover/light:left-13.5",
											"peer-hover/dark:left-22.5",
											theme == "system" && "left-4.5",
											theme == "light" && "left-13.5",
											theme == "dark" && "left-22.5",
											// Transition
											"transition-all",
											"ease-in-out",
											"duration-300",
										)
									} />
								</div>
							</div>
						</section>
					</div>
				)}
			</PopoverPanel >
		</Popover >
	</div>
}
