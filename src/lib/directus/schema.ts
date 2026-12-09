/** ------------------------------------------------ **/
// TYPES
import { Settings, User } from "@directus/types"
import { UUID } from "crypto"
import { copyFonts, headersFonts, labelsFonts, monoFonts } from "@/styles/fonts"

/** ------------------------------------------------ **/
// MAIN SCHEMA
// Nested data needs to be typed in the root schema or else it will not be recognized as a relation
// - https://github.com/directus/directus/issues/23604
// Nested schemas are denoted by the tabbed properties
// We'll have to add `prettier-ignore` here to prevent the tabs from getting cleaned up
// prettier-ignore
export interface DirectusSchema {
	comics: ComicsCollection[]
			authors: DirectusUser[]
	pages: PagesCollection[]
			plot_suggestions: PlotSuggestionsCollection[]
			page_branches: PageBranchesCollection[]
			page_likes: PageLikesCollection[]
	comic_panels: ComicPanelsCollection[]
			variables: VariablesCollection[]
	comments: CommentsCollection[]
	directus_users: DirectusUser
	// SETTINGS
	settings: SettingsSingleton
			project_authors: DirectusUser[]
			project_thumbnail: ImageCollection
			project_svg_icon: ImageCollection
			project_apple_icon: ImageCollection
			project_pwa_icon: ImageCollection
			frontpage_comic: ComicsCollection
	directus_settings: DirectusSettings
}
/** ------------------------------------------------ **/

export interface ComicsCollection {
	// Details
	title: string
	slug: string
	description: string
	authors: DirectusUser[] | null
	// Appearance
	logo: ImageCollection | null
	thumbnail: ImageCollection | null
	banner: ImageCollection | null
	accent_color: TailwindColors | null
	display_font: typeof headersFonts // fetch from styles/fonts
	copy_font: typeof copyFonts // fetch from styles/fonts
	// Options
	landing_page: "cover-page" | "first-page" | "last-page" | number
	// Content
	landing_page_content: Text | null
	start_button_text: string | null
	// Meta
	id: number
	user_created: DirectusUser
	date_created: "datetime"
	user_updated: DirectusUser
	date_updated: "datetime"
	// Content
	pages: number[] | PagesCollection[]
	// Fonts
	font_headers: string
	font_labels: string
	font_copy: string
	font_mono: string
}

/** ------------------------------------------------ **/
export interface PagesCollection {
	// Details
	comic: ComicsCollection | number
	comic_pagenum: number
	status: "published" | "scheduled" | "draft" | "private"
	date_published: "datetime"
	title: string
	subtitle: string | null
	description: string | null
	thumbnail: ImageCollection | null
	// Content
	comic_panels: ComicPanelsCollection[]
	// Variables Details
	variables_submit_button_text: string | null
	// Feedback
	plot_prompt: string | null
	plot_suggestions: PlotSuggestionsCollection[]
	allow_user_suggestions: boolean
	allow_user_comments: boolean
	comments: CommentsCollection[]
	// Routing
	prev_pages: PageBranchesCollection[]
	next_pages: PageBranchesCollection[]
	// Meta
	id: ComicsCollection | number
	user_created: DirectusUser
	date_created: "datetime"
	user_updated: DirectusUser
	date_updated: "datetime"
	// Stats
	likes: PageLikesCollection[]
	views: number
}

export interface PlotSuggestionsCollection {
	title: string
	slug: string
	users_voted: DirectusUser[] | string[]
	// Meta
	id: number
	page: PagesCollection | number
	sort: number
	user_created: DirectusUser | string
	date_created: "datetime"
	user_updated: DirectusUser
	date_updated: "datetime"
}

export interface PageBranchesCollection {
	// Meta
	id: number
	sort: number
	sort_next: number
	pages_id: PagesCollection
	linked_pages_id: PagesCollection
}

export interface PageLikesCollection {
	id: number
	pages_id: PagesCollection | number
	directus_users_id: DirectusUser | string
}

/** ------------------------------------------------ **/
export interface ComicPanelsCollection {
	// Content
	panel_image: ImageCollection
	panel_title: string | null
	panel_description: string | null
	// User Input
	variables: VariablesCollection[]
	place_after_variables_submitted: boolean
	// Meta
	id: number
	page_id: PagesCollection
	user_created: DirectusUser
	date_created: "datetime"
	user_updated: DirectusUser
	date_updated: "datetime"
}

export interface VariablesCollection {
	// Content
	name: string
	slug: string
	default_value: string
	value_prefix: string | null
	value_suffix: string | null
	prompt: string | null
	description: string | null
	// Meta
	id: number
	panel_id: ComicPanelsCollection
}

/** ------------------------------------------------ **/
export interface CommentsCollection {
	content: string
	// Relational
	parent_page: PagesCollection | number | null
	children_comments: CommentsCollection[]
	parent_comment: CommentsCollection | number | null
	// Meta
	id: number
	user_created: DirectusUser
	date_created: "datetime"
	user_updated: DirectusUser
	date_updated: "datetime"
}

/** ------------------------------------------------ **/
export interface DirectusUser extends User {
	// Profile
	name: string | null
	description: string | null
	location: string | null
	homepage_url: string | null
	// Account
	id: string
	email: string
	username: string | null
	avatar: ImageCollection
}

/** ------------------------------------------------ **/
export interface DirectusSettings extends Settings {
	public_registration: boolean
}

/** ------------------------------------------------ **/
export interface SettingsSingleton {
	// Meta
	id: UUID
	user_updated: DirectusUser
	date_updated: "datetime"
	// Settings
	project_name: string
	project_url: string | null
	frontpage_comic: ComicsCollection | null
	routing_mode: "single-single" | "single-multiple" | "multiple-multiple"
	// single_comic_site: boolean
	// POST TYPES
	comic_type_name: string
	comic_type_name_plural: string
	comic_type_name_slug: string
	comic_type_name_plural_slug: string
	user_type_name: string
	user_type_name_plural: string
	user_type_name_slug: string
	user_type_name_plural_slug: string
	// Content
	project_logo: ImageCollection | null
	project_banner: ImageCollection | null
	homepage_content: Text | null
	date_established: "datetime"
	copyright_message: string | null
	// Metadata
	project_thumbnail: ImageCollection | null
	project_description: string | null
	project_authors: DirectusUser[] | null
	// Icons
	project_svg_icon: ImageCollection | null
	project_apple_icon: ImageCollection | null
	project_pwa_icon: ImageCollection | null
	// Appearance
	color_accent: TailwindColors
	// Fonts
	font_headers: string
	font_labels: string
	font_copy: string
	font_mono: string
}

/** ------------------------------------------------ **/
export interface ImageCollection {
	id: UUID
	filename_disk: string
	type: string
	width: number
	height: number
	description: string
}

/** ------------------------------------------------ **/
export type TailwindColors =
	| "red"
	| "orange"
	| "amber"
	| "yellow"
	| "lime"
	| "green"
	| "emerald"
	| "teal"
	| "cyan"
	| "sky"
	| "blue"
	| "indigo"
	| "violet"
	| "purple"
	| "fuchsia"
	| "pink"
	| "rose"
	| "slate"
	| "gray"
	| "zinc"
	| "neutral"
	| "stone"
	| "taupe"
	| "mauve"
	| "mist"
	| "olive"
