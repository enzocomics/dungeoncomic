"use client"
import * as Headless from "@headlessui/react"
import { Fragment, useState } from "react"

export function Combobox({
	options,
	...props
}: {
	options: [any]
}) {
	const testOptions = [
		{ id: 1, name: 'Durward Reynolds' },
		{ id: 2, name: 'Kenton Towne' },
		{ id: 3, name: 'Therese Wunsch' },
		{ id: 4, name: 'Benedict Kessler' },
		{ id: 5, name: 'Katelyn Rohan' },
	]

	const [selectedOptions, setSelectedOptions] = useState([])

	return <>
		<Headless.Combobox {...props}

		>
			<Headless.ComboboxInput />
			<Headless.ComboboxOptions>


			</Headless.ComboboxOptions>
		</Headless.Combobox>
	</>
}