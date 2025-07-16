import { TLAiChange, TLAiResult, TLAiSerializedPrompt } from '@tldraw/ai'
import { Environment } from './types'
import { IExampleGenerationResponseWithDebug } from './do/openai/schema'

export abstract class TldrawAiBaseService {
	constructor(public env: Environment) {}

	abstract generate(prompt: TLAiSerializedPrompt): Promise<TLAiResult>

	abstract stream(prompt: TLAiSerializedPrompt): AsyncGenerator<TLAiChange>

	abstract generateExamples(prompt: TLAiSerializedPrompt): Promise<IExampleGenerationResponseWithDebug>
}
