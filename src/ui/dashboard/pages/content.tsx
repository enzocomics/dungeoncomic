/**----------------------------------- */
// FUNCTIONS
import clsx from "clsx"
// STYLES
import Icon from "@/styles/icons"
// DATA
import type { ImageCollection } from "@/lib/directus/schema"
import { verifySession } from "@/data/session"
import { getSettings } from "@/lib/directus/get-settings"
// UI
import { ComicButton } from "@/components/input/button"
import { PageTitleH1 } from "@/components/page"
import { getFieldDescriptions, ListFieldsField, SettingsSection } from "@/ui/dashboard/functions/list-fields"
import DashboardForm from "@/ui/dashboard/components/client/form"
import { getUsers } from "@/lib/directus/get-users"

/**----------------------------------- */
export default async function ContentPageUI() {
	const sections = await getSections()
	const session = await verifySession()
	const settings = await getSettings()
	const fieldDescriptions = await getFieldDescriptions(sections)
	return <>
		<PageTitleH1 className={clsx(
			"flex",
			"items-center",
		)}>
			<span className={clsx(
				"grow"
			)}>
				Site Content</span>
			{settings.routing_mode === "multiple-multiple" &&
				<ComicButton as="link"
					href={`/${settings.user_type_name_slug}/${session?.username}`}
					className={clsx(
						"w-auto!",
						"text-sm!",
						"h-10",
					)}>
					<Icon name="user" className={clsx(
						"size-4",
						"mr-2"
					)} />
					View Public Profile
				</ComicButton>
			}
		</PageTitleH1>
		<DashboardForm
			collection={{
				name: "settings",
				action: "update",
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

const getDetailFields = async () => {
	const settings = await getSettings()
	return {
		// Details
		homepage_content: {
			title: "Homepage",
			description: "*(Hidden in Single Creator/Single Comic Mode)* <brThe content of your homepage.",
			width: "full",
			type: "textarea",
			value: String(settings.homepage_content) || "",
			validate: true,
			optional: true,
			maxLength: 10000,
			initialRows: 10
		},
		// TODO: need date picker
		date_established: {
			title: "Established Date",
			description: `The official day your project/company launched. \`YYYY-MM-DD\``,
			type: "text",
			width: "full",
			value: settings.date_established || "2026-09-01",
			validate: true,
			optional: true,
			maxLength: 10
		},
		copyright_message: {
			title: "Copyright Message",
			description: `Appears in the site footer along in this format: <br />\`© {year of your established date} {your copyright message}\``,
			type: "textarea",
			width: "full",
			value: settings.copyright_message || "",
			validate: true,
			optional: true,
			maxLength: 360
		},
	} satisfies Record<string, ListFieldsField>
}

const getMetadataFields = async () => {
	const settings = await getSettings()
	const users = await getUsers()

	return {
		// Details
		project_description: {
			title: "Website Description",
			description: "The description that appears when you share this site on social media.<br /><br />",
			type: "textarea",
			value: settings.project_description || "",
			validate: true,
			optional: true,
			maxLength: 200,
			initialRows: 6

		},
		project_thumbnail: {
			title: "Website Thumbnail",
			description: "The image that appears when you share this site on social media.<br /><br />" +
				"**Image Recommendations**:\n" +
				"- 1200x630px (1.91:1 aspect ratio) \n" +
				"- JPEG | PNG | GIF | WEBP\n" +
				"- 1MB max",
			type: "image",
			// width: "full",
			object: settings.project_thumbnail as ImageCollection,
			optional: true,
		},
		project_authors: {
			title: "Website Authors",
			description: "",
			type: "select",
			ui: "combobox",
			options: [],
			optional: true,
			value: ""
		},
	} satisfies Record<string, ListFieldsField>
}



const getSections = async () => {
	return {
		details: {
			legend: "",
			description: null,
			fields: await getDetailFields()
		},
		metadata: {
			legend: "Metadata",
			description: null,
			fields: await getMetadataFields()
		},
	} satisfies SettingsSection
}