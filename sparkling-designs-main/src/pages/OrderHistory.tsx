import { useState, useEffect, useRef } from "react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import {
  Package,
  Clock,
  CheckCircle2,
  Truck,
  AlertCircle,
  ShoppingBag,
  IndianRupee,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Filter,
  Search,
  X
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { getOrderHistory } from "@/APi/ProductAPi";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import gsap from "gsap";
import { motion, AnimatePresence } from "framer-motion";
import { SkeletonRow } from "@/components/ui/SkeletonRow";
import { HighlightMatch } from "@/components/ui/HighlightMatch";
import { InventoryManagement_Nav } from "@/components/layout/navconfig/navConfig";
import Counter from "@/data/animatercounter";

/* ---------------- helpers ---------------- */

const normalizeStatus = (status?: string) =>
  status ? status.toUpperCase() : "PENDING";

const getStatusIcon = (status: string) => {
  switch (normalizeStatus(status)) {
    case "DELIVERED":
      return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
    case "SHIPPED":
      return <Truck className="h-4 w-4 text-blue-500" />;
    case "PENDING":
      return <Clock className="h-4 w-4 text-amber-500" />;
    default:
      return <AlertCircle className="h-4 w-4 text-red-500" />;
  }
};

const getStatusStyles = (status: string) => {
  switch (normalizeStatus(status)) {
    case "DELIVERED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "SHIPPED":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "PENDING":
      return "bg-amber-50 text-amber-700 border-amber-200";
    default:
      return "bg-red-50 text-red-700 border-red-200";
  }
};

/* ---------------- component ---------------- */

const OrderHistory = () => {
  const navigate = useNavigate();

  /* pagination */
  const [page, setPage] = useState(1);
  const limit = 10;

  /* search (UI vs API) */
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  
  /* Filter state */
  const [activeFilter, setActiveFilter] = useState("All");

  /* debounce search */
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput]);

  /* data fetch */
  const { data, isLoading } = useQuery({
    queryKey: ["OrderHistory", page, searchQuery],
    queryFn: () => getOrderHistory({ page, limit, searchQuery }),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: false,
    select: (res) => ({
      data: res.data,
      pagination: res.pagination,
    }),
  });

  const allOrders = data?.data || [];
  
  // Local Filter Logic (Filters the current paginated view)
  const orders = allOrders.filter((order: any) => {
    if (activeFilter === "All") return true;
    return normalizeStatus(order.status) === activeFilter.toUpperCase();
  });

  const pagination = data?.pagination;

  /* stats */
  const totalOrders = pagination?.total || 0;
  const totalBoxes = allOrders.reduce((a: any, o: any) => a + o.totalBoxes, 0);
  const totalSpent = allOrders.reduce((a: any, o: any) => a + o.totalAmount, 0);

  /* GSAP (hero once, rows on change) */
  const heroRef = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!hasAnimated.current && heroRef.current) {
        gsap.fromTo(
          heroRef.current.children,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.12,
            ease: "power3.out",
          }
        );
        hasAnimated.current = true;
      }
    });
    return () => ctx.revert();
  }, []);

  /* pagination numbers */
  const getPageNumbers = () => {
    const totalPages = pagination?.totalPages || 1;
    const current = pagination?.page || 1;
    const pages: (number | string)[] = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (current > 4) pages.push("...");
      const start = Math.max(2, current - 1);
      const end = Math.min(totalPages - 1, current + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (current < totalPages - 3) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  const filterOptions = ["All", "Pending", "Shipped", "Delivered"];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="lg:pl-64">
        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-10">
          {/* HERO */}
          <div
            ref={heroRef}
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
          >
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold uppercase mb-4">
                <Clock className="h-3 w-3" />
                History & Tracking
              </div>
              <h1 className="text-3xl lg:text-5xl font-black tracking-tight text-slate-900">
                Order <span className="text-[#D11C78]">History</span>
              </h1>
              <p className="text-gray-500 mt-2 text-sm">
                Track all past orders with complete details.
              </p>
            </div>

            {/* STATS */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: "Total Orders", value: totalOrders, icon: ShoppingBag },
                { label: "Total Boxes", value: totalBoxes, icon: Package },
                { label: "Total Spent", value: totalSpent, icon: IndianRupee },
              ].map((s, i) => (
                <div
                  key={i}
                  className="p-4 rounded-3xl bg-white border shadow flex gap-4 items-center transition-all hover:shadow-md"
                >
                  <div className="p-3 rounded-2xl bg-gray-100">
                    <s.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase">
                      {s.label}
                    </p>
                    <p className="text-xl font-semibold"><Counter start={0} end={s.value}/></p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* FILTER AND SEARCH CONTROLS */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border">
            {/* Filter Chips (Framer Motion) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto">
                <div className="p-2 bg-slate-50 rounded-xl mr-2">
                    <Filter size={18} className="text-slate-400" />
                </div>
              {filterOptions.map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={cn(
                    "relative px-4 py-2 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap",
                    activeFilter === filter ? "text-white" : "text-slate-600 hover:bg-slate-50"
                  )}
                >
                  {activeFilter === filter && (
                    <motion.div
                      layoutId="activeFilterPill"
                      className="absolute inset-0 bg-[#D11C78] rounded-xl z-0"
                      initial={false}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{filter}</span>
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by order ID..."
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#D11C78]/20 focus:border-[#D11C78] bg-slate-50 text-sm font-medium transition-all"
              />
              {searchInput && (
                <button
                  onClick={() => setSearchInput("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#D11C78] transition-colors"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* TABLE CONTAINER */}
          <div className="overflow-hidden bg-white rounded-2xl border shadow-sm ">
            <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-5 text-left font-bold">Order ID</th>
                  <th className="px-6 py-5 text-left font-bold">Date</th>
                  <th className="px-6 py-5 text-left font-bold">Boxes</th>
                  <th className="px-6 py-5 text-left font-bold">Amount</th>
                  <th className="px-6 py-5 text-left font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 relative">
                <AnimatePresence mode="popLayout">
                  {isLoading ? (
                    Array.from({ length: limit }).map((_, i) => (
                      <SkeletonRow key={`skeleton-${i}`} columns={5} />
                    ))
                  ) : orders.length === 0 ? (
                    <motion.tr 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }} 
                      exit={{ opacity: 0 }}
                    >
                      <td colSpan={5} className="px-6 py-20 text-center">
                        <div className="flex flex-col items-center justify-center space-y-3">
                            <div className="p-4 bg-slate-50 rounded-full">
                                <AlertCircle className="h-8 w-8 text-slate-400" />
                            </div>
                            <p className="text-slate-500 font-medium">No orders match your current filters.</p>
                            <button 
                                onClick={() => { setActiveFilter("All"); setSearchInput(""); }}
                                className="text-[#D11C78] text-sm font-semibold hover:underline"
                            >
                                Clear all filters
                            </button>
                        </div>
                      </td>
                    </motion.tr>
                  ) : (
                    orders.map((o: any, idx: number) => (
                      <motion.tr
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.3, delay: idx * 0.05 }}
                        key={o._id}
                        onClick={() => navigate(`/order-details/${o._id}`)}
                        className="cursor-pointer hover:bg-slate-50/80 transition-colors group"
                      >
                        <td className="px-6 py-4">
                          <span className="font-bold text-slate-900 group-hover:text-[#D11C78] transition-colors">
                            <HighlightMatch text={String(o.orderId)} query={searchQuery} />
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-500 font-medium">
                          <HighlightMatch
                            text={new Date(o.createdAt).toLocaleDateString()}
                            query={searchQuery}
                          />
                        </td>
                        <td className="px-6 py-4 font-semibold text-slate-700">{o.totalBoxes}</td>
                        <td className="px-6 py-4">
                          <span className="font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md">₹{o.totalAmount.toLocaleString()}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={cn(
                              "px-3 py-1.5 rounded-full border text-[11px] font-bold tracking-wide uppercase inline-flex items-center gap-1.5 shadow-sm",
                              getStatusStyles(o.status)
                            )}
                          >
                            {getStatusIcon(o.status)}
                            {normalizeStatus(o.status)}
                          </span>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </AnimatePresence>
              </tbody>
            </table>
            </div>
          </div>

          {/* PAGINATION */}
          <div className="flex justify-between items-center pt-2 pb-6">
            <p className="text-sm font-medium text-slate-500">
              Showing <span className="text-slate-900 font-bold">{orders.length}</span> of <span className="text-slate-900 font-bold">{totalOrders}</span>
            </p>

            <div className="flex items-center gap-1.5 shadow-sm bg-white p-1.5 rounded-2xl border">
              <button
                onClick={() => setPage(1)}
                disabled={page === 1}
                className="p-2 rounded-xl bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-30 transition-colors"
              >
                <ChevronsLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 rounded-xl bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-30 transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              {getPageNumbers().map((n, i) => (
                <button
                  key={i}
                  disabled={n === "..."}
                  onClick={() => typeof n === "number" && setPage(n)}
                  className={cn(
                    "min-w-[40px] h-10 rounded-xl text-sm font-bold transition-all",
                    n === page
                      ? "bg-[#D11C78] text-white shadow-md shadow-[#D11C78]/20"
                      : "bg-transparent text-slate-600 hover:bg-slate-50"
                  )}
                >
                  {n}
                </button>
              ))}

              <button
                onClick={() =>
                  setPage((p) =>
                    Math.min(pagination?.totalPages || 1, p + 1)
                  )
                }
                disabled={page === pagination?.totalPages}
                className="p-2 rounded-xl bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-30 transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => setPage(pagination?.totalPages || 1)}
                disabled={page === pagination?.totalPages}
                className="p-2 rounded-xl bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-30 transition-colors"
              >
                <ChevronsRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default OrderHistory;
