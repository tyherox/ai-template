import { TLAiSerializedPrompt } from '@tldraw/ai'
import OpenAI from 'openai'
import { buildExampleGenerationPromptMessages } from './examplePrompt'
import { IExampleGenerationResponse, IExampleGenerationResponseWithDebug, ExampleGenerationResponse, EXAMPLE_GENERATION_RESPONSE_FORMAT } from './schema'
import { getSimpleContentFromCanvasContent } from './getSimpleContentFromCanvasContent'

const OPENAI_MODEL = 'gpt-4o-2024-08-06'

/**
 * Generate examples from existing whiteboard content and user description
 */
export async function generateExamples(
	model: OpenAI,
	prompt: TLAiSerializedPrompt
): Promise<IExampleGenerationResponseWithDebug> {
	const messages = buildExampleGenerationPromptMessages(prompt);
	const response = await model.chat.completions.create({
		model: OPENAI_MODEL,
		messages,
		response_format: EXAMPLE_GENERATION_RESPONSE_FORMAT,
	})

	const text = response.choices[0]?.message?.content ?? ''
	const json = JSON.parse(text) as IExampleGenerationResponse

	try {
		ExampleGenerationResponse.parse(json)
	} catch (err) {
		throw new Error(`Invalid response from OpenAI: ${err}`)
	}

	// Get the simplified canvas content for debugging
	const simplifiedCanvasContent = prompt.canvasContent 
		? getSimpleContentFromCanvasContent(prompt.canvasContent)
		: null

	// Return the response with debug info
	const responseWithDebug: IExampleGenerationResponseWithDebug = {
		...json,
		debug_info: {
			whiteboard_content: simplifiedCanvasContent,
			viewport: {
				x: prompt.promptBounds.x,
				y: prompt.promptBounds.y,
				width: prompt.promptBounds.w,
				height: prompt.promptBounds.h,
			}
		}
	}

	return responseWithDebug
}
