import { useState, useEffect, useRef } from "react";
import {
    MapPin, ShoppingCart, Package, Users, Globe, User,
    Store, Calendar, FileText, Truck, Mail, ArrowUpRight, Clock, CheckCircle2, AlertCircle, ChevronRight
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { DashBoardHeader } from "@/components/layout/DashBoardHeader";
import { useQuery } from "@tanstack/react-query";
import { getOrderHistory } from "@/APi/ProductAPi";
import { motion, AnimatePresence } from "framer-motion";
import { SkeletonRow } from "@/components/ui/SkeletonRow";
import { cn } from "@/lib/utils";


const getStatusTheme = (status: string) => {
    switch (normalizeStatus(status)) {
        case "DELIVERED": return "text-emerald-500 bg-emerald-500/10 border-emerald-500/20";
        case "SHIPPED": return "text-blue-500 bg-blue-500/10 border-blue-500/20";
        case "PENDING": return "text-amber-500 bg-amber-500/10 border-amber-500/20";
        default: return "text-rose-500 bg-rose-500/10 border-rose-500/20";
    }
};

const normalizeStatus = (status?: string) => status ? status.toUpperCase() : "PENDING";

const getStatusIcon = (status: string) => {
    switch (normalizeStatus(status)) {
        case "DELIVERED": return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />;
        case "SHIPPED": return <Truck className="h-3.5 w-3.5 text-blue-500" />;
        case "PENDING": return <Clock className="h-3.5 w-3.5 text-amber-500" />;
        default: return <AlertCircle className="h-3.5 w-3.5 text-red-500" />;
    }
};

const getStatusStyles = (status: string) => {
    switch (normalizeStatus(status)) {
        case "DELIVERED": return "bg-emerald-50 text-emerald-700 border-emerald-200";
        case "SHIPPED": return "bg-blue-50 text-blue-700 border-blue-200";
        case "PENDING": return "bg-amber-50 text-amber-700 border-amber-200";
        default: return "bg-red-50 text-red-700 border-red-200";
    }
};

export const DashBoard = () => {
    const containerRef = useRef<HTMLDivElement>(null);
    const heroContentRef = useRef<HTMLDivElement>(null);
    const logoContainerRef = useRef<HTMLDivElement>(null);
    const logoRef = useRef<HTMLImageElement>(null);
    const titleRef = useRef<HTMLImageElement>(null);
    const cardsRef = useRef<(HTMLAnchorElement | null)[]>([]);
    const recentOrdersRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

    // Quick Date Filters
    const [dateFilter, setDateFilter] = useState("All Time");
    const dateOptions = ["Today", "This Week", "This Month", "All Time"];

    // Fetch Recent Orders (Limit to 5)
    const { data, isLoading } = useQuery({
        queryKey: ["RecentOrderHistory"],
        queryFn: () => getOrderHistory({ page: 1, limit: 5, searchQuery: "" }),
        refetchOnWindowFocus: false,
    });

    const recentOrders = data?.data || [];

    useEffect(() => {
        const ctx = gsap.context(() => {
            const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
             gsap.from(".hero-text", { opacity: 0, x: -30, duration: 1, stagger: 0.2, ease: "power4.out" });

            // Set initial states
            gsap.set(logoRef.current, { rotation: -180, scale: 0.5, opacity: 0 });
            // gsap.set(titleRef.current, { y: 20, opacity: 0 });
            gsap.set(cardsRef.current, { opacity: 0, y: 40, scale: 0.98 });

            // Initial state for recent orders section
            // gsap.set(recentOrdersRef.current, { opacity: 0, y: 30 });

            // 1. Hero Content Animation
            tl.fromTo(
                heroContentRef.current?.children ? Array.from(heroContentRef.current.children) : [],
                { opacity: 0, y: 30 },
                { opacity: 1, y: 0, duration: 1, stagger: 0.1 }
            )
                // 2. Logo & Title Animation
                .to(logoRef.current, {
                    rotation: 0,
                    scale: 1,
                    opacity: 1,
                    duration: 1.2,
                    ease: "back.out(1.2)"
                }, "-=0.8")
                // .to(titleRef.current, {
                //     y: 0,
                //     opacity: 1,
                //     duration: 0.8,
                // }, "-=1.0")
                // 3. Bento Grid Cards Animation
                .to(cardsRef.current, {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.10,
                    stagger: 0.05,
                }, "-=0.6")
                // 4. Recent Orders Animation
                .to(recentOrdersRef.current, {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                }, "-=0.6");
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
        <div ref={containerRef} className="min-h-screen bg-slate-50/50 text-slate-900 font-sans relative overflow-x-hidden">
            {/* Soft background gradient blobs */}
            <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-pink-100/40 blur-[100px] pointer-events-none z-0"></div>
            <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-100/40 blur-[100px] pointer-events-none z-0"></div>

            <DashBoardHeader />
            <main className="relative z-10 p-4 sm:p-6 md:p-8 lg:p-12 max-w-[1400px] mx-auto min-h-[calc(100vh-80px)] flex flex-col justify-start">

                {/* HERO SECTION */}
                <div className="mb-10 lg:mb-16 flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mt-4 md:mt-8">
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

                    
                    </div>


                    {/* LOGO + TITLE */}
                    <div
                        ref={logoContainerRef}
                        className="relative w-[240px] lg:w-[320px] h-[180px] lg:h-[220px] hidden md:flex items-center justify-center shrink-0"
                    >
                        <img
                            ref={logoRef}
                            src="/logo.png"
                            alt="Logo"
                            className="absolute sm:w-[250px] w-[200px] lg:w-[350px] drop-shadow-2xl z-10"
                        />
                        <img
                            ref={titleRef}
                            src="/title.png"
                            alt="Title"
                            className="absolute sm:w-[250px] top-[35%] lg:top-[30%] w-[160px] lg:w-[350px] opacity-90 drop-shadow-md mix-blend-multiply"
                        />
                    </div>
                </div>

                {/* PREMIUM BENTO GRID */}
             
                <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-20">
                    {dashboardCards.map((item, index) => (
                        <Link
                            key={item.id}
                            ref={(el) => (cardsRef.current[index] = el)}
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

                {/* RECENT ORDERS ACTIVITY SECTION */}
                <section className="bg-white/40 backdrop-blur-md rounded-[3rem] p-8 border border-white shadow-[0_8px_32px_0_rgba(31,38,135,0.03)]">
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
                </section>

            </main>
        </div>
    );
};