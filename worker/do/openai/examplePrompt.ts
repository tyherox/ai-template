import { TLAiSerializedPrompt, asMessage } from '@tldraw/ai'
import {
	ChatCompletionContentPart,
	ChatCompletionDeveloperMessageParam,
	ChatCompletionUserMessageParam,
} from 'openai/resources'
import { getSimpleContentFromCanvasContent } from './getSimpleContentFromCanvasContent'
import { EXAMPLE_GENERATION_SYSTEM_PROMPT } from './system-prompt'

/**
 * Build the messages for example generation prompt.
 */
export function buildExampleGenerationPromptMessages(prompt: TLAiSerializedPrompt) {
	const systemPrompt = buildExampleGenerationSystemPrompt(prompt)
	const developerMessage = buildExampleGenerationDeveloperMessage(prompt)
	const userMessage = buildExampleGenerationUserMessages(prompt)

	return [systemPrompt, developerMessage, userMessage]
}

/**
 * Build the system prompt for example generation.
 */
function buildExampleGenerationSystemPrompt(_prompt: TLAiSerializedPrompt) {
	return {
		role: 'system',
		content: EXAMPLE_GENERATION_SYSTEM_PROMPT,
	} as const
}

function buildExampleGenerationDeveloperMessage(prompt: TLAiSerializedPrompt) {
	const developerMessage: ChatCompletionDeveloperMessageParam & {
		content: Array<ChatCompletionContentPart>
	} = {
		role: 'developer',
		content: [],
	}

	developerMessage.content.push({
		type: 'text',
		text: `The current viewport is: { x: ${prompt.promptBounds.x}, y: ${prompt.promptBounds.y}, width: ${prompt.promptBounds.w}, height: ${prompt.promptBounds.h} }`,
	})

	if (prompt.canvasContent) {
		const simplifiedCanvasContent = getSimpleContentFromCanvasContent(prompt.canvasContent)

		developerMessage.content.push({
			type: 'text',
			text: `Here is the existing whiteboard content that you need to create examples for:\n\n${JSON.stringify(simplifiedCanvasContent.shapes, null, 2)}`,
		})
	}

	return developerMessage
}

/**
 * Build the user messages for example generation.
 */
function buildExampleGenerationUserMessages(prompt: TLAiSerializedPrompt) {
	const userMessage: ChatCompletionUserMessageParam & {
		content: Array<ChatCompletionContentPart>
	} = {
		role: 'user',
		content: [],
	}

	if (prompt.image) {
		userMessage.content.push(
			{
				type: 'image_url',
				image_url: {
					detail: 'auto',
					url: prompt.image,
				},
			},
			{
				type: 'text',
				text: 'Here is a screenshot of the current whiteboard content.',
			}
		)
	}

	userMessage.content.push({
		type: 'text',
		text: `Please generate a training example based on the whiteboard content above. The user prompt is:`,
	})

	for (const message of asMessage(prompt.message)) {
		if (message.type === 'image') {
			userMessage.content.push({
				type: 'image_url',
				image_url: {
					url: message.src!,
				},
			})
		} else {
			userMessage.content.push({
				type: 'text',
				text: `"${message.text}"`,
			})
		}
	}

	userMessage.content.push({
		type: 'text',
		text: `\n\nGenerate a single training example using this exact user prompt and create the corresponding AI response that would have generated the whiteboard content shown above.`,
	})

	return userMessage
}
