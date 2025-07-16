import { TLAiSerializedPrompt } from '@tldraw/ai'
import OpenAI from 'openai'
import { buildPromptMessages } from './prompt'
import { IModelResponse, ISimpleEvent, ModelResponse, RESPONSE_FORMAT } from './schema'

const OPENAI_MODEL = 'gpt-5o-2024-08-06'

/**
 * Prompt the OpenAI model with the given prompt. Stream the events as they come back.
 */
export async function generateEvents(
	model: OpenAI,
	prompt: TLAiSerializedPrompt
): Promise<ISimpleEvent[]> {
	const messages = buildPromptMessages(prompt);
	const response = await model.chat.completions.create({
		model: OPENAI_MODEL,
		messages,
		response_format: RESPONSE_FORMAT,
		max_tokens: 128000,
		temperature: 0,
		n: 1,
	})

	const text = response.choices[0]?.message?.content ?? ''
	const json = JSON.parse(text) as IModelResponse

	try {
		ModelResponse.parse(json)
	} catch (err) {
		throw new Error(`Invalid response from OpenAI: ${err}`)
	}

	return json.events
}
