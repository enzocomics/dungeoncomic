"use client"

import { SmallComicButton } from "@/components/input/button"
import { Description, ErrorMessage, Field, Label } from "@/components/input/fieldset"
import Icon from "@/styles/icons"
import { FieldMetadata } from "@conform-to/react"
import clsx from "clsx"
import { marked } from "marked"
import { ChangeEvent, useRef, useState } from "react"
import { ListFieldsField } from "./list-fields"
import Image from "next/image"
import { directusURL } from "@/data/env"

export default function SingleImageField({
	fieldname,
	fieldset,
	singleField,
	ui
}: {
	fieldname?: string
	fieldset?: FieldMetadata<unknown, Record<string, Record<string, unknown>>, string[]>
	singleField?: ListFieldsField
	ui?: "avatar" | string
}) {

	const isAvatar = !!(ui === "avatar")
	const imageType = isAvatar ? "avatar" : "image"


	const imageInputRef = useRef<HTMLInputElement>(null)

	const imageObject = singleField?.type == "image" && singleField.object ? singleField.object : undefined
	const hasImage = !!imageObject

	// Image States
	const [imagePreview, setImagePreview] = useState<string | null>(`${directusURL}/assets/${imageObject?.filename_disk}`)

	const [isImagePreviewing, setImagePreviewing] = useState(false)
	const [clearImage, setClearImage] = useState(false)

	// Image Handlers
	const handleImagePreview = (e: ChangeEvent<HTMLInputElement>) => {
		setClearImage(false)
		setImagePreviewing(true)
		setImagePreview(URL.createObjectURL(e.currentTarget.files?.[0] as Blob))
	}

	const handleImageDelete = () => {
		setImagePreviewing(false)
		setClearImage(true)
		setImagePreview(null)
	}

	return <>
		<Field className={clsx(
			// "md:col-span-2",
			singleField?.width == "full" && [
				"md:col-span-2",
				"max-w-prose",
			]
		)}>
			{singleField?.title &&
				<Label optional={true}>{singleField?.title}</Label>
			}
			<div className={clsx(
				"my-3",
				"flex",
				"flex-col",
				isAvatar && [
					"sm:flex-row",
					"sm:place-content-center"
				],
				"gap-4"
			)}>

				{(hasImage || (!hasImage && isImagePreviewing)) && imagePreview !== null ?
					<div className={clsx(
						"grid",
						isAvatar && "place-content-center",
					)}>
						<div className={clsx(
							"relative",
							isAvatar ? [
								"min-w-32",
								"aspect-square",
								"md:min-w-24",
								"sm:mx-0",
							] : [
								"border-2",
								"border-neutral-200",
								"w-full",
								"rounded",
								"bg-neutral-500/50",
								// "place-content-center",
								"dark:border-white/10",
							],
							"grid",
						)}>
							<Image
								src={imagePreview}
								alt={imageObject?.description || ""}
								width={imageObject?.width || "128"}
								height={imageObject?.height || "128"}
								className={clsx(
									isAvatar ? [
										"w-32",
										"md:w-24",
										"lg:w-32",
										"aspect-square",
										// "h-32",
										"rounded",
										"object-cover"
									] : [
										"w-full",
										"aspect-video",
										"object-contain"
									]
								)}
							/>
							<button type="button" className={clsx(
								"cursor-pointer",
								"active:translate-px",
								"absolute",
								"-top-2",
								"-right-2",
								"drop-shadow-black/50",
								"drop-shadow-sm",
								"size-5",
								"bg-red-500",
								"flex",
								"items-center",
								"justify-center",
								"rounded-full",
								"hover:bg-red-700",
								"hover:duration-0",
								"transition-all",
								"duration-300",
								"ease-in-out",
							)}
								onClick={(e) => handleImageDelete()}
							>
								<Icon name="xmark" className={clsx(
									"size-3",
									"text-white",
								)} />
							</button>
						</div>
					</div>
					:
					<div className={clsx(
						"grid",
						isAvatar && "place-content-center",
					)}>
						<div className={clsx(
							isAvatar ? [
								"min-w-32",
								"aspect-square",
								"md:w-24",
								"lg:w-32",
							] : [
								"w-full",
								// "aspect-video",
							],
							"border-2",
							"border-neutral-400",
							"border-dashed",
							// "flex",
							// "items-center",
							// "justify-center",
							"rounded"
						)}>
							<div className={clsx(
								"p-2",
								"font-platform-labels",
								"flex",
								"items-center",
								"gap-2",
								"text-current/50"
							)}>
								<Icon name="image" className={clsx(
									"size-5",
								)} />
								<span >
									No {imageType} selected
								</span>
							</div>
						</div>
					</div>
				}
				<div className={clsx(
					"grid",
					isAvatar && "place-content-center"
				)}>
					<SmallComicButton
						onClick={() => imageInputRef.current?.click()}
						className={clsx(
							"text-base",
							// "w-64",
							"justify-center",
							"mb-3",
						)}
					>
						Select {imageType} file
					</SmallComicButton>
					<input type="file"
						name={fieldset?.name}
						key={fieldset?.key}
						ref={imageInputRef}
						className={clsx(
							"hidden",
							"mb-0",
							"font-platform-labels",
							"w-full"
						)}
						onChange={(e) => handleImagePreview(e)}
					/>
					<ErrorMessage>{fieldset?.errors}</ErrorMessage>
					<Description dangerouslySetInnerHTML={{
						__html: marked.parse(singleField?.description || "")
					}} />
				</div>
			</div>
		</Field>
		{clearImage &&
			<>
				<input type="hidden"
					name={`${fieldname}_file_clear`}
					value="true"
				/>
				<input type="hidden"
					name={`${fieldname}_id`}
					defaultValue={imageObject?.id}
				/>
			</>
		}
	</>
}