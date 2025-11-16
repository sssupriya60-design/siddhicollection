import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronDown, ShoppingCart, Sparkles, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

const API_URL = import.meta.env.VITE_REACT_APP_API_URL || "http://localhost:3000";

interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
  productCount?: number;
}

const CategoryGridModern: React.FC = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await axios.get(`${API_URL}/api/getAllData`, { withCredentials: true });
        setCategories(data?.data?.categories ?? []);
        setError(null);
      } catch {
        setError("Unable to load categories.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <section className="relative py-16 bg-gradient-to-br from-white via-[#FAF7FF] to-[#F5F0FA] overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-gradient-to-br from-[#E6E6FA]/30 to-[#D8BFD8]/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-gradient-to-tr from-[#C8A2C8]/20 to-[#9370DB]/20 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <Skeleton className="h-8 w-64 mx-auto bg-[#E6E6FA] rounded-xl mb-4" />
            <Skeleton className="h-4 w-96 mx-auto bg-[#E6E6FA] rounded-lg" />
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {Array(12).fill(0).map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className="group"
              >
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-3 border border-[#E6E6FA]/50 shadow-sm hover:shadow-lg transition-all duration-300">
                  <Skeleton className="w-full aspect-square rounded-xl bg-[#F5F0FA] mb-3" />
                  <Skeleton className="h-4 w-3/4 mx-auto bg-[#F5F0FA] rounded-lg mb-2" />
                  <Skeleton className="h-3 w-1/2 mx-auto bg-[#F5F0FA] rounded-lg" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="relative py-24 bg-gradient-to-br from-white via-[#FAF7FF] to-[#F5F0FA]">
        <div className="relative max-w-md mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-[#E6E6FA] shadow-xl"
          >
            <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-[#E6E6FA] to-[#D8BFD8] rounded-full flex items-center justify-center">
              <Sparkles className="text-[#6B4B8A]" size={24} />
            </div>
            <h3 className="text-xl font-bold text-[#6B4B8A] mb-2">Something Went Wrong</h3>
            <p className="text-[#7A54A2] text-sm mb-4">{error}</p>
            <Button
              onClick={() => window.location.reload()}
              className="bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] hover:from-[#8360D3] hover:to-[#7A1BE2] text-white px-6 py-2 rounded-lg font-semibold text-sm shadow-lg hover:shadow-xl transition-all duration-300"
            >
              Try Again
            </Button>
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative py-16 bg-gradient-to-br from-white via-[#FAF7FF] to-[#F5F0FA] overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 -left-20 w-64 h-64 bg-gradient-to-br from-[#E6E6FA]/40 to-[#D8BFD8]/30 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-gradient-to-tl from-[#C8A2C8]/30 to-[#9370DB]/30 rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4">
        {/* Header Section */}
        <motion.header
          className="mb-12 text-center max-w-3xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="flex justify-center mb-4"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
          >
            <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 border border-[#E6E6FA] shadow-sm">
              <Sparkles className="text-[#9370DB]" size={16} />
              <span className="text-xs font-semibold text-[#6B4B8A]">Collections</span>
            </div>
          </motion.div>

          <h2 className="text-3xl md:text-4xl font-bold text-[#2D1B47] mb-4">
            Shop by{" "}
            <span className="bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] bg-clip-text text-transparent">
              Category
            </span>
          </h2>
          
          <p className="text-[#7A54A2] text-sm leading-relaxed max-w-2xl mx-auto">
            Discover our exquisite jewelry collections curated with elegance and style
          </p>
        </motion.header>

        {/* Compact Grid Layout */}
        <motion.div 
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          {categories.map((category, index) => (
            <motion.div
              key={category._id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ 
                duration: 0.5, 
                delay: index * 0.05,
                type: "spring",
                stiffness: 100 
              }}
              whileHover={{ 
                y: -4,
                scale: 1.02,
                transition: { duration: 0.2 }
              }}
              onHoverStart={() => setActiveCategory(category._id)}
              onHoverEnd={() => setActiveCategory(null)}
              className="group cursor-pointer"
              onClick={() => navigate(`/category/${category.slug}`)}
            >
              {/* Compact Card */}
              <div className="relative bg-white/90 backdrop-blur-sm rounded-2xl overflow-hidden border border-[#E6E6FA]/50 shadow-sm hover:shadow-lg transition-all duration-300">
                {/* Image Container */}
                <div className="relative aspect-square overflow-hidden">
                  <img
                    src={category.image || "/api/placeholder/200/200"}
                    alt={category.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  
                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2D1B47]/60 via-transparent to-transparent" />
                  
                  {/* Content Overlay */}
                  <div className="absolute bottom-0 left-0 right-0 p-3 text-white z-10">
                    <h3 className="text-sm font-semibold mb-1 line-clamp-1">
                      {category.name}
                    </h3>
                    
                    {category.productCount !== undefined && (
                      <Badge className="bg-white/20 backdrop-blur-sm text-white border-white/30 text-xs px-2 py-0 h-5">
                        {category.productCount}
                      </Badge>
                    )}
                  </div>

                  {/* Hover Action Indicator */}
                  <motion.div
                    className="absolute top-2 right-2 w-6 h-6 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    whileHover={{ scale: 1.1 }}
                  >
                    <ArrowRight size={12} className="text-[#9370DB]" />
                  </motion.div>
                </div>

                {/* Quick Action Footer */}
                <div className="p-2 bg-gradient-to-r from-white to-[#FAF7FF]">
                  <Button 
                    className="w-full bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] hover:from-[#8360D3] hover:to-[#7A1BE2] text-white py-1.5 rounded-lg text-xs font-medium shadow-md hover:shadow-lg transition-all duration-300"
                    size="sm"
                  >
                    Shop
                  </Button>
                </div>
              </div>

              {/* Floating decorative element on hover */}
              <motion.div
                className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-br from-[#9370DB] to-[#8A2BE2] rounded-full opacity-0 group-hover:opacity-100 shadow-lg z-20"
                animate={{ 
                  scale: activeCategory === category._id ? [1, 1.3, 1] : 1,
                }}
                transition={{ duration: 0.4 }}
              />
            </motion.div>
          ))}
        </motion.div>

        {/* View All CTA */}
        <motion.div
          className="text-center mt-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Button
            className="bg-white/80 backdrop-blur-sm border border-[#E6E6FA] text-[#6B4B8A] hover:bg-[#F9F6FF] hover:text-[#8A2BE2] px-8 py-2 rounded-xl font-semibold shadow-sm hover:shadow-md transition-all duration-300"
            onClick={() => navigate('/categories')}
          >
            View All Categories
            <ChevronDown className="ml-2" size={16} />
          </Button>
        </motion.div>
      </div>
    </section>
  );
};

export default CategoryGridModern;