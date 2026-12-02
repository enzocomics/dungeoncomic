"use server"
import { QueryFilter, readItems } from "@directus/sdk"
import { DirectusSchema, PagesCollection } from "./schema"
import { publicClient } from "./clients"
import { cacheTag } from "next/cache"

export const getPages = async (
	filter?: QueryFilter<DirectusSchema, PagesCollection>,
) => {
	"use cache"
	const request = await publicClient.request(
		readItems("pages", {
			filter: filter,
			fields: [
				"comic",
				"comic_pagenum",
				"status",
				"title",
				"subtitle",
				"description",
				{
					thumbnail: [
						"id",
						"filename_disk",
						"type",
						"width",
						"height",
						"description",
					],
				},
				"count(comments)",
			],
		}),
	)
	cacheTag("pages")
	return request
}
