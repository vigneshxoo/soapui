import React from "react";
import { motion } from "framer-motion";

export const SkeletonRow = ({ 
  columns = 5, 
  className = "" 
}: { 
  columns?: number;
  className?: string; 
}) => {
  return (
    <motion.tr 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`border-b border-gray-100 ${className}`}
    >
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i} className="px-6 py-4">
          <div className="relative overflow-hidden rounded-md bg-gray-100">
            {/* Shimmer effect */}
            <motion.div
              className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent"
              animate={{
                translateX: ["-100%", "200%"],
              }}
              transition={{
                repeat: Infinity,
                duration: 1.5,
                ease: "linear",
              }}
            />
            {/* Fake content shaping */}
            <div 
              className="h-5" 
              style={{ width: i === columns - 1 ? '60%' : i === 0 ? '50%' : '80%' }}
            />
          </div>
        </td>
      ))}
    </motion.tr>
  );
};
