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

type FormType = "settings" | "theme"

export default async function EditComicTypeUI({
	action,
	comicID,
	formType
}: {
	action: CollectionDataAction
	comicID?: number
	formType?: FormType
}) {
	const settings = await getSettings()
	const sections = await getSections(comicID, formType)
	const fieldDescriptions = await getFieldDescriptions(sections)

	const comicType = settings.comic_type_name

	// Retrieve comic if an ID was provided
	const [comic] = comicID ? await getComics({
		id: {
			_eq: comicID
		}
	}) : [null]

	let comicLink
	switch (settings.routing_mode) {
		case "multiple-multiple": {
			comicLink = `/${settings.comic_type_name_slug}/${comic?.slug}`
		} break

		case "single-multiple": {
			comicLink = `/${comic?.slug}`
		} break
		default: {
			comicLink = "/"
		}
	}

	let headerIcon: keyof typeof icons
	switch (formType) {
		case "settings": {
			headerIcon = "gear"
		} break
		case "theme": {
			headerIcon = "paintbrush"
		} break
		default: {
			headerIcon = "penToSquare"
		}
	}

	return <>
		<PageTitleH1 className={clsx(
			"flex",
			"flex-col",
			"gap-y-4",
			"md:flex-row",
			"items-center",
		)}>


			{action == "create" &&
				<>
					<Icon name={headerIcon} className={clsx(
						"size-5",
						"mr-2",
						"text-base-content/50",
						"inline",
					)} />
					<span>Create New {comicType}</span>
				</>

			}
			{action == "update" &&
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
						<Icon name={headerIcon} className={clsx(
							"size-5",
							"mr-2",
							"text-base-content/50",
							"inline",
						)} />
						{formType == "theme" &&
							<>Look & Feel</>
						}
						{formType == "settings" &&
							<>Settings</>
						}
						{/* <span>Edit: {comic?.title}</span> */}
					</span>
				</div>
			}


			{action == "update" &&
				<ComicButton as="link"
					href={comicLink}
					className={clsx(
						"ml-auto",
						"md:w-auto!",
						"text-sm!",
						"h-9",
					)}>
					<Icon name="eye" className={clsx(
						"size-4",
						"mr-2"
					)} />
					<span className={clsx(
						"whitespace-nowrap"
					)}>
						View {comicType}
					</span>
				</ComicButton>
			}
		</PageTitleH1>
		<DashboardForm
			collection={{
				name: "comics",
				action: action,
				itemID: comicID,
				messages: {
					submissionSuccess: action === "create"
						? `${comicType} has been created.`
						: `${comicType} has been updated.`,
					submitButton: action === "create"
						? `Submit New ${comicType}`
						: `Save Changes`
				},
				redirect: "/dashboard?status=create-comic-success"
			}}
			descriptions={fieldDescriptions}
			sections={sections}
		/>
	</>
}

const getDetailFields = async (comicID?: number) => {
	const settings = await getSettings()
	const comicType = settings.comic_type_name
	const comicTypeSlug = settings.comic_type_name_slug
	const comic = comicID ? await getComic({ id: comicID }) : null

	let slugPrefix = ""
	let slugDescription = ""
	switch (settings.routing_mode) {
		case "single-single": {
			slugPrefix = ""
			slugDescription = await marked.parse(`Your \`${comicType}\`'s URL-friendly name. ***Must be unique***.`)
		}
			break
		case "single-multiple": {
			slugPrefix = `${settings.project_url}/`
			slugDescription = await marked.parse(`Human-readable part of your \`${comicType}\`'s web address. ***Must be unique***.`)
		}
			break
		case "multiple-multiple": {
			slugPrefix = `${settings.project_url}/${comicTypeSlug}/`
			slugDescription = await marked.parse(`Human-readable part of your \`${comicType}\`'s web address. ***Must be unique***.`)
		}
			break
	}

	return {
		title: {
			title: "Title",
			description: await marked.parse(`The name of your \`${comicType}\`.`),
			type: "text",
			validate: true,
			width: "full",
			value: comic?.title || ""
		},
		slug: {
			title: "URL Slug",
			description: slugDescription,
			type: "text",
			validate: true,
			width: "full",
			prefix: slugPrefix,
			maxLength: 32,
			value: comic?.slug || ""
		},
		description: {
			title: "Description",
			description: await marked.parse(`A quick blurb that briefly introduces your \`${comicType}\` to potential readers.`),
			type: "textarea",
			optional: true,
			width: "full",
			maxLength: 640,
			value: comic?.description || ""
		},
		spacer: {
			title: "",
			description: "",
			type: "blank"
		}
	} satisfies Record<string, ListFieldsField>
}

export const getComicLogoBackdropFields = async (comicID?: number) => {
	const comic = comicID ? await getComic({ id: comicID }) : null
	return {
		logo: {
			title: "Logo",
			description: "",
			type: "image",
			validate: true,
			object: comic?.logo || null
		},
		banner: {
			title: "Banner",
			description: "",
			type: "image",
			validate: true,
			object: comic?.banner || null
		},
	} satisfies Record<string, ListFieldsField>
}

export const getComicLookFeelFields = async (comicID?: number) => {
	// Make an array of name: value pairs of all the tailwind colors so we can use them for the seelct menu options
	const colors = Object.entries(colorVariants).map(([name]) => ({
		name: name.charAt(0).toUpperCase() + name.slice(1),
		value: name
	})
	)

	const comic = comicID ? await getComic({ id: comicID }) : null
	// const session = await verifySession()
	return {
		accent_color: {
			title: "Accent Color",
			description: "",
			type: "selectColor",
			options: colors,
			value: comic?.accent_color || "red",
			optional: true
		},

	} satisfies Record<string, ListFieldsField>
}

export const getComicFontFields = async (comicID?: number) => {
	const settings = await getSettings()
	const comic = comicID ? await getComic({ id: comicID }) : null
	return {
		font_headers: {
			title: "Headers Font",
			description: "Page titles will appear in this font. If your website does not have an logo image uploaded, your website title will also appear in this font.",
			type: "selectFont",
			value: comic?.font_headers || settings.font_headers,
			options:
				Object.values(fonts)
					.filter((f) => f.headers) // only filter headers fonts
					.map((f) => (
						{
							name: f.name,
							value: f.slug
						}
					)),
			width: "half",
			optional: true,
		},

		font_labels: {
			title: "Labels Font",
			description: "Input labels, input descriptions, and buttons will appear in this font.",
			type: "selectFont",
			value: comic?.font_labels || settings.font_labels,
			options:
				Object.values(fonts)
					.filter((f) => f.labels) // only filter labels fonts
					.map((f) => (
						{
							name: f.name,
							value: f.slug
						}
					)),
			width: "half",
			optional: true
		},

		font_copy: {
			title: "Text Font",
			description: "Story text, image captions, and body copy will appear in this font",
			type: "selectFont",
			value: comic?.font_copy || settings.font_copy,
			options:
				Object.values(fonts)
					.filter((f) => f.copy) // only filter copy fonts
					.map((f) => (
						{
							name: f.name,
							value: f.slug
						}
					)),
			width: "half",
			optional: true
		},

		font_mono: {
			title: "Mono Font",
			description: "Input fields and story variables will appear in this font.",
			type: "selectFont",
			value: comic?.font_mono || settings.font_mono,
			options:
				Object.values(fonts)
					.filter((f) => f.mono) // only filter mono fonts
					.map((f) => (
						{
							name: f.name,
							value: f.slug
						}
					)),
			width: "half",
			optional: true
		},

	} satisfies Record<string, ListFieldsField>
}

const getSections = async (comicID?: number, formType?: FormType) => {
	const settings = await getSettings()
	return {
		details: {
			legend: ``,
			description: null,
			fields: await getDetailFields(comicID),
			hidden: formType === "theme"
		},
		logoBackdrop: {
			legend: "Logo & Banner",
			description: null,
			fields: await getComicLogoBackdropFields(comicID),
			type: "logoBackdrop",
			hidden: formType === "settings"
		},
		lookFeel: {
			legend: "Look & Feel",
			description: null,
			fields: await getComicLookFeelFields(comicID),
			hidden: formType === "settings"
		},
		fonts: {
			legend: "Fonts",
			description: null,
			fields: await getComicFontFields(comicID),
			hidden: formType === "settings"
		},
	} satisfies SettingsSection
}