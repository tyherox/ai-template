import { TLAiChange, TLAiResult, TldrawAiOptions, useTldrawAi } from '@tldraw/ai'
import { Editor } from 'tldraw'
import { ShapeDescriptions } from './transforms/ShapeDescriptions'
import { SimpleCoordinates } from './transforms/SimpleCoordinates'
import { SimpleIds } from './transforms/SimpleIds'

/**
 * A hook that calls `useTldrawAi` with static options.
 *
 * @param editor - (optional) The editor instance to use. If not provided, the hook will try to use the editor from React context.
 */
export function useTldrawAiExample(editor?: Editor) {
	return useTldrawAi({ editor, ...STATIC_TLDRAWAI_OPTIONS })
}

const STATIC_TLDRAWAI_OPTIONS: TldrawAiOptions = {
	// Transforms that will be applied to the prompt before it's
	// sent and to changes as they're received.
	transforms: [SimpleIds, ShapeDescriptions, SimpleCoordinates],
	// A function that calls the backend and return generated examples.
	// See worker/do/OpenAiService.ts#generateExamples for the backend part.
	generate: async ({ prompt, signal }) => {
		const res = await fetch('/generateExamples', {
			method: 'POST',
			body: JSON.stringify(prompt),
			headers: {
				'Content-Type': 'application/json',
			},
			signal,
		})

		const result = await res.json()
		console.log('Generated examples:', result)

		// Return empty changes since we're just generating examples, not modifying the canvas
		return []
	},
	// A function similar to `generate` but that will call generateExamples
	// and log the results to console.
	stream: async function* ({ prompt, signal }) {
		const res = await fetch('/generateExamples', {
			method: 'POST',
			body: JSON.stringify(prompt),
			headers: {
				'Content-Type': 'application/json',
			},
			signal,
		})

		const result = await res.json()
		console.log('Generated examples (stream):', result)

		// Don't yield any changes since we're just generating examples
		return
	},
}
