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
			description: "",
			width: "full",
			type: "textarea",
			value: String(settings.homepage_content) || "",
			validate: true,
			optional: true,
			maxLength: 10000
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
		// TODO: need date picker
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



const getSections = async () => {
	return {
		details: {
			legend: "",
			description: null,
			fields: await getDetailFields()
		},
	} satisfies SettingsSection
}