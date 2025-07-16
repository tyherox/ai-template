import { TLAiChange, TLAiResult, TLAiSerializedPrompt } from '@tldraw/ai'
import { Environment } from './types'

export abstract class TldrawAiBaseService {
	constructor(public env: Environment) {}

	/**
	 * Optionally enrich the prompt before sending it to the model.
	 * Default implementation is a no-op pass-through.
	 */
	async enrichPrompt(prompt: TLAiSerializedPrompt): Promise<TLAiSerializedPrompt> {
		return prompt
	}

	abstract generate(prompt: TLAiSerializedPrompt): Promise<TLAiResult & { enrichedPrompt?: string }>

	abstract stream(prompt: TLAiSerializedPrompt): AsyncGenerator<TLAiChange>
}
