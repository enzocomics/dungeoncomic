/**----------------------------------- */
// FUNCTIONS
import clsx from "clsx"
// DATA
import { getSettings } from "@/lib/directus/get-settings"
// UI
import { Select } from "@/components/input/dropdown"
import { Field, Input, Label, Description, ErrorMessage, FieldDescription } from "@/components/input/fieldset"
import { Listbox, ListboxOption } from "@/components/input/listbox"
import { FieldMetadata } from "@conform-to/react"
import { marked } from "marked"
import Icon from "@/styles/icons"
import { ImageCollection } from "@/lib/directus/schema"
import { verifySession } from "@/data/session"
import { Textarea } from "@/components/input/textarea"
import SingleAvatarField from "./list-field-avatar"
import SingleImageField from "./list-field-image"

/**----------------------------------- */
// TYPES

export type SettingsSection = Record<string, {
	legend: string,
	description: string | null,
	fields: Record<string, ListFieldsField>
	type?: string
	hidden?: boolean
}>

type FieldBase = {
	title: string,
	description?: string,
	condition?: boolean,
	value?: string,
	width?: "half" | "full",
	conditions?: {
		fieldKey: string,
		value: string | string[],
		action: "enable" | "disable"
	},
	optional?: boolean
}

type FieldProperties = {
	text: {
		validate?: boolean
		maxLength?: number
		prefix?: string
		suffix?: string
	},
	textarea: {
		initialRows?: number
		validate?: boolean
		maxLength?: number
	},
	email: {
		validate?: boolean
		maxLength?: number
	},
	username: {
		validate?: boolean,
		maxLength?: number
	}
	password: {
		validate?: boolean
		maxLength?: number
	},
	url: {
		validate?: boolean
		maxLength?: number
	},
	select: {
		options: {
			name: string
			value: string | number
		}[],
		ui?: "combobox"
	},
	selectFont: {
		options: {
			name: string
			value: string
		}[]
	},
	selectColor: {
		options: {
			name: string
			value: string
		}[]
	},
	image: {
		validate?: boolean
		ui?: "avatar" | string
		object: ImageCollection | null
	},
	avatar: {
		object: ImageCollection | null
	},
	custom: {},
	blank: {}
}

/**----------------------------------- */
// Create a union of all the possible field shapes from `FieldProperties`
export type ListFieldsField = {
	// Loop through the keys of `FieldProperties` and create an intermediate object with this shape:
	// {
	//   text: BaseField & {
	//     type: "text";
	//   } & FieldProperties["text"];
	// }
	[T in keyof FieldProperties]: FieldBase & {
		type: T
	} & FieldProperties[T]
	// Index the intermediate object with all its keys, which produces a union of the corresponding property types
	// I.E. TextField | UrlField | DropdownField | ImageField
}[keyof FieldProperties]

/** 
 * This function create a nested object that awaits the description of each field in each section with the following shape:
 * {
 * 		sectionName: {
 * 			fields: {
 * 				fieldName: {
 * 					descripton: "markdown-parsed description"
 * 				}
 * 			}
 * 		}
 * }
 * This shape matches the shape of the sections object so that it can be mapped in the same way
 */
export async function getFieldDescriptions(sections: Record<
	string,
	{ fields: Record<string, { description: string | null }> }
>) {
	const resolvedSections = sections
	return Object.fromEntries(
		await Promise.all(
			Object.entries(resolvedSections).map(async ([name, section]) => [
				name,
				{
					fields: Object.fromEntries(
						await Promise.all(
							Object.entries(section.fields).map(async ([fName, field]) => [
								fName,
								{
									description: field.description ? await marked.parse(field.description) : ""
								}
							])
						)
					)
				}
			])
		)
	)
}
/**----------------------------------- */
export function ListFields({
	collection,
	disableAll = false,
	fieldsList,
	fieldset,
	fieldDescriptions,
	inputRefs
}: {
	fieldsList: Record<string, ListFieldsField>
	disableAll?: boolean
	collection?: Awaited<ReturnType<typeof getSettings | typeof verifySession>>
	fieldset?: Required<{
		[x: string]: FieldMetadata<unknown, Record<
			string, Record<string, unknown>
		>, string[]>
	}>
	fieldDescriptions?: Record<string, Record<string, string>>
	inputRefs?: React.RefObject<
		Record<string, HTMLSelectElement | HTMLInputElement | null>
	>

}) {
	// Loop through a fieldsList object and output UI depending on what kind of field it is
	return <>
		{Object.entries(fieldsList).map(([name, singleField], index) => {
			// let value = collection ? collection[name as keyof typeof collect7ion] : null
			let disabled = false

			let value = singleField.value

			// Check if the field has any conditions
			if (singleField.conditions) {
				// Check the value of another field in the same list
				let conditionSetting = collection && collection[
					singleField.conditions.fieldKey as keyof typeof collection
				]

				const values = Array.isArray(singleField.conditions.value)
					? singleField.conditions.value
					: [singleField.conditions.value]

				// // console.log(singleField.conditions.action)

				if (
					!values.includes(String(conditionSetting))
					&&
					singleField.conditions.action !== "disable"
				) {
					disabled = true
				}
			}
			if (singleField.type === "image") {
				switch (singleField.ui) {
					// case ("avatar"):
					// 	return <SingleAvatarField
					// 		key={index}
					// 		singleField={singleField}
					// 		fieldset={fieldset && fieldset[name]}
					// 	/>
					// 	break
					default:
						return <SingleImageField
							key={index}
							singleField={singleField}
							fieldname={name}
							ui={singleField.ui}
							fieldset={fieldset && fieldset[name]}
						/>

				}
			} else if (singleField.type !== "blank")
				return <Field key={index} disabled={disableAll || disabled} className={clsx(
					singleField.width == "full" && [
						"md:col-span-2",
						// "w-full",
						"max-w-prose",
						// "mx-auto"
					]
				)}>
					<Label optional={!!singleField.optional}>
						{singleField.title}
					</Label>

					{/**----------------------------------- */}
					{
						(singleField.type === "text" || singleField.type === "username") &&
						<Input
							// id={fieldset && fieldset[name].name}
							name={fieldset && fieldset[name].name}
							key={fieldset && fieldset[name].key}
							type="text"
							maxLength={singleField.maxLength || 64}
							defaultValue={singleField.value}
							required={!singleField.optional}
							aria-required={!singleField.optional}
							lengthChecker={true}
							prefix={singleField.type == "text" ? singleField.prefix : undefined}
							suffix={singleField.type == "text" ? singleField.suffix : undefined}

							ref={(element) => {
								if (inputRefs)
									inputRefs.current[fieldset && fieldset[name].name || ""] = element as HTMLInputElement
							}}
						/>
					}
					{/**----------------------------------- */}
					{
						singleField.type === "textarea" &&
						<Textarea
							className={clsx(
								"block",
							)}
							// id={fieldset && fieldset[name].name}
							name={fieldset && fieldset[name].name}
							key={fieldset && fieldset[name].key}
							rows={singleField.initialRows || 3}
							maxLength={singleField.maxLength || 1280}
							defaultValue={singleField.value}
							required={!singleField.optional}
							aria-required={!singleField.optional}
							lengthChecker={true}
						/>
					}
					{/**----------------------------------- */}
					{
						singleField.type === "password" &&
						<Input
							// id={fieldset && fieldset[name].name}
							name={fieldset && fieldset[name].name}
							key={fieldset && fieldset[name].key}
							type="password"
							maxLength={singleField.maxLength || 128}
							defaultValue={singleField.value}
							autoComplete="password"
							required={!singleField.optional}
							aria-required={!singleField.optional}
							lengthChecker={true}
						/>
					}
					{/**----------------------------------- */}
					{
						singleField.type === "email" &&
						<Input
							// id={fieldset && fieldset[name].name}
							name={fieldset && fieldset[name].name}
							key={fieldset && fieldset[name].key}
							type="email"
							maxLength={singleField.maxLength || 128}
							defaultValue={singleField.value}
							autoComplete="email"
							required={!singleField.optional}
							aria-required={!singleField.optional}
							lengthChecker={true}
						/>
					}

					{/**----------------------------------- */}
					{
						singleField.type === "url" &&
						<Input
							// id={fieldset && fieldset[name].name}
							name={fieldset && fieldset[name].name}
							key={fieldset && fieldset[name].key}
							type="text"
							defaultValue={singleField.value}
							maxLength={singleField.maxLength || 128}
							required={!singleField.optional}
							aria-required={!singleField.optional}
							lengthChecker={true}
						/>
					}

					{/**----------------------------------- */}
					{
						singleField.type === "select" &&
						<>
							{singleField.ui === "combobox" &&
								<>
									asdf
								</>
							}
							{!singleField.ui &&
								<Select
									// id={fieldset && fieldset[name].name}
									name={fieldset && fieldset[name].name}
									defaultValue={singleField.value}
									inputRefs={inputRefs}
									required={!singleField.optional}
									aria-required={!singleField.optional}
								>
									{singleField.options.map((o, i) => (
										<option key={i}
											value={(o.value)}
										>
											{o.name}
										</option>
									))}
								</Select>
							}
						</>
					}

					{/**----------------------------------- */}
					{
						singleField.type === "selectFont" &&
						<>
							<Listbox
								// id={fieldset && fieldset[name].name}
								name={fieldset && fieldset[name].name}
								loadedValue={singleField.value}
								conformField={fieldset && fieldset[name]}

							>

								{singleField.options.map((o, i) => (

									<ListboxOption key={o.value} value={o.value}
										style={{
											fontFamily: `var(--font-${o.value})`
										}}
										className={clsx(
											"text-2xl"
										)}
									>
										{o.name}
									</ListboxOption>
								))}
							</Listbox>
						</>
					}
					{/**----------------------------------- */}
					{
						singleField.type === "selectColor" &&
						<>
							<Listbox
								// id={fieldset && fieldset[name].name}
								name={fieldset && fieldset[name].name}
								loadedValue={singleField.value}
								conformField={fieldset && fieldset[name]}
							>

								{singleField.options.map((o, i) => (
									<ListboxOption key={o.value} value={o.value}
										style={{
											fontFamily: `var(--font-${o.value})`
										}}

										data-select="color"
										className={clsx(
											"flex",
											"items-center",
											"gap-x-2",
										)}
									>
										<Icon name="circleSolid"
											className={clsx(
												"size-4",
												"rounded-full",
											)}
											style={{
												color: `var(--color-${o.value}-500)`
											}}
										/>
										{o.name}
									</ListboxOption>
								))}
							</Listbox>
						</>
					}
					{
						fieldset &&
						<ErrorMessage>{fieldset[name].errors}</ErrorMessage>
					}
					{fieldDescriptions?.[name].description &&
						<Description dangerouslySetInnerHTML={{
							__html: fieldDescriptions?.[name].description
						}} />
					}
					{/**----------------------------------- */}
				</Field >
			else
				return <div key={index} className={clsx(
					"hidden",
					"md:block",
				)} />
		})}
	</>
}