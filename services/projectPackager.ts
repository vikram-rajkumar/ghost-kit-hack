import JSZip from 'jszip';
import * as FileSaver from 'file-saver';
import { SiteConfig, MenuRoot } from '../types';

// Robust saveAs function to handle different ESM/CJS export structures
const saveAs = (blob: Blob, name: string) => {
  // @ts-ignore - Handle various export shapes of file-saver
  const save = FileSaver.saveAs || FileSaver.default || FileSaver;
  save(blob, name);
};

const RENDERER_CODE = `
import React, { useState, useEffect } from 'react';
import { Utensils, ShoppingBag, X, ArrowLeft, Loader2 } from 'lucide-react';

interface MenuRendererProps {
  config: any;
  categories: any[];
}

const MenuRenderer: React.FC<MenuRendererProps> = ({ config, categories }) => {
  const { theme, layout } = config;
  const [cart, setCart] = useState<any[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [activeCategoryId, setActiveCategoryId] = useState<number>(categories[0]?.id || 0);

  // Dynamic Font Injection
  useEffect(() => {
    if (theme.fontUrl) {
      const linkId = 'dynamic-font-link';
      let link = document.getElementById(linkId) as HTMLLinkElement;
      if (!link) {
        link = document.createElement('link');
        link.id = linkId;
        link.rel = 'stylesheet';
        document.head.appendChild(link);
      }
      link.href = theme.fontUrl;
    }
  }, [theme.fontUrl]);

  // Scroll Spy
  useEffect(() => {
    const handleScroll = () => {
      for (const cat of categories) {
        const el = document.getElementById(\`cat-\${cat.id}\`);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top >= 0 && rect.top < 300) {
            setActiveCategoryId(cat.id);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [categories]);

  const selectedProduct = selectedProductId 
    ? categories.flatMap(c => c.products).find(p => p.id === selectedProductId) 
    : null;

  const radiusClass = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    full: 'rounded-[1.5rem]'
  }[theme.borderRadius as string] || 'rounded-md';

  const gridColsClass = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
  }[layout.productGridCols as number] || 'grid-cols-1 md:grid-cols-2';

  const aspectRatioClass = {
    video: 'aspect-video',
    square: 'aspect-square',
    portrait: 'aspect-[3/4]'
  }[layout.imageAspectRatio as string] || 'aspect-video';

  const scaleMultiplier = {
    'sm': 0.875,
    'md': 1,
    'lg': 1.125
  }[theme.baseFontSize as string || 'md'] || 1;

  const getFontSize = (baseRem: number) => \`\${baseRem * scaleMultiplier}rem\`;

  const hexToRgba = (hex: string, alpha: number) => {
    try {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return \`rgba(\${r}, \${g}, \${b}, \${alpha})\`;
    } catch (e) { return hex; }
  };

  const resolveImageUrl = (product: any) => {
    if (product.metadata) {
      const directUrl = product.metadata.find((item: any) => item.key === "product-image")?.value || null;
      if (directUrl) return directUrl;
      return \`https://picsum.photos/seed/\${product.id}/800/600\`;
    }
    return null;
  };

  const handleAddToCart = (product: any) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { product, quantity: 1, modifiers: [] }];
    });
    setSelectedProductId(null);
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.product.cost * item.quantity), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const Navbar = () => (
    <nav 
      className="sticky top-0 z-40 px-4 py-3 border-b flex items-center justify-between backdrop-blur-md transition-colors duration-300"
      style={{ 
        backgroundColor: hexToRgba(theme.navBackgroundColor, 0.95), 
        borderColor: hexToRgba(theme.textColor, 0.1) 
      }}
    >
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-full text-white shadow-sm" style={{ backgroundColor: theme.primaryColor }}>
          <Utensils size={20} />
        </div>
        <h1 className="font-bold tracking-tight" style={{ color: theme.primaryColor, fontSize: getFontSize(1.25) }}>
          {config.meta.siteName}
        </h1>
      </div>
      <button 
        onClick={() => setIsCartOpen(true)}
        className="relative p-2 rounded-full transition-colors hover:opacity-80"
        style={{ color: theme.textColor }}
      >
        <ShoppingBag size={24} />
        {cartCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-sm">
            {cartCount}
          </span>
        )}
      </button>
    </nav>
  );

  const CartDrawer = () => (
    <>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsCartOpen(false)} />
          <div 
            className="relative w-full max-w-md h-full shadow-2xl flex flex-col transition-colors duration-300"
            style={{ backgroundColor: theme.backgroundColor, color: theme.textColor, fontFamily: theme.fontFamily }}
          >
            <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: hexToRgba(theme.textColor, 0.1) }}>
              <h2 className="text-xl font-bold">Your Order</h2>
              <button onClick={() => setIsCartOpen(false)} className="p-2 rounded-full hover:bg-black/5">
                <X size={24} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-12 opacity-50">
                  <ShoppingBag size={48} className="mx-auto mb-4 opacity-50" />
                  <p>Your cart is empty.</p>
                </div>
              ) : (
                cart.map(item => (
                  <div 
                    key={item.product.id} 
                    className="flex gap-4 p-3 rounded-lg border"
                    style={{ 
                      backgroundColor: theme.cardBackgroundColor, 
                      borderColor: hexToRgba(theme.textColor, 0.1) 
                    }}
                  >
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <h3 className="font-semibold">{item.product.name}</h3>
                        <span className="font-bold">\${(item.product.cost * item.quantity).toFixed(2)}</span>
                      </div>
                      <div className="flex items-center gap-3 mt-3">
                        <div className="flex items-center border rounded-md overflow-hidden" style={{ borderColor: hexToRgba(theme.textColor, 0.2) }}>
                          <button className="px-2 py-1 hover:bg-black/5" onClick={() => setCart(prev => prev.map(i => i.product.id === item.product.id ? {...i, quantity: Math.max(1, i.quantity - 1)} : i))}>-</button>
                          <span className="px-2 text-sm">{item.quantity}</span>
                          <button className="px-2 py-1 hover:bg-black/5" onClick={() => setCart(prev => prev.map(i => i.product.id === item.product.id ? {...i, quantity: i.quantity + 1} : i))}>+</button>
                        </div>
                        <button onClick={() => removeFromCart(item.product.id)} className="text-red-500 text-sm hover:underline">Remove</button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-6 border-t" style={{ borderColor: hexToRgba(theme.textColor, 0.1) }}>
              <div className="flex justify-between items-end mb-4 text-lg font-bold">
                <span>Total</span>
                <span style={{ color: theme.primaryColor }}>\${cartTotal.toFixed(2)}</span>
              </div>
              <button 
                className={\`w-full py-3 text-white font-bold rounded-lg transition-transform active:scale-[0.98] \${cart.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}\`}
                style={{ backgroundColor: theme.primaryColor }}
                disabled={cart.length === 0}
              >
                Checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );

  const ProductDetailModal = () => {
    if (!selectedProduct) return null;
    const imageUrl = resolveImageUrl(selectedProduct);

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedProductId(null)} />
        <div 
          className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl flex flex-col transition-colors duration-300"
          style={{ backgroundColor: theme.backgroundColor, color: theme.textColor, fontFamily: theme.fontFamily }}
        >
           <button 
             onClick={() => setSelectedProductId(null)}
             className="absolute top-4 left-4 z-10 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full backdrop-blur-md transition-all"
           >
             <ArrowLeft size={20} />
           </button>

           <div className="relative w-full aspect-video md:aspect-[21/9] bg-gray-200 shrink-0">
             {imageUrl ? (
                <img src={imageUrl} className="w-full h-full object-cover" alt={selectedProduct.name} />
             ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <Utensils size={48} />
                </div>
             )}
           </div>

           <div className="p-6 md:p-8 flex flex-col flex-1">
              <div className="flex justify-between items-start mb-4">
                <h2 className="font-bold" style={{ fontSize: getFontSize(2) }}>{selectedProduct.name}</h2>
                <span className="font-bold" style={{ color: theme.primaryColor, fontSize: getFontSize(1.5) }}>\${selectedProduct.cost.toFixed(2)}</span>
              </div>

              <div className="prose max-w-none mb-8" style={{ color: theme.textColor, fontSize: getFontSize(1.125) }}>
                 {selectedProduct.aiDescription ? (
                    <div className="relative animate-fade-in">
                        <p className="leading-relaxed">{selectedProduct.aiDescription}</p>
                        <span 
                            className="inline-block mt-2 text-xs font-bold px-2 py-1 rounded-md" 
                            style={{ 
                                backgroundColor: hexToRgba(theme.primaryColor, 0.1),
                                color: theme.primaryColor 
                            }}
                        >
                            ✨ Chef's Highlight
                        </span>
                    </div>
                 ) : (
                    <div className="relative">
                        <p className="leading-relaxed opacity-80 mb-2">
                           {selectedProduct.description || "No description available."}
                        </p>
                    </div>
                 )}
              </div>

              {selectedProduct.modifiers && selectedProduct.modifiers.length > 0 && (
                <div className="mb-8">
                  <h3 className="font-semibold mb-3">Customizations</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedProduct.modifiers.map((mod: any) => (
                        <button key={mod.id} className="px-4 py-2 border rounded-full text-sm hover:opacity-80 transition-opacity" style={{ borderColor: hexToRgba(theme.textColor, 0.2), color: theme.textColor }}>
                            + {mod.name}
                        </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-auto">
                 <button 
                   onClick={() => handleAddToCart(selectedProduct)}
                   disabled={selectedProduct.availability?.isdisabled}
                   className={\`w-full py-4 font-bold text-white rounded-xl shadow-lg transition-transform active:scale-[0.98] \${selectedProduct.availability?.isdisabled ? 'opacity-50 grayscale' : 'hover:brightness-110'}\`}
                   style={{ backgroundColor: theme.primaryColor, fontSize: getFontSize(1.125) }}
                 >
                   {selectedProduct.availability?.isdisabled ? 'Sold Out' : 'Add to Order'}
                 </button>
              </div>
           </div>
        </div>
      </div>
    );
  };

  const TopNavCategories = () => {
    if (layout.categoryListPosition !== 'top-sticky') return null;
    return (
        <div 
          className="sticky top-[64px] z-30 px-4 py-3 shadow-sm backdrop-blur-md overflow-x-auto whitespace-nowrap scrollbar-hide flex gap-3"
          style={{ backgroundColor: hexToRgba(theme.navBackgroundColor, 0.9) }}
        >
          {categories.map((cat: any) => {
            const isActive = activeCategoryId === cat.id;
            return (
              <button 
                key={cat.id}
                onClick={() => document.getElementById(\`cat-\${cat.id}\`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className={\`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 \${isActive ? 'shadow-md scale-105' : 'hover:bg-black/5'}\`}
                style={{ 
                  backgroundColor: isActive ? theme.primaryColor : 'transparent', 
                  color: isActive ? '#fff' : theme.textColor,
                  border: isActive ? 'none' : \`1px solid \${hexToRgba(theme.textColor, 0.1)}\`
                }}
              >
                {cat.name}
              </button>
            )
          })}
        </div>
    )
  }

  const Sidebar = () => {
    if (layout.categoryListPosition === 'hidden' || layout.categoryListPosition === 'top-sticky') return null;
    return (
        <aside 
          className="hidden md:block w-72 flex-shrink-0 border-r sticky top-20 h-[calc(100vh-80px)] overflow-y-auto p-6"
          style={{ borderColor: hexToRgba(theme.textColor, 0.1) }}
        >
            <h3 className="font-bold text-xs uppercase tracking-wider mb-6 opacity-50">Menu Categories</h3>
            <ul className="space-y-2">
                {categories.map((cat: any) => {
                    const isActive = activeCategoryId === cat.id;
                    return (
                        <li key={cat.id}>
                            <button 
                                onClick={() => document.getElementById(\`cat-\${cat.id}\`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                                className="w-full text-left px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium flex justify-between items-center group"
                                style={{ 
                                  color: isActive ? theme.primaryColor : theme.textColor,
                                  backgroundColor: isActive ? hexToRgba(theme.primaryColor, 0.08) : 'transparent' 
                                }}
                            >
                                <span>{cat.name}</span>
                                {isActive && <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: theme.primaryColor }}/>}
                            </button>
                        </li>
                    )
                })}
            </ul>
        </aside>
    );
  };

  return (
    <div 
      id="menu-main-container"
      className="min-h-screen transition-colors duration-300 overflow-y-auto h-screen"
      style={{ backgroundColor: theme.backgroundColor, color: theme.textColor, fontFamily: theme.fontFamily }}
    >
      <Navbar />
      <CartDrawer />
      <ProductDetailModal />
      <TopNavCategories />

      <div className="pt-4 flex max-w-7xl mx-auto">
        {layout.categoryListPosition === 'sidebar-left' && <Sidebar />}
        
        <main className="flex-1 p-4 md:p-8">
          <header className="mb-12 text-center md:text-left pt-4">
            <h1 className="font-extrabold mb-4" style={{ color: theme.primaryColor, fontSize: getFontSize(3) }}>{config.meta.siteName}</h1>
            <p className="max-w-2xl opacity-70 leading-relaxed" style={{ fontSize: getFontSize(1.125) }}>{config.meta.description}</p>
          </header>

          <div className="space-y-16 pb-32">
             {categories.map((cat: any) => (
                <section key={cat.id} id={\`cat-\${cat.id}\`} className="scroll-mt-32">
                   <div className="flex items-center gap-4 mb-8">
                     <h2 className="font-bold" style={{ fontSize: getFontSize(1.8) }}>{cat.name}</h2>
                     <div className="h-px flex-1 rounded-full opacity-10" style={{ backgroundColor: theme.textColor }} />
                   </div>
                   
                   <div className={\`grid gap-8 \${gridColsClass}\`}>
                      {cat.products.map((product: any) => (
                        <div 
                          key={product.id} 
                          onClick={() => setSelectedProductId(product.id)}
                          className={\`group cursor-pointer flex flex-col border \${radiusClass} overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1\`}
                          style={{ 
                            backgroundColor: theme.cardBackgroundColor, 
                            borderColor: hexToRgba(theme.textColor, 0.08) 
                          }}
                        >
                           <div className={\`relative w-full overflow-hidden bg-gray-100 \${aspectRatioClass}\`}>
                              {resolveImageUrl(product) ? (
                                <img src={resolveImageUrl(product)!} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt={product.name} />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-300">
                                   <Utensils size={32} />
                                </div>
                              )}
                              {product.availability?.isdisabled && (
                                <div className="absolute inset-0 bg-black/60 flex items-center justify-center font-bold text-white tracking-widest uppercase">Sold Out</div>
                              )}
                              
                              <div className="absolute bottom-2 right-2 px-3 py-1 rounded-full font-bold text-white shadow-lg backdrop-blur-md" style={{ backgroundColor: hexToRgba(theme.primaryColor, 0.9) }}>
                                \${product.cost}
                              </div>
                           </div>
                           
                           <div className="p-5 flex flex-col flex-1">
                              <h3 className="font-bold leading-tight mb-2 transition-colors group-hover:text-opacity-80" style={{ color: theme.textColor, fontSize: getFontSize(1.125) }}>{product.name}</h3>
                              <p className="line-clamp-2 mb-4 flex-1 opacity-70 leading-relaxed" style={{ fontSize: getFontSize(0.95) }}>{product.aiDescription || product.description}</p>
                              <div className="text-xs font-semibold uppercase tracking-wider opacity-40">Click to customize</div>
                           </div>
                        </div>
                      ))}
                   </div>
                </section>
             ))}
          </div>
        </main>
      </div>
    </div>
  );
};

export default MenuRenderer;
`;

export const generateZip = async (config: SiteConfig, menu: MenuRoot) => {
  const zip = new JSZip();

  // 1. README.md
  const readmeContent = `# ${config.meta.siteName}

## Description
${config.meta.description}

## Project Structure
This project was generated by Nomnominator. It is a React application using Tailwind CSS.

### Key Files
- \`src/data/menu.json\`: Contains your full menu data.
- \`src/MenuRenderer.tsx\`: The main component that renders your menu.
- \`src/App.tsx\`: The entry point that loads the config and data.

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation
1. Open your terminal in this directory.
2. Run \`npm install\` to install dependencies.

### Running the App
Run \`npm start\` to launch the development server.
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### Building for Production
Run \`npm run build\` to create a production-ready bundle in the \`build/\` folder.
`;
  zip.file("README.md", readmeContent);

  // 2. Package.json
  const packageJSON = {
    name: "nomnominator-menu-site",
    version: "1.0.0",
    private: true,
    dependencies: {
      "react": "^18.2.0",
      "react-dom": "^18.2.0",
      "react-scripts": "5.0.1",
      "lucide-react": "^0.263.1",
      "tailwindcss": "^3.3.0",
      "typescript": "^4.9.5",
      "@types/node": "^16.18.0",
      "@types/react": "^18.0.0",
      "@types/react-dom": "^18.0.0"
    },
    scripts: {
      "start": "react-scripts start",
      "build": "react-scripts build",
      "eject": "react-scripts eject"
    },
    browserslist: {
      "production": [
        ">0.2%",
        "not dead",
        "not op_mini all"
      ],
      "development": [
        "last 1 chrome version",
        "last 1 firefox version",
        "last 1 safari version"
      ]
    }
  };
  zip.file("package.json", JSON.stringify(packageJSON, null, 2));

  // 3. tsconfig.json
  const tsConfig = {
    "compilerOptions": {
      "target": "es5",
      "lib": [
        "dom",
        "dom.iterable",
        "esnext"
      ],
      "allowJs": true,
      "skipLibCheck": true,
      "esModuleInterop": true,
      "allowSyntheticDefaultImports": true,
      "strict": true,
      "forceConsistentCasingInFileNames": true,
      "noFallthroughCasesInSwitch": true,
      "module": "esnext",
      "moduleResolution": "node",
      "resolveJsonModule": true,
      "isolatedModules": true,
      "noEmit": true,
      "jsx": "react-jsx"
    },
    "include": [
      "src"
    ]
  };
  zip.file("tsconfig.json", JSON.stringify(tsConfig, null, 2));

  // 4. Public Folder
  zip.file("public/index.html", `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${config.meta.siteName}</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <!-- Dynamic fonts are injected by the App component -->
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root"></div>
  </body>
</html>`);

  // 5. Source Folder
  zip.file("src/index.tsx", `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`);

  zip.file("src/index.css", `@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}`);

  // 6. Data File (Menu JSON)
  zip.file("src/data/menu.json", JSON.stringify(menu, null, 2));

  // 7. App.tsx (The exported one)
  zip.file("src/App.tsx", `import React from 'react';
import MenuRenderer from './MenuRenderer';
import menuData from './data/menu.json';

const CONFIG = ${JSON.stringify(config, null, 2)};

function App() {
  return (
    <MenuRenderer 
      config={CONFIG} 
      categories={menuData.categories} 
    />
  );
}

export default App;`);

  // 8. MenuRenderer.tsx
  zip.file("src/MenuRenderer.tsx", RENDERER_CODE);

  const content = await zip.generateAsync({ type: "blob" });
  saveAs(content, "menu-site.zip");
};