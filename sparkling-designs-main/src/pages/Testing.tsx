import { useState, useEffect, useRef } from "react";
import {
    ShoppingCart, Package, Users, Globe, User,
    Store, Calendar, FileText, Truck, Mail, ArrowUpRight, Clock, CheckCircle2, AlertCircle, ChevronRight
} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import gsap from "gsap";
import { DashBoardHeader } from "@/components/layout/DashBoardHeader";
import { useQuery } from "@tanstack/react-query";
import { getOrderHistory } from "@/APi/ProductAPi";
import { motion, AnimatePresence } from "framer-motion";
import { SkeletonRow } from "@/components/ui/SkeletonRow";
import { cn } from "@/lib/utils";

const normalizeStatus = (status?: string) => status ? status.toUpperCase() : "PENDING";

const getStatusTheme = (status: string) => {
    switch (normalizeStatus(status)) {
        case "DELIVERED": return "text-emerald-500 bg-emerald-500/10 border-emerald-500/20";
        case "SHIPPED": return "text-blue-500 bg-blue-500/10 border-blue-500/20";
        case "PENDING": return "text-amber-500 bg-amber-500/10 border-amber-500/20";
        default: return "text-rose-500 bg-rose-500/10 border-rose-500/20";
    }
};

export const Testing = () => {
    const containerRef = useRef<HTMLDivElement>(null);
    const cardsRef = useRef<(HTMLAnchorElement | null)[]>([]);
    const navigate = useNavigate();
    const [dateFilter, setDateFilter] = useState("All Time");

    const { data, isLoading } = useQuery({
        queryKey: ["RecentOrderHistory"],
        queryFn: () => getOrderHistory({ page: 1, limit: 5, searchQuery: "" }),
        refetchOnWindowFocus: false,
    });

    const recentOrders = data?.data || [];

    

    useEffect(() => {
        const ctx = gsap.context(() => {
            gsap.from(".hero-text", { opacity: 0, x: -30, duration: 1, stagger: 0.2, ease: "power4.out" });
            gsap.from(".hero-image", { opacity: 0, scale: 0.8, duration: 1.5, ease: "elastic.out(1, 0.5)" });
            gsap.from(cardsRef.current, { 
                opacity: 0, 
                y: 50, 
                stagger: 0.08, 
                duration: 0.8, 
                ease: "back.out(1.7)" 
            });
        }, containerRef);
        return () => ctx.revert();
    }, []);

    const dashboardCards = [
        { id: 1, title: "Inventory", desc: "Stock management", icon: ShoppingCart, link: "products", color: "#3b82f6", bg: "bg-blue-500/5" },
        { id: 2, title: "Orders", desc: "Sales tracking", icon: Package, link: "salesOrder", color: "#10b981", bg: "bg-emerald-500/5" },
        { id: 3, title: "Employees", desc: "Staff directory", icon: Users, link: "emp", color: "#a855f7", bg: "bg-purple-500/5" },
        { id: 4, title: "Retailers", desc: "Partner network", icon: Globe, link: "onboard_reaitler", color: "#f59e0b", bg: "bg-amber-500/5" },
        { id: 5, title: "Analytics", desc: "Business intelligence metrics", icon: Calendar, link: "report", color: "#14b8a6", bg: "bg-teal-500/5", size: "md:col-span-2" },
        { id: 6, title: "Daily Summary", desc: "P&L Snapshot", icon: Store, link: "summery", color: "#06b6d4", bg: "bg-cyan-500/5" },
        { id: 7, title: "Messages", desc: "Internal comms", icon: Mail, link: "message", color: "#ec4899", bg: "bg-pink-500/5" },
    ];

    return (
        <div ref={containerRef} className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-[#D11C78]/10 selection:text-[#D11C78]">
            {/* Ambient Background Elements */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-gradient-to-br from-pink-200/30 to-purple-200/20 blur-[120px]" />
                <div className="absolute bottom-[-5%] left-[-5%] w-[400px] h-[400px] rounded-full bg-gradient-to-tr from-blue-200/30 to-cyan-200/20 blur-[100px]" />
            </div>

            <DashBoardHeader />

            <main className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-12 py-8">
                
                {/* MODERN HERO */}
                <div className="flex flex-col lg:flex-row justify-between items-center gap-12 mb-16 pt-6">
                    <div className="max-w-2xl">
                        <div className="hero-text inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white shadow-sm border border-slate-200 mb-6">
                            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Global Operations Active</span>
                        </div>
                        <h1 className="hero-text text-5xl md:text-7xl font-black tracking-tight leading-[0.9] mb-4">
                            <span className="text-slate-900">Power</span>
                            <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#D11C78] via-[#E82B8C] to-purple-600 ml-2">
                                Soaps
                            </span>
                        </h1>
                        <p className="hero-text text-lg text-slate-500 font-medium max-w-md">
                            Manage your enterprise resources, track real-time logistics, and analyze distribution growth.
                        </p>
                    </div>

                    <div className="hero-image relative hidden lg:block">
                        <div className="absolute inset-0 bg-[#D11C78]/10 blur-[80px] rounded-full animate-pulse" />
                        <img src="/logo.png" className="w-64 h-64 object-contain relative z-10 drop-shadow-[0_20px_50px_rgba(209,28,120,0.3)]" alt="Power Soaps" />
                    </div>
                </div>

                {/* INTERACTIVE BENTO GRID */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-20">
                    {dashboardCards.map((item, index) => (
                        <Link
                            key={item.id}
                            // ref={(el) => (cardsRef.current[index] = el)}
                            to={item.link}
                            className={cn(
                                "group relative p-6 bg-white/60 backdrop-blur-xl border border-white rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.08)] transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]",
                                item.size || "col-span-1"
                            )}
                        >
                            <div className={cn("inline-flex p-4 rounded-2xl mb-12 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3", item.bg)}>
                                <item.icon style={{ color: item.color }} strokeWidth={2} size={28} />
                            </div>
                            
                            <div className="flex justify-between items-end">
                                <div>
                                    <h3 className="text-xl font-bold text-slate-800 mb-1">{item.title}</h3>
                                    <p className="text-xs font-medium text-slate-400">{item.desc}</p>
                                </div>
                                <div className="h-10 w-10 rounded-full bg-slate-900 flex items-center justify-center text-white scale-0 group-hover:scale-100 transition-transform duration-500">
                                    <ChevronRight size={20} />
                                </div>
                            </div>

                            
                            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-slate-100/50 to-transparent rounded-tr-[2.5rem] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />
                        </Link>
                    ))}
                </div>

                {/* RECENT ACTIVITY GLASS SECTION */}
                {/* <section className="bg-white/40 backdrop-blur-md rounded-[3rem] p-8 border border-white shadow-[0_8px_32px_0_rgba(31,38,135,0.03)]">
                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 px-4">
                        <div className="flex items-center gap-5">
                            <div className="h-12 w-12 rounded-2xl bg-white shadow-sm flex items-center justify-center">
                                <Clock className="text-[#D11C78]" size={24} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-black tracking-tight">Recent Orders</h2>
                                <p className="text-sm text-slate-400 font-medium">Live transaction feed</p>
                            </div>
                        </div>

                        <div className="flex gap-2 mt-4 md:mt-0 p-1.5 bg-slate-200/50 rounded-2xl">
                            {["Today", "All Time"].map((opt) => (
                                <button
                                    key={opt}
                                    onClick={() => setDateFilter(opt)}
                                    className={cn(
                                        "px-6 py-2 text-xs font-bold rounded-xl transition-all",
                                        dateFilter === opt ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                                    )}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="overflow-hidden">
                        <table className="w-full">
                            <thead>
                                <tr className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-black border-b border-slate-100">
                                    <th className="px-6 py-4 text-left">Tracking ID</th>
                                    <th className="px-6 py-4 text-left">Logistics Date</th>
                                    <th className="px-6 py-4 text-left">Net Amount</th>
                                    <th className="px-6 py-4 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50/50">
                                {isLoading ? (
                                    Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={i} columns={4} />)
                                ) : (
                                    recentOrders.map((o: any) => (
                                        <tr 
                                            key={o._id} 
                                            onClick={() => navigate(`/order-details/${o._id}`)}
                                            className="group cursor-pointer hover:bg-white/80 transition-all duration-300"
                                        >
                                            <td className="px-6 py-6 font-bold text-slate-800 group-hover:text-[#D11C78]">{o.orderId}</td>
                                            <td className="px-6 py-6 text-slate-500 font-medium">{new Date(o.createdAt).toLocaleDateString()}</td>
                                            <td className="px-6 py-6 font-black text-slate-700">₹{o.totalAmount.toLocaleString()}</td>
                                            <td className="px-6 py-6 text-right">
                                                <span className={cn(
                                                    "px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest border uppercase transition-colors",
                                                    getStatusTheme(o.status)
                                                )}>
                                                    {o.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section> */}
            </main>
        </div>
    );
};