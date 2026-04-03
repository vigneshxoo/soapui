import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion"; // Install via: npm install framer-motion
import { 
  Bell, 
  ShieldCheck, 
  ChevronDown,
  Activity,
  Search,
  Menu
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CommandPalette } from "../ui/CommandPalette";

export function DashBoardHeader() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    const handleMouseMove = (e: MouseEvent) => {
      // Logic for the subtle glow following mouse
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    
    window.addEventListener("scroll", handleScroll);
    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return (
    <header className={cn(
      "fixed top-0 inset-x-0 z-50 transition-all duration-500 ease-in-out",
      isScrolled ? "pt-4 px-4 md:px-8" : "pt-0 px-0"
    )}>
      {/* THE FLOATING GLOW EFFECT */}
      <div 
        className="pointer-events-none fixed inset-0 z-[-1] opacity-40 transition-opacity duration-1000"
        style={{
          background: `radial-gradient(circle 400px at ${mousePos.x}px ${mousePos.y}px, rgba(209, 28, 120, 0.08), transparent 80%)`
        }}
      />

      <motion.div 
        layout
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className={cn(
          "mx-auto flex items-center justify-between transition-all duration-500 relative",
          "border border-slate-200/40 backdrop-saturate-[1.8]",
          isScrolled 
            ? "max-w-6xl h-14 px-4 rounded-[2rem] bg-white/70 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.08)] border-white/40" 
            : "max-w-full h-20 px-6 md:px-12 bg-white/40 backdrop-blur-md border-b"
        )}
      >
        {/* LEFT: LOGO SECTION */}
        <div className="flex items-center gap-4 md:gap-8">
          <Link to="/" className="flex items-center gap-3 group">
            <motion.div 
              whileHover={{ rotate: 5, scale: 1.05 }}
              className="h-9 w-9  flex items-center justify-center overflow-hidden"
            >
              <img src="/Order Management/spinner.gif" alt="Logo" className="h-9 w-9 brightness-200 object-contain" />
            </motion.div>
            
            <div className="flex flex-col">
              <span className="text-sm md:text-lg tracking-wider font-black  text-slate-900 leading-none">
                POWER<span className="text-[#D11C78] uppercase ml-1 tracking-wider">Soap</span>
              </span>
              <div className="hidden sm:flex items-center gap-1.5 mt-0.5">
                <div className="h-1 w-1 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[9px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-widest">Distributor</span>
              </div>
            </div>
          </Link>
        </div>

        {/* CENTER: SEARCH (Hidden on small mobile) */}
        {/* <div className="hidden md:flex flex-2 max-w-sm lg:max-w-md mx-6">
          <div className="relative w-full group">
           
         
          </div>
        </div> */}
           <CommandPalette />

        {/* RIGHT: ACTIONS & USER */}
        <div className="flex items-center gap-1 md:gap-3">
          
          {/* Action Icons */}
          <div className="hidden sm:flex items-center gap-1 pr-2 border-r border-slate-200/50">
             <button className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-[#D11C78]/5 text-slate-500 hover:text-[#D11C78] transition-all">
                <Activity size={16} />
             </button>
             <button className="relative h-8 w-8 flex items-center justify-center rounded-full hover:bg-[#D11C78]/5 text-slate-500 hover:text-[#D11C78] transition-all">
                <Bell size={16} />
                <span className="absolute top-2 right-2 h-1.5 w-1.5 bg-[#D11C78] rounded-full" />
             </button>
          </div>

          {/* Profile Card */}
          <motion.div 
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 p-1 pl-1 pr-2 md:pr-3 bg-white/50 border border-white/20 rounded-full hover:bg-white transition-all cursor-pointer shadow-sm group"
          >
            <div className="h-7 w-7 md:h-8 md:w-8 rounded-full bg-slate-900 flex items-center justify-center border border-white/40 shadow-inner overflow-hidden">
               <ShieldCheck size={14} className="text-white" />
            </div>
            <div className="hidden xs:flex flex-col">
              <span className="text-[10px] md:text-[11px] font-bold text-slate-900 leading-none">Vignesh D.</span>
              <span className="text-[8px] font-black text-[#D11C78] uppercase tracking-[0.1em]">Premium</span>
            </div>
            <ChevronDown size={12} className="text-slate-400 group-hover:translate-y-0.5 transition-transform" />
          </motion.div>

          {/* Mobile Menu Icon */}
          <button className="md:hidden h-9 w-9 flex items-center justify-center rounded-full bg-slate-900 text-white">
            <Menu size={18} />
          </button>

        </div>
      </motion.div>
    </header>
  );
}