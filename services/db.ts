import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { MenuRoot, SiteConfig, Category, Product } from '../types';

interface MenuDB extends DBSchema {
  menu: {
    key: string;
    value: MenuRoot;
  };
}

const DB_NAME = 'nomnominator-db';
const STORE_NAME = 'menu';
const KEY = 'active-menu';

class MenuDatabase {
  private dbPromise: Promise<IDBPDatabase<MenuDB>>;

  constructor() {
    this.dbPromise = openDB<MenuDB>(DB_NAME, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      },
    });
  }

  async saveMenu(data: MenuRoot): Promise<void> {
    const db = await this.dbPromise;
    await db.put(STORE_NAME, data, KEY);
  }

  async loadMenu(file: File): Promise<MenuRoot> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        try {
          const content = e.target?.result as string;
          const data = JSON.parse(content);
          
          // Save to database
          await this.saveMenu(data);
          
          resolve(data);
        } catch (error) {
          reject(new Error('Invalid JSON format'));
        }
      };
      
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  }

  async getMenu(): Promise<MenuRoot | undefined> {
    const db = await this.dbPromise;
    return db.get(STORE_NAME, KEY);
  }

  async updateProduct(updatedProduct: Product): Promise<void> {
    const db = await this.dbPromise;
    const menu = await db.get(STORE_NAME, KEY);
    
    if (!menu) return;

    // Deep update the product in the nested structure
    let found = false;
    const newCategories = menu.categories.map(cat => {
      const productIndex = cat.products.findIndex(p => p.id === updatedProduct.id);
      if (productIndex !== -1) {
        const newProducts = [...cat.products];
        newProducts[productIndex] = updatedProduct;
        found = true;
        return { ...cat, products: newProducts };
      }
      return cat;
    });

    if (found) {
      await db.put(STORE_NAME, { ...menu, categories: newCategories }, KEY);
    }
  }

  // Heuristic Filtering Logic
  async getFilteredMenu(config: SiteConfig): Promise<MenuRoot | null> {
    const db = await this.dbPromise;
    const fullMenu = await db.get(STORE_NAME, KEY);

    if (!fullMenu || !Array.isArray(fullMenu.categories)) {
      return null;
    }

    const { searchKeywords, activeCategoryIds, maxPrice, categoryKeywords } = config.filter;

    // If no filters, return full menu
    if (
        (!searchKeywords || searchKeywords.length === 0) && 
        maxPrice === null && 
        (!activeCategoryIds || activeCategoryIds.length === 0) &&
        (!categoryKeywords || categoryKeywords.length === 0)
    ) {
      return fullMenu;
    }

    const filteredCategories: Category[] = [];

    for (const cat of fullMenu.categories) {
      // 1. Filter by Category ID
      if (activeCategoryIds && activeCategoryIds.length > 0 && !activeCategoryIds.includes(cat.id)) {
        continue;
      }

      // 1.5 Filter by Category Keywords (Name matching)
      if (categoryKeywords && categoryKeywords.length > 0) {
        const catName = cat.name.toLowerCase();
        const matchesCategory = categoryKeywords.some(keyword => catName.includes(keyword.toLowerCase()));
        if (!matchesCategory) {
            continue;
        }
      }

      const filteredProducts: Product[] = [];

      for (const prod of cat.products) {
        // 2. Filter by Price
        if (maxPrice !== null && prod.cost > maxPrice) {
          continue;
        }

        // 3. Filter by Product Keywords
        if (searchKeywords && searchKeywords.length > 0) {
          const searchableText = `${prod.name} ${prod.description} ${prod.modifiers?.map(m => m.name).join(' ') || ''}`.toLowerCase();
          const matches = searchKeywords.some(keyword => searchableText.includes(keyword.toLowerCase()));
          
          if (!matches) continue;
        }

        filteredProducts.push(prod);
      }

      // Only add category if it has products (OR if we explicitly selected this category via keyword and found no matching items due to other filters, we might still want to show empty cat? No, standard is hide empty)
      if (filteredProducts.length > 0) {
        filteredCategories.push({
          ...cat,
          products: filteredProducts
        });
      }
    }

    // Fallback: If filter returns 0 items, return full menu (as per requirements)
    if (filteredCategories.length === 0) {
      // Signal to UI that filter failed to find items (UI logic handles the toast)
      // returning null lets the hook handle the fallback logic
      return null; 
    }

    return { categories: filteredCategories };
  }
}

export const menuDB = new MenuDatabase();