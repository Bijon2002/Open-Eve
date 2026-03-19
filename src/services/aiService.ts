export interface AIResponse {
  enhancedPrompt?: string;
  explanation?: string;
  simplifiedPrompt?: string;
  rewrittenText?: string;
  summary?: string;
  grammarFixedText?: string;
  detectedLanguage?: string;
}

export type EnhanceMode = 'clearer' | 'shorter' | 'detailed' | 'professional' | 'beginner' | 'developer' | 'creative' | 'academic';

export class MockAiProvider {
  async enhancePrompt(prompt: string, mode: EnhanceMode): Promise<AIResponse> {
    await this.delay();
    return {
      enhancedPrompt: `[Enhanced] ${prompt} [Mode: ${mode}]`,
      explanation: `We made it more ${mode}.`,
      simplifiedPrompt: `Simply: ${prompt}`
    };
  }

  async fixGrammar(text: string): Promise<AIResponse> {
    await this.delay();
    return {
      grammarFixedText: `[Fixed] ${text}`
    };
  }

  async rewriteText(text: string): Promise<AIResponse> {
    await this.delay();
    return {
      rewrittenText: `[Rewritten] ${text}`
    };
  }

  async summarizeText(text: string): Promise<AIResponse> {
    await this.delay();
    return {
      summary: `[Summary] ${text.substring(0, 50)}...`
    };
  }

  async explainConcept(text: string): Promise<AIResponse> {
    await this.delay();
    return {
      explanation: `[Explanation for] ${text}`
    };
  }

  private delay(ms: number = 800) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Service ready for multi-provider setup.
export const aiService = new MockAiProvider();
