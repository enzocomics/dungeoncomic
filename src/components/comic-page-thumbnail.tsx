import { directusURL } from "@/data/env"
import { getComicPage } from "@/lib/directus/get-comics"
import { getPages } from "@/lib/directus/get-pages"
import Icon from "@/styles/icons"
import clsx from "clsx"
import Image from "next/image"



export default function ComicPageThumbnail({
	page,
	className
}: {
	page?:
	| Awaited<ReturnType<typeof getPages>>[number]
	| Awaited<ReturnType<typeof getComicPage>>
	className?: string
}) {


	// Find the specified thumbnail image
	if (page?.thumbnail) {
		return <></>
	}
	// Fall back to the first comic panel image
	else if (page?.comic_panels && page?.comic_panels.length > 0) {
		const image = page.comic_panels[0].panel_image
		return <>
			<Image
				src={`${directusURL}/assets/${image.filename_disk}`}
				width={image.width}
				height={image.height}
				alt={image.description || ""}
				className={clsx(
					"aspect-square",
					"object-cover",
					"rounded",
					className
				)}
			/>
		</>
	}
	// Fallback to the blank icon
	else {
		return <>
			<div className={clsx(
				"bg-neutral-200/50",
				"dark:bg-neutral-900/50",
				"aspect-square",
				"object-cover",
				"rounded",
				"grid",
				"place-content-center",
				className
			)}>
				<Icon name="image" className={clsx(
					"size-5",
					"opacity-20",
				)} />
			</div>
		</>
	}

}