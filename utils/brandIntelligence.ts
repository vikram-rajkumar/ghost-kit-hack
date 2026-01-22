// Brand Intelligence Generator - Data-driven brand recommendations

export interface MenuAnalysis {
  itemCount: number;
  avgPrice: number;
  priceRange: { min: number; max: number };
  pricePositioning: 'Premium' | 'Mid-Range' | 'Value';
  topCategories: Array<{ category: string; count: number; percentage: string }>;
  diversityScore: string;
}

export interface BrandIntelligence {
  nameStrategies: Array<{ type: string; names: string[] }>;
  colorPalettes: Array<{
    name: string;
    primary: string;
    secondary: string;
    accent: string;
    text: string;
    bg: string;
    reasoning: string;
  }>;
  typographyPairs: Array<{
    name: string;
    heading: { font: string; weight: string; url: string };
    body: { font: string; weight: string; url: string };
    personality: string;
  }>;
  voiceTone: { tone: string; style: string; guidelines: string[] };
  taglineSuggestions: Array<{ text: string; reasoning: string }>;
}

export function analyzeMenuIntelligence(menu: any, salesData: any): MenuAnalysis {
  const items = menu.categories?.flatMap((c: any) => c.products) || [];
  
  const prices = items.map((i: any) => i.cost).filter(Boolean);
  const avgPrice = prices.length > 0 ? prices.reduce((a: number, b: number) => a + b, 0) / prices.length : 0;
  const priceRange = { 
    min: prices.length > 0 ? Math.min(...prices) : 0, 
    max: prices.length > 0 ? Math.max(...prices) : 0 
  };
  
  const categoryCount: Record<string, number> = {};
  items.forEach((item: any) => {
    const cat = item.name || 'Uncategorized';
    categoryCount[cat] = (categoryCount[cat] || 0) + 1;
  });
  
  const topCategories = Object.entries(categoryCount)
    .sort(([, a], [, b]) => (b as number) - (a as number))
    .slice(0, 3)
    .map(([cat, count]) => ({ 
      category: cat, 
      count: count as number, 
      percentage: ((count as number) / items.length * 100).toFixed(1) 
    }));
  
  const pricePositioning: 'Premium' | 'Mid-Range' | 'Value' = avgPrice > 12 ? 'Premium' : avgPrice > 8 ? 'Mid-Range' : 'Value';
  const diversityScore = (Object.keys(categoryCount).length / 10 * 100).toFixed(0);
  
  return {
    itemCount: items.length,
    avgPrice,
    priceRange,
    pricePositioning,
    topCategories,
    diversityScore
  };
}

export function generateBrandIntelligence(menuAnalysis: MenuAnalysis): BrandIntelligence {
  const { pricePositioning } = menuAnalysis;
  
  return {
    nameStrategies: [
      { type: 'Category-Focused', names: ['The Noodle House', 'Noodle Station', 'Modern Noodles'] },
      { type: 'Value-Based', names: pricePositioning === 'Premium' ? ['Elevation Dining', 'The Culinary'] : ['Urban Kitchen', 'City Eats'] },
      { type: 'Experience-Focused', names: ['Late Night Kitchen', 'Midnight Cravings'] }
    ],
    colorPalettes: [
      {
        name: 'Modern Professional',
        primary: '#2563eb',
        secondary: '#1e40af',
        accent: '#3b82f6',
        text: '#1e293b',
        bg: '#ffffff',
        reasoning: 'Clean, trustworthy, professional appeal'
      },
      {
        name: 'Warm & Inviting',
        primary: '#ea580c',
        secondary: '#c2410c',
        accent: '#fb923c',
        text: '#1c1917',
        bg: '#fafaf9',
        reasoning: 'Appetite-stimulating, friendly, approachable'
      },
      {
        name: 'Elegant Premium',
        primary: '#0f172a',
        secondary: '#1e293b',
        accent: '#d97706',
        text: '#0f172a',
        bg: '#f8fafc',
        reasoning: 'Sophisticated, upscale, refined experience'
      }
    ],
    typographyPairs: [
      {
        name: 'Modern Sans',
        heading: { font: 'Inter', weight: '700', url: 'https://fonts.googleapis.com/css2?family=Inter:wght@600;700;800&display=swap' },
        body: { font: 'Inter', weight: '400', url: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500&display=swap' },
        personality: 'Clean, modern, highly readable'
      },
      {
        name: 'Classic Serif',
        heading: { font: 'Playfair Display', weight: '700', url: 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&display=swap' },
        body: { font: 'Source Sans Pro', weight: '400', url: 'https://fonts.googleapis.com/css2?family=Source+Sans+Pro:wght@400;600&display=swap' },
        personality: 'Elegant, sophisticated, traditional'
      }
    ],
    voiceTone: {
      tone: 'Professional',
      style: 'Conversational',
      guidelines: ['Use clear language', 'Emphasize quality', 'Create appetite appeal']
    },
    taglineSuggestions: [
      { text: 'Delivered Fresh, Made Perfect', reasoning: 'Emphasizes quality and convenience' },
      { text: 'Your Kitchen, Our Passion', reasoning: 'Personal connection' }
    ]
  };
}
