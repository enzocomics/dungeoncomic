"use client"
/**----------------------------------- */
// LIBRARIES
import { useActionState, useEffect, useRef, useState } from "react"
// VALIDATION
import { parseWithZod } from "@conform-to/zod/v4"
import { useForm } from "@conform-to/react"
// DATA
// FUNCTIONS
import clsx from "clsx"
// ACTIONS
import { saveDashboardForm } from "@/ui/dashboard/actions/form"
// UI
import { ComicButton } from "@/components/input/button"
import { useChangeStatus } from "@/components/status-message"
import { Legend, FieldGroup2Columns, FieldsetSection, FieldsetDescription, FieldGroup, Fieldset, Input, Field, Label, Description } from "@/components/input/fieldset"
import { dashboardSchema } from "@/ui/dashboard/functions/schema"
import { getFieldDescriptions, ListFields, SettingsSection } from "@/ui/dashboard/functions/list-fields"
import { ListLogoBackdropFields } from "@/ui/dashboard/functions/list-fields-logo-backdrop"

export type CollectionDataAction = "create" | "update"

export type CollectionData = {
	name: string,
	action?: CollectionDataAction,
	itemID?: number
	messages?: {
		submissionSuccess?: string,
		submitButton?: string
	},
	redirect?: string
}

/** ---
 * Builds Dashboard Forms UI
 * 
 * @param sections
 * 
 */
export default function DashboardForm({
	collection,
	descriptions,
	sections
}: {
	collection: CollectionData
	descriptions: Awaited<ReturnType<typeof getFieldDescriptions>>
	sections: SettingsSection
}) {
	// STATUS MESSAGES
	const setStatus = useChangeStatus("")
	const [messageSeen, setMessageSeen] = useState(false)

	// VALIDATION
	const [lastResult, action] = useActionState(saveDashboardForm, undefined)

	// Get the fieldLists from each section
	const fieldLists = Object.values(sections).map(section => section.fields)

	const [form, fields] = useForm({
		lastResult,
		onValidate({ formData }) {
			return parseWithZod(formData, {
				schema: dashboardSchema({
					name: collection.name,
					fieldLists: fieldLists
				})
			})
		},
		onSubmit() {
			setMessageSeen(false)
		},
	})

	const fieldset = fields[collection.name].getFieldset()

	useEffect(() => {
		if (lastResult?.status === "success" && !messageSeen) {
			setStatus("success",
				collection.messages?.submissionSuccess || "Your form has been submitted"
			)
			setMessageSeen(true)
		}
		if (lastResult?.status === "error") {
			// TODO: More meaningful error message
			const errorMessage = lastResult.error?.[""]?.[0]
			setStatus("error", errorMessage)
		}
	}, [lastResult])

	return <>
		<form
			id={form.id}
			onSubmit={form.onSubmit}
			action={action}
			noValidate
			onReset={(e) => {
				e.preventDefault()
			}}
		>

			{Object.entries(sections).map(([name, section], index) => {
				if (!section.hidden) {
					if (section.type == "logoBackdrop")
						return <ListLogoBackdropFields
							key={index}
							logo={section.fields["logo"] || section.fields["project_logo"]}
							backdrop={section.fields["banner"] || section.fields["project_banner"]}
							fieldset={fieldset}
							type={collection.name}
						/>
					else
						return <FieldsetSection key={index}>
							{section.legend &&
								<Legend>{section.legend}</Legend>
							}
							{section.description &&
								<FieldsetDescription
									dangerouslySetInnerHTML={{
										__html: section.description
									}}
								/>
							}
							<FieldGroup2Columns>
								<ListFields
									fieldsList={section.fields}
									fieldset={fieldset}
									fieldDescriptions={descriptions[name].fields}
								/>
							</FieldGroup2Columns>
						</FieldsetSection>
				}
			})}
			<input type="hidden"
				name="schema"
				defaultValue={collection.name}
			/>
			<input type="hidden"
				name="action"
				defaultValue={collection.action}
			/>
			<input type="hidden"
				name="itemID"
				defaultValue={collection.itemID}
			/>
			<input type="hidden"
				name="redirect"
				defaultValue={collection.redirect}
			/>
			<ComicButton as="button" type="submit"
				className={clsx(
					"sticky",
					"bottom-4",
				)}
			>{collection.messages?.submitButton || "Save"}</ComicButton>
		</form >
	</>
}