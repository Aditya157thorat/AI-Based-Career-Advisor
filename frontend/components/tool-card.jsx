"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";

const ToolCard = ({ 
  title, 
  description, 
  link, 
  icon, 
  delay = 0 
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ 
        translateY: -6,
        scale: 1.02,
        transition: { duration: 0.25 }
      }}
      className="group"
    >
      <Link href={link} className="block h-full">
        <div className="tool-card bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] rounded-[16px] p-[28px] h-full transition-all duration-300 cursor-pointer hover:border-[rgba(120,120,255,0.4)] hover:shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
          <div className="flex flex-col items-center text-center space-y-4">
            {/* Icon */}
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform duration-300">
              {icon}
            </div>
            
            {/* Title */}
            <h3 className="text-xl font-semibold text-white">
              {title}
            </h3>
            
            {/* Description */}
            <p className="text-[rgba(255,255,255,0.7)] text-sm leading-relaxed">
              {description}
            </p>
            
            {/* CTA Button */}
            <div className="mt-4">
              <span className="inline-flex items-center px-4 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg text-sm font-medium transition-colors duration-300">
                Get Started →
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ToolCard;
