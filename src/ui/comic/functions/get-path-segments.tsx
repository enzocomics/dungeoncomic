export const firstPathSegments = (path = "", number = 2) =>
	path.split("/").filter(Boolean).slice(0, number).join("/")

export const lastPathSegment = (path = "", number = 1) =>
	path.split("/").filter(Boolean).at(-number) ?? ""
