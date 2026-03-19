export class TranslationService {
  async translate(text: string, targetLanguage: string): Promise<string> {
    // In a real app we could use a free fallback API or Chrome's new built-in translation API.
    // Here we use a mock translation.
    await new Promise(resolve => setTimeout(resolve, 600));
    return `[${targetLanguage.toUpperCase()}] ${text}`;
  }

  async detectLanguage(text: string): Promise<string> {
    await new Promise(resolve => setTimeout(resolve, 300));
    return 'en'; // default mock
  }
}

export const translationService = new TranslationService();
