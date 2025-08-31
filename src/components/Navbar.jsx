import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, Search, User } from 'lucide-react';

export const Navbar = () => {
  return (
      <div
        className="flex items-center justify-between rounded-xl border border-amber-200/50 bg-amber-100/80 p-4 shadow-lg backdrop-blur-lg"
        onMouseLeave={() => setSelected('')}
      >
        {/* Logo (Inlined) */}
        <div className="flex items-center gap-2">
          <img src="shopping-bag.png" alt="Vocalkart logo" className="h-8 w-8" />
          <span className="text-2xl font-bold text-stone-700">Vocalkart
          </span>
        </div>
      </div>
  );
};