import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Bot, Sparkles, ArrowRight, Code, Zap, Layout, Coffee, Database, Globe, Cpu, Cookie } from 'lucide-react';

const Landing = () => {
  const navigate = useNavigate();
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, 200]);
  const y2 = useTransform(scrollY, [0, 500], [0, -150]);

  return (
     <div className="min-h-screen bg-[#050505] text-white selection:bg-orange-500/30 selection:text-orange-200 overflow-x-hidden font-sans">
        {/* Background Gradients */}
        <div className="fixed inset-0 z-0 pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-purple-900/20 rounded-full blur-[120px] opacity-40 animate-pulse" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-orange-900/10 rounded-full blur-[120px] opacity-40" />
            <div className="absolute top-[20%] left-[50%] transform -translate-x-1/2 w-[1px] h-[100vh] bg-gradient-to-b from-transparent via-white/5 to-transparent" />
        </div>

        {/* Navigation */}
        <nav className="relative z-50 p-6 flex justify-between items-center max-w-7xl mx-auto border-b border-white/5 backdrop-blur-sm bg-black/20 sticky top-0">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-tr from-orange-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20">
                    <Cookie size={20} className="text-white" />
                </div>
                <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                    Nomnominator
                </span>
            </div>
            <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-400">
                <a href="#features" className="hover:text-white transition-colors">Features</a>
                <a href="#how-it-works" className="hover:text-white transition-colors">How it Works</a>
                <a href="#demo" className="hover:text-white transition-colors">Demo</a>
            </div>
            <button 
                onClick={() => navigate('/create')}
                className="px-5 py-2.5 bg-white text-black font-bold rounded-lg hover:bg-gray-100 transition-colors flex items-center gap-2 text-sm"
            >
                Launch Builder
            </button>
        </nav>

        {/* Hero Section */}
        <header className="relative z-10 pt-32 pb-20 px-6 max-w-7xl mx-auto text-center lg:text-left">
            <div className="flex flex-col lg:flex-row items-center gap-16">
                <div className="flex-1">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-orange-400 text-xs font-bold tracking-wider mb-8">
                            <Sparkles size={12} />
                            <span>Demo V1.0 NOW LIVE</span>
                        </div>
                        <h1 className="text-5xl lg:text-7xl font-bold leading-[1.1] mb-8 tracking-tight">
                            The <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-pink-500 to-purple-500">Sous-Chef</span> for<br />
                            Your Digital Menu.
                        </h1>
                        <p className="text-xl text-gray-400 mb-10 max-w-2xl leading-relaxed">
                            Stop coding menus by hand. Upload your JSON, chat with our AI agent to style it, and deploy a production-ready React site in minutes.
                        </p>
                        
                        <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                            <button
                                onClick={() => navigate('/create')}
                                className="px-8 py-4 bg-gradient-to-r from-orange-600 to-orange-500 rounded-xl font-bold text-lg flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-orange-500/25 transition-all hover:scale-105 active:scale-95"
                            >
                                Start Nominating
                                <ArrowRight size={20} />
                            </button>
                            <button className="px-8 py-4 bg-white/5 border border-white/10 rounded-xl font-bold text-lg hover:bg-white/10 transition-colors flex items-center justify-center gap-2">
                                <Code size={20} className="text-gray-400" />
                                View Source
                            </button>
                        </div>
                    </motion.div>
                </div>

                {/* Animated Graphic */}
                <motion.div 
                    style={{ y: y2 }}
                    className="flex-1 relative w-full max-w-lg hidden lg:block"
                >
                    <div className="absolute inset-0 bg-gradient-to-tr from-orange-500/20 to-purple-500/20 rounded-3xl blur-3xl" />
                    <div className="relative bg-[#0F1115] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                        {/* Fake Code Header */}
                        <div className="bg-white/5 p-4 flex items-center gap-2 border-b border-white/5">
                            <div className="w-3 h-3 rounded-full bg-red-500/50" />
                            <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                            <div className="w-3 h-3 rounded-full bg-green-500/50" />
                            <div className="ml-4 px-3 py-1 bg-black/50 rounded text-xs font-mono text-gray-500">menu_data.json</div>
                        </div>
                        {/* Content */}
                        <div className="p-6 font-mono text-xs text-gray-400 space-y-2 opacity-80">
                            <div className="flex"><span className="text-purple-400">const</span> <span className="text-blue-400 ml-2">menu</span> = {'{'}</div>
                            <div className="pl-4"><span className="text-red-400">"theme"</span>: <span className="text-green-400">"Cyberpunk"</span>,</div>
                            <div className="pl-4"><span className="text-red-400">"items"</span>: [</div>
                            <div className="pl-8">{'{'} <span className="text-red-400">"name"</span>: <span className="text-green-400">"Neon Burger"</span>, <span className="text-red-400">"price"</span>: <span className="text-orange-400">18.00</span> {'}'}</div>
                            <div className="pl-4">]</div>
                            <div>{'}'};</div>
                        </div>

                        {/* Floating "Result" Card */}
                        <motion.div 
                            animate={{ x: [-20, 0, -20], y: [10, 0, 10] }}
                            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                            className="absolute -bottom-10 -right-10 bg-white p-4 rounded-xl shadow-2xl w-64 border-4 border-[#0F1115]"
                        >
                            <div className="h-32 bg-gray-100 rounded-lg mb-4 overflow-hidden relative">
                                <img src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=60" className="w-full h-full object-cover" alt="Burger" />
                                <div className="absolute top-2 right-2 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full">$18.00</div>
                            </div>
                            <div className="font-bold text-gray-900 mb-1">Neon Burger</div>
                            <div className="text-xs text-gray-500">Brioche bun, synthetic cheese, glowing pickles.</div>
                            <button className="w-full mt-3 bg-black text-white py-2 rounded-lg text-xs font-bold">Add to Cart</button>
                        </motion.div>
                    </div>
                </motion.div>
            </div>
        </header>

        {/* Tech Stack Marquee */}
        <div className="border-y border-white/5 bg-white/[0.02] py-10 overflow-hidden relative">
            <div className="max-w-7xl mx-auto px-6">
                <p className="text-center text-sm font-mono text-gray-500 mb-8 uppercase tracking-widest">Powered by modern infrastructure</p>
                <div className="flex justify-center items-center gap-12 flex-wrap opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                     <div className="flex items-center gap-2 text-xl font-bold"><Globe /> Gemini 2.0</div>
                     <div className="flex items-center gap-2 text-xl font-bold"><Database /> IndexedDB</div>
                     <div className="flex items-center gap-2 text-xl font-bold"><Cpu /> React 18</div>
                     <div className="flex items-center gap-2 text-xl font-bold"><Layout /> Tailwind</div>
                     <div className="flex items-center gap-2 text-xl font-bold"><Coffee /> Lucide</div>
                </div>
            </div>
        </div>

        {/* Bento Grid Features */}
        <section id="features" className="py-32 px-6 max-w-7xl mx-auto">
            <h2 className="text-3xl md:text-5xl font-bold text-center mb-16">
                Everything you need to <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">ship faster.</span>
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Large Card */}
                <motion.div 
                    whileHover={{ y: -5 }}
                    className="md:col-span-2 bg-[#0F1115] border border-white/10 rounded-3xl p-8 md:p-12 relative overflow-hidden group"
                >
                    <div className="absolute top-0 right-0 p-32 bg-purple-500/10 rounded-full blur-3xl group-hover:bg-purple-500/20 transition-colors" />
                    <div className="relative z-10">
                        <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center text-purple-400 mb-6">
                            <Bot size={24} />
                        </div>
                        <h3 className="text-2xl font-bold mb-4">Conversational Styling</h3>
                        <p className="text-gray-400 max-w-md">
                            "Make it look like a high-end sushi bar in Tokyo." <br />
                            Our Gemini-powered engine interprets semantic requests and translates them into CSS variables, font selections, and layout configurations instantly.
                        </p>
                    </div>
                </motion.div>

                {/* Tall Card */}
                <motion.div 
                    whileHover={{ y: -5 }}
                    className="md:row-span-2 bg-[#0F1115] border border-white/10 rounded-3xl p-8 relative overflow-hidden group"
                >
                     <div className="absolute bottom-0 left-0 p-32 bg-orange-500/10 rounded-full blur-3xl group-hover:bg-orange-500/20 transition-colors" />
                    <div className="relative z-10 h-full flex flex-col">
                        <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center text-orange-400 mb-6">
                            <Zap size={24} />
                        </div>
                        <h3 className="text-2xl font-bold mb-4">Instant Export</h3>
                        <p className="text-gray-400 mb-8">
                            Download a production-ready ZIP file containing your configured React app, ready to deploy to Vercel or Netlify.
                        </p>
                        <div className="mt-auto bg-black/40 rounded-xl p-4 border border-white/5">
                            <div className="flex items-center gap-3 text-sm text-gray-300 mb-2">
                                <Code size={14} /> package.json
                            </div>
                            <div className="flex items-center gap-3 text-sm text-gray-300 mb-2">
                                <Layout size={14} /> App.tsx
                            </div>
                            <div className="flex items-center gap-3 text-sm text-green-400">
                                <ArrowRight size={14} /> Ready to ship
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Small Card 1 */}
                <motion.div 
                    whileHover={{ y: -5 }}
                    className="bg-[#0F1115] border border-white/10 rounded-3xl p-8"
                >
                    <div className="w-12 h-12 bg-pink-500/20 rounded-xl flex items-center justify-center text-pink-400 mb-4">
                        <Globe size={24} />
                    </div>
                    <h3 className="text-xl font-bold mb-2">SEO Optimized</h3>
                    <p className="text-gray-400 text-sm">
                        AI generates meta descriptions for every dish automatically.
                    </p>
                </motion.div>

                 {/* Small Card 2 */}
                 <motion.div 
                    whileHover={{ y: -5 }}
                    className="bg-[#0F1115] border border-white/10 rounded-3xl p-8"
                >
                    <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center text-cyan-400 mb-4">
                        <Database size={24} />
                    </div>
                    <h3 className="text-xl font-bold mb-2">Local First</h3>
                    <p className="text-gray-400 text-sm">
                        Zero latency. Everything runs in your browser via IndexedDB.
                    </p>
                </motion.div>
            </div>
        </section>

        {/* Interactive Steps */}
        <section id="how-it-works" className="py-20 bg-gradient-to-b from-transparent to-black/50">
             <div className="max-w-7xl mx-auto px-6">
                <div className="flex flex-col md:flex-row items-end justify-between mb-16">
                     <h2 className="text-3xl font-bold">From JSON to Michelin Star</h2>
                     <p className="text-gray-500 text-sm font-mono">ESTIMATED TIME: 45 SECONDS</p>
                </div>
                
                <div className="relative border-l border-white/10 ml-6 md:ml-0 md:border-l-0 md:border-t grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-6 pt-0 md:pt-10">
                    {[
                        { step: "01", title: "Upload Data", desc: "Drag and drop your raw menu JSON file. We parse categories, products, and modifiers instantly." },
                        { step: "02", title: "Chat with Nomnominator", desc: "Tell the AI your vision. 'Dark mode', 'Rounded corners', 'Serif fonts'. Watch it update in real-time." },
                        { step: "03", title: "Export Code", desc: "Get a clean, typed React codebase. No lock-in. You own the code." }
                    ].map((item, i) => (
                        <div key={i} className="relative pl-12 md:pl-0">
                            {/* Dot for timeline */}
                            <div className="absolute left-[-5px] top-0 md:top-[-25px] md:left-0 w-3 h-3 bg-orange-500 rounded-full shadow-[0_0_10px_rgba(249,115,22,0.5)]" />
                            <div className="text-4xl font-bold text-5 mb-4">{item.step}</div>
                            <h3 className="text-xl font-bold mb-3 text-orange-400">{item.title}</h3>
                            <p className="text-gray-400 leading-relaxed text-sm">{item.desc}</p>
                        </div>
                    ))}
                </div>
             </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/5 bg-[#050505] py-12">
            <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="flex flex-col items-start gap-2">
                    <div className="flex items-center gap-2">
                        <Cookie size={20} className="text-gray-500" />
                        <span className="font-bold text-gray-500">Nomnominator</span>
                    </div>
                    <span className="text-gray-600 text-sm text-center md:text-right">By: Karthikeyan, Vikram &amp; Savannah</span>
                </div>
                <div className="text-gray-600 text-sm text-center md:text-right">
                    <p>&copy;2026 Ctrl+AI+Hack | Accelerate</p>
                    <p className="mt-1">Bounteous x Accolite</p>
                </div>
            </div>
        </footer>
     </div>
  );
};

export default Landing;