export const firstTwoSegments = (path = "") => path.split("/").filter(Boolean).slice(0, 2).join("/")
