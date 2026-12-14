"use server"
import { QueryFilter, QuerySort, readItems } from "@directus/sdk"
import { DirectusSchema, PagesCollection } from "./schema"
import { publicClient } from "./clients"
import { cacheTag } from "next/cache"

export const getPages = async ({
	comic,
	filter,
	sort,
	// Pagination
	limit,
	page,
}: {
	comic?: string
	filter?: QueryFilter<DirectusSchema, PagesCollection>
	sort?: QuerySort<DirectusSchema, PagesCollection>
	limit?: number
	page?: number
}) => {
	"use cache"
	const request = await publicClient.request(
		readItems("pages", {
			filter: filter,
			sort: sort,
			limit: limit,
			page: page,
			fields: [
				"comic",
				"comic_pagenum",
				"status",
				"date_published",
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
				"date_created",
				// Stats
				"count(likes)",
				"views",

				// Content
				{
					comic_panels: [
						// Content
						{
							panel_image: [
								"filename_disk",
								"type",
								"width",
								"height",
								"description",
							],
						},
						"panel_title",
						"panel_description",
						// User Input
						{
							variables: [
								"name",
								"slug",
								"default_value",
								"value_prefix",
								"value_suffix",
								"prompt",
								"description",
								"id",
							],
						},
						"place_after_variables_submitted",
					],
				},
			],
		}),
	)
	if (comic && !page) cacheTag(`pages-${comic}`)
	if (comic && page) cacheTag(`pages-${comic}-pagination-${page}`)

	return request
}
