export interface MenuRoot {
  categories: Category[];
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  images?: ImageAsset[];
  products: Product[];
}

export interface MetadataItem {
  key: string;
  value: string;
}


export interface Product {
  id: number;
  name: string;
  description: string; // Searchable
  aiDescription?: string; // Generated marketing copy
  cost: number;
  basecalories?: number;
  images?: ImageAsset[] | null;
  modifiers?: Modifier[]; // Searchable
  metadata?: MetadataItem[];
  tags?: string[];
  availability?: {
    isdisabled: boolean;
  };
}

export interface ImageAsset {
  filename?: string;
  groupname?: string;
  key?: string;
  value?: string; // URL support
}

export interface Modifier {
  id: number;
  name: string; // e.g., "Add Cheese"
}

export interface SiteConfig {
  meta: {
    siteName: string;
    description: string; // AI generated SEO description
  };
  theme: {
    // Colors are explicit hex codes
    primaryColor: string; 
    backgroundColor: string;
    textColor: string;
    cardBackgroundColor: string;
    navBackgroundColor: string;
    
    // Typography
    fontFamily: string; // e.g. 'Inter', 'Pacifico', 'Playfair Display'
    fontUrl?: string;   // e.g. 'https://fonts.googleapis.com/css2?family=Pacifico&display=swap'
    baseFontSize: 'sm' | 'md' | 'lg'; // Scaling factor
    
    borderRadius: 'none' | 'sm' | 'md' | 'lg' | 'full';
  };
  layout: {
    categoryListPosition: 'sidebar-left' | 'sidebar-right' | 'top-sticky' | 'hidden';
    productGridCols: 1 | 2 | 3 | 4;
    imageAspectRatio: 'video' | 'square' | 'portrait';
  };
  filter: {
    searchKeywords: string[]; 
    categoryKeywords: string[]; // Added for name-based category filtering
    activeCategoryIds: number[]; 
    maxPrice: number | null;
  };
}

export const INITIAL_CONFIG: SiteConfig = {
  meta: {
    siteName: "My Restaurant",
    description: "Welcome to our digital menu."
  },
  theme: {
    primaryColor: '#7e22ce', // Purple-600
    backgroundColor: '#ffffff',
    textColor: '#0f172a', // Slate-900
    cardBackgroundColor: '#ffffff',
    navBackgroundColor: '#ffffff',
    fontFamily: 'Inter',
    fontUrl: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
    baseFontSize: 'md',
    borderRadius: 'md'
  },
  layout: {
    categoryListPosition: 'sidebar-left',
    productGridCols: 2,
    imageAspectRatio: 'video'
  },
  filter: {
    searchKeywords: [],
    categoryKeywords: [],
    activeCategoryIds: [],
    maxPrice: null
  }
};