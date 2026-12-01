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
import { ImageCollection } from "@/lib/directus/schema"


export default async function EditComicContentUI({
	comicID,
}: {
	comicID?: number
}) {
	const settings = await getSettings()
	const sections = await getSections(comicID)
	const fieldDescriptions = await getFieldDescriptions(sections)

	const comicType = settings.comic_type_name

	// Retrieve comic if an ID was provided
	const [comic] = comicID ? await getComics({
		id: {
			_eq: comicID
		}
	}) : [null]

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

					<span>Content</span>
				</span>
			</div>
		</PageTitleH1>

		<DashboardForm
			collection={{
				name: "comics",
				action: "update",
				itemID: comicID,
				messages: {
					submissionSuccess: `Content has been updated.`,
					submitButton: `Save Changes`
				},
			}}
			descriptions={fieldDescriptions}
			sections={sections}
		/>
	</>
}


const getDetailFields = async (comicID?: number) => {
	const comic = comicID ? await getComic({ id: comicID }) : null

	return {
		// Details
		landing_page_content: {
			title: "Landing Page Content",
			description: "",
			width: "full",
			type: "textarea",
			value: String(comic?.landing_page_content) || "",
			validate: true,
			optional: true,
			maxLength: 10000,
			initialRows: 10
		},
		// TODO: need date picker
		start_button_text: {
			title: "Start Button Text",
			description: ``,
			type: "text",
			width: "full",
			value: String(comic?.start_button_text) || "",
			validate: true,
			optional: true,
			maxLength: 64
		},
	} satisfies Record<string, ListFieldsField>
}


const getMetadataFields = async (comicID?: number) => {
	const comic = comicID ? await getComic({ id: comicID }) : null

	return {
		// 		// Details
		// 		meta_description: {
		// 			title: "Comic Description",
		// 			description: "The description that appears when you share this site on social media.<br /><br />",
		// 			type: "textarea",
		// 			value: comic?.description || "",
		// 			validate: true,
		// 			optional: true,
		// 			maxLength: 200,
		// 			initialRows: 6
		// 		},
		// meta_thumbnail: {
		// 	title: "Comic Thumbnail",
		// 	description: "The image that appears when you share your comic on social media.<br /><br />" +
		// 		"**Image Recommendations**:\n" +
		// 		"- 1200x630px (1.91:1 aspect ratio) \n" +
		// 		"- JPEG | PNG | GIF | WEBP\n" +
		// 		"- 1MB max",
		// 	type: "image",
		// 	// width: "full",
		// 	object: comic?.thumbnail as ImageCollection,
		// 	optional: true,
		// },
		// project_authors: {
		// 	title: "Website Authors",
		// 	description: "",
		// 	type: "select",
		// 	ui: "combobox",
		// 	options: [],
		// 	optional: true,
		// 	value: ""
		// },
	} satisfies Record<string, ListFieldsField>
}


const getSections = async (comicID?: number) => {

	return {
		details: {
			legend: "",
			description: null,
			fields: await getDetailFields(comicID)
		},
		// metadata: {
		// 	legend: "Metadata",
		// 	description: null,
		// 	fields: await getMetadataFields(comicID)
		// },
	} satisfies SettingsSection
}