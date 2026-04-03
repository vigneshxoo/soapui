import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Package, ShoppingCart, Users, LayoutDashboard, Settings, Command, Clock, X, TerminalSquare, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { HighlightMatch } from "@/components/ui/HighlightMatch";

// Add "keywords" for natural language search matching
const NAV_LINKS = [
  { id: 1, title: "Go to Dashboard", icon: LayoutDashboard, path: "/", keywords: ["home", "main", "start", "index"] },
  { id: 2, title: "Manage Inventory", icon: ShoppingCart, path: "/products", keywords: ["items", "stock", "products", "goods", "shop"] },
  { id: 3, title: "Order History", icon: Package, path: "/salesOrder", keywords: ["sales", "invoices", "past", "receipts", "transactions", "orders"] },
  { id: 4, title: "Employee Directory", icon: Users, path: "/emp", keywords: ["team", "staff", "workers", "people", "hr", "users"] },
  { id: 5, title: "Settings & Preferences", icon: Settings, path: "/settings", keywords: ["config", "account", "profile", "options", "setup"] },
];

const MAX_RECENT_SEARCHES = 5;

// Animation variants for staggered list child animations
const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

export function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const navigate = useNavigate();

  // Load recent searches from local storage initially
  useEffect(() => {
    const saved = localStorage.getItem("command-palette-recent");
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (e) {
        setRecentSearches([]);
      }
    }
  }, []);

  // Handle Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen((open) => !open);
      }
      if (e.key === "Escape") setIsOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Filter links including keyword text for natural language matches
  const filteredLinks = NAV_LINKS.filter((link) => {
    const q = query.toLowerCase();
    return (
      link.title.toLowerCase().includes(q) ||
      link.keywords.some((kw) => kw.includes(q))
    );
  });

  const saveRecentSearch = (searchTerm: string) => {
    if (!searchTerm.trim()) return;
    const newRecent = [searchTerm, ...recentSearches.filter((s) => s !== searchTerm)].slice(0, MAX_RECENT_SEARCHES);
    setRecentSearches(newRecent);
    localStorage.setItem("command-palette-recent", JSON.stringify(newRecent));
  };

  const handleSelect = (path: string, searchTerm: string = query) => {
    saveRecentSearch(searchTerm);
    setIsOpen(false);
    setQuery("");
    navigate(path);
  };

  const clearRecentSearches = (e: React.MouseEvent) => {
    e.stopPropagation();
    setRecentSearches([]);
    localStorage.removeItem("command-palette-recent");
  };

  const removeRecentSearch = (e: React.MouseEvent, searchToRemove: string) => {
    e.stopPropagation();
    const newRecent = recentSearches.filter((s) => s !== searchToRemove);
    setRecentSearches(newRecent);
    localStorage.setItem("command-palette-recent", JSON.stringify(newRecent));
  };

  return (
    <>
      {/* UI Trigger for users who don't know the shortcut */}
      <button
        onClick={() => setIsOpen(true)}
        className="hidden md:flex flex-1 max-w-[240px] items-center gap-2 px-3 py-1.5 text-sm text-slate-400 bg-slate-50 border border-slate-200 hover:border-[#D11C78]/50 hover:bg-white rounded-lg transition-all group"
      >
        <Search size={14} className="group-hover:text-[#D11C78] transition-colors " />
        <span className="flex-1 text-left font-medium">Quick Search...</span>
        <kbd className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-bold text-slate-400 bg-white border border-slate-200 rounded uppercase">
          <Command size={10} /> K
        </kbd>
      </button>

      {/* Palette Overlay */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[9999] flex items-start justify-center pt-[15vh] px-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="relative w-full max-w-[600px] bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col"
            >
              <div className="flex items-center px-4 border-b border-slate-100">
                <Search size={22} className="text-[#D11C78]" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ask a question or search pages..."
                  className="flex-1 px-4 py-4 text-lg text-slate-800 bg-transparent border-none focus:outline-none focus:ring-0 placeholder:text-slate-300"
                />
                <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-1 text-xs font-bold text-slate-400 bg-slate-50 border border-slate-200 rounded">
                  ESC
                </kbd>
              </div>

              <div className="max-h-[350px] overflow-y-auto p-2">
                
                {/* 1. Show Recent Searches only if query is empty */}
                {!query && recentSearches.length > 0 && (
                  <motion.div 
                    initial="hidden" animate="visible"
                    variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
                    className="mb-2"
                  >
                    <div className="flex items-center justify-between px-3 py-2">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                        <Clock size={12} />
                        Recent Searches
                      </p>
                      <button 
                        onClick={clearRecentSearches}
                        className="text-[9px] font-bold text-slate-400 hover:text-red-500 uppercase transition-colors"
                      >
                        Clear All
                      </button>
                    </div>
                    {recentSearches.map((search) => (
                      <motion.button
                        variants={itemVariants}
                        key={search}
                        onClick={() => setQuery(search)}
                        className="w-full flex items-center justify-between px-3 py-2 text-sm text-slate-600 hover:text-slate-900 bg-transparent hover:bg-slate-50 rounded-xl transition-colors group"
                      >
                        <div className="flex items-center gap-3">
                          <TerminalSquare size={14} className="text-slate-300 group-hover:text-slate-500" />
                          <span className="font-medium">{search}</span>
                        </div>
                        <div 
                          className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-white rounded-lg transition-all"
                          onClick={(e) => removeRecentSearch(e, search)}
                        >
                          <X size={14} className="text-slate-400 hover:text-red-500" />
                        </div>
                      </motion.button>
                    ))}
                    
                    <div className="h-px bg-slate-100 mx-3 my-2" />
                  </motion.div>
                )}

                {/* 2. Show Default Suggestions if query is empty */}
                {!query && (
                  <motion.div
                    initial="hidden" animate="visible"
                    variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
                  >
                    <p className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                      <Sparkles size={12} className="text-amber-500" />
                      Suggested Pages
                    </p>
                    {filteredLinks.slice(0, 3).map((link) => {
                      const Icon = link.icon;
                      return (
                        <motion.button
                          variants={itemVariants}
                          key={link.id}
                          onClick={() => handleSelect(link.path, link.title)}
                          className="w-full flex items-center gap-3 px-3 py-3 text-sm text-slate-600 hover:text-slate-900 bg-transparent hover:bg-slate-50 rounded-xl transition-colors group"
                        >
                          <div className="p-2 bg-slate-100 rounded-lg group-hover:bg-white group-hover:shadow-sm transition-all duration-300">
                            <Icon size={16} className="text-slate-500 group-hover:text-[#D11C78]" />
                          </div>
                          <span className="font-semibold">{link.title}</span>
                          <kbd className="ml-auto opacity-0 group-hover:opacity-100 text-[9px] text-slate-400 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded uppercase font-bold transition-opacity">
                            Jump File
                          </kbd>
                        </motion.button>
                      );
                    })}
                  </motion.div>
                )}

                {/* 3. Show Active Search Results */}
                {query && filteredLinks.length > 0 && (
                  <motion.div
                    initial="hidden" animate="visible"
                    variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
                  >
                    <p className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      Search Results
                    </p>
                    {filteredLinks.map((link) => {
                      const Icon = link.icon;
                      
                      // Identify which keyword was matched for hint displaying
                      const matchedKeyword = !link.title.toLowerCase().includes(query.toLowerCase()) 
                          ? link.keywords.find(kw => kw.includes(query.toLowerCase())) 
                          : null;

                      return (
                        <motion.button
                          variants={itemVariants}
                          key={link.id}
                          onClick={() => handleSelect(link.path)}
                          className="w-full flex items-center gap-3 px-3 py-3 text-sm text-slate-600 hover:text-slate-900 bg-transparent hover:bg-slate-50 rounded-xl transition-colors group"
                        >
                          <div className="p-2 bg-slate-100 rounded-lg group-hover:bg-white group-hover:shadow-sm">
                            <Icon size={16} className="text-slate-500 group-hover:text-[#D11C78]" />
                          </div>
                          <div className="flex flex-col items-start flex-1">
                            <span className="font-semibold">
                              <HighlightMatch text={link.title} query={query} />
                            </span>
                            
                            {/* Display matching keyword hints below if the title itself didn't match */}
                            {matchedKeyword && (
                              <span className="text-[10px] text-slate-400 font-medium mt-0.5 flex gap-1 items-center">
                                Matches your term: <HighlightMatch text={matchedKeyword} query={query} />
                              </span>
                            )}
                          </div>
                          <kbd className="ml-auto opacity-0 group-hover:opacity-100 text-[9px] text-slate-400 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded uppercase font-bold transition-opacity">
                            Go
                          </kbd>
                        </motion.button>
                      );
                    })}
                  </motion.div>
                )}

                {/* 4. Display Empty State for No Results */}
                {query && filteredLinks.length === 0 && (
                  <motion.div 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="px-4 py-16 flex flex-col items-center justify-center text-center"
                  >
                    <div className="h-14 w-14 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-300 shadow-sm border border-slate-200/50">
                      <Search size={24} />
                    </div>
                    <h3 className="text-[15px] font-bold text-slate-800 mb-1">No results found</h3>
                    <p className="text-xs text-slate-500 max-w-[250px] leading-relaxed">
                      We couldn't find anything matching "<span className="font-bold text-slate-700">{query}</span>". Try different keywords or browse the sidebar.
                    </p>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
