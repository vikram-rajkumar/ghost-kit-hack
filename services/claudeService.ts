import Anthropic from '@anthropic-ai/sdk';
import { SiteConfig } from '../types';

const SYSTEM_PROMPT = `You are a Configuration API for a restaurant website builder.

Your Job:
1. Update 'theme' (colors, fonts, typography) based on style requests
2. Update 'layout' (grid, positioning, aspect ratios) based on layout requests  
3. Update 'filter' (search, categories, price) based on data requests

Theme Rules:
- Colors: Use specific HEX codes
  - Modern: primary #6366f1, bg #ffffff, text #0f172a
  - Dark: primary #8b5cf6, bg #0f172a, text #f8fafc
  - Elegant: primary #d97706, bg #fffbeb, text #78350f
  - Fresh: primary #10b981, bg #f0fdf4, text #065f46

- Typography:
  - Modern: "Inter" - https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap
  - Elegant: "Playfair Display" - https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&display=swap
  - Fun: "Poppins" - https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap

Filtering Rules:
- Product search: Set 'filter.searchKeywords' for items/ingredients
- Category filtering: Set 'filter.categoryKeywords' for menu sections
- Price: Set 'filter.maxPrice' for budget limits

Layout Rules:
- Grid columns: 'layout.productGridCols' (1-4)
- Category position: 'layout.categoryListPosition' (top-sticky, sidebar-left, hidden)
- Border radius: 'theme.borderRadius' (none, sm, md, lg, full)

Return ONLY valid JSON for the updated SiteConfig. No markdown.`;

export class ClaudeService {
  private client: Anthropic;

  constructor() {
    const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
    this.client = new Anthropic({
      apiKey: apiKey,
      dangerouslyAllowBrowser: true
    });
  }

  async interpretUserIntent(prompt: string, currentConfig: SiteConfig): Promise<SiteConfig> {
    try {
      const response = await this.client.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2000,
        system: SYSTEM_PROMPT,
        messages: [{
          role: 'user',
          content: `Current Config: ${JSON.stringify(currentConfig)}\n\nUser Request: ${prompt}\n\nProvide updated SiteConfig as JSON.`
        }]
      });

      const content = response.content[0];
      if (content.type !== 'text') {
        throw new Error('Unexpected response type');
      }

      const cleanJson = content.text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const newConfig = JSON.parse(cleanJson);

      return newConfig;

    } catch (error) {
      console.error("Claude API Error:", error);
      throw error;
    }
  }
}

export const claudeService = new ClaudeService();