import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Heart, Star, ShoppingCart, Eye, ChevronDown, Sparkles } from "lucide-react";
import { useWishlist } from "./WishlistContext";
import { useCart } from "./CartContext";
import { useAuth } from "./AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const API_URL = import.meta.env.VITE_REACT_APP_API_URL || "http://localhost:3000";

interface ApiProduct {
  _id: string;
  Product_name: string;
  Product_price: number;
  Product_image: string[];
  Product_rating?: number;
  isNew?: boolean;
  Product_discription?: string;
  Product_description?: string;
  Product_available?: boolean;
  Product_category?: { category: string; slug?: string };
}

interface Category {
  _id: string;
  name: string;
  slug: string;
}

const currency = (n: number) => `₹${n.toLocaleString()}`;
const calcOriginal = (p: number) => Math.round(p * 1.2);
const calcDiscount = (price: number, originalPrice: number) =>
  Math.max(0, Math.round(((originalPrice - price) / originalPrice) * 100));

const RatingStars = React.memo(({ rating = 4.5 }: { rating?: number }) => {
  const rounded = Math.round(rating);
  return (
    <div className="flex items-center gap-1 mb-3 select-none text-sm" aria-label={`Rating ${rating} of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star 
          key={i}
          size={14}
          fill={i < rounded ? "#9370DB" : "none"}
          stroke={i < rounded ? "#6B4B8A" : "#E6E6FA"}
          className="transition-colors duration-200"
        />
      ))}
      <span className="text-xs text-[#7A54A2] ml-1">{rating.toFixed(1)}</span>
    </div>
  );
});

const ProductCard: React.FC<{
  product: ApiProduct;
  onClick: (id: string) => void;
  onWishlistToggle: (e: React.MouseEvent, product: ApiProduct) => void;
  onAddToCart: (product: ApiProduct) => void;
  inWishlist: boolean;
}> = React.memo(({ product, onClick, onWishlistToggle, onAddToCart, inWishlist }) => {
  const originalPrice = calcOriginal(product.Product_price);
  const discount = calcDiscount(product.Product_price, originalPrice);
  const [adding, setAdding] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleAdd = () => {
    if (adding) return;
    setAdding(true);
    onAddToCart(product);
    setTimeout(() => setAdding(false), 700);
  };

  const description = product.Product_description || product.Product_discription || "Exquisite fashion pieces curated with elegance and style.";

  return (
    <motion.div
      tabIndex={0}
      onClick={() => onClick(product._id)}
      className="group bg-white rounded-2xl border border-[#E6E6FA] shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer flex flex-col focus:outline-none focus:ring-3 focus:ring-[#9370DB]/30 overflow-hidden"
      aria-label={product.Product_name}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ y: -6, scale: 1.02 }}
      transition={{ duration: 0.4, type: "spring" }}
    >
      {/* Image Container */}
      <div className="relative aspect-[4/5] overflow-hidden rounded-t-2xl">
        {product.Product_image?.[0] ? (
          <>
            {!imageLoaded && (
              <div className="absolute inset-0 bg-gradient-to-br from-[#F5F0FA] to-[#E6E6FA] animate-pulse" />
            )}
            <img
              src={product.Product_image[0]}
              alt={product.Product_name}
              loading="lazy"
              onLoad={() => setImageLoaded(true)}
              className={`object-cover w-full h-full transition-all duration-700 group-hover:scale-110 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#F5F0FA] to-[#E6E6FA] text-[#7A54A2] flex items-center justify-center rounded-t-2xl select-none">
            <Sparkles size={32} className="opacity-50" />
          </div>
        )}
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#2D1B47]/80 via-transparent to-transparent" />
        
        {/* Product Status Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {discount > 0 && (
            <Badge className="bg-gradient-to-r from-[#FF6B9D] to-[#FF8E53] text-white font-bold text-xs px-2 py-1 border-0 shadow-lg">
              {discount}% OFF
            </Badge>
          )}
          {product.isNew && (
            <Badge className="bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] text-white font-bold text-xs px-2 py-1 border-0 shadow-lg">
              NEW
            </Badge>
          )}
        </div>

        {/* Action Buttons */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            className={`rounded-full p-2 bg-white/90 backdrop-blur-sm border border-[#E6E6FA] shadow-lg hover:shadow-xl transition-all duration-300 ${
              inWishlist ? "text-rose-500" : "text-[#7A54A2] hover:text-rose-400"
            }`}
            onClick={e => { e.stopPropagation(); onWishlistToggle(e, product); }}
            aria-pressed={inWishlist}
            aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart size={16} fill={inWishlist ? "currentColor" : "none"} />
          </button>
          
          <button
            className="rounded-full p-2 bg-white/90 backdrop-blur-sm shadow-lg border border-[#E6E6FA] hover:bg-white transition-all duration-300 text-[#7A54A2] hover:text-[#6B4B8A]"
            onClick={e => { e.stopPropagation(); onClick(product._id); }}
            aria-label="View product"
          >
            <Eye size={16} />
          </button>
        </div>

        {/* Quick Add Button - Hidden on mobile, shown on desktop */}
        <motion.button
          className="absolute bottom-3 left-1/2 transform -translate-x-1/2 bg-white/90 backdrop-blur-sm text-[#6B4B8A] font-semibold py-2 px-4 rounded-full border border-[#E6E6FA] shadow-lg hover:shadow-xl transition-all duration-300 opacity-0 group-hover:opacity-100 hidden md:block text-sm"
          whileHover={{ scale: 1.05 }}
          onClick={e => { e.stopPropagation(); handleAdd(); }}
        >
          Quick Add
        </motion.button>
      </div>

      {/* Product Info */}
      <div className="flex flex-col flex-1 p-4 bg-white">
        <div className="mb-3">
          <h3 className="text-base font-bold text-[#2D1B47] truncate mb-2 leading-tight">{product.Product_name}</h3>
          <p className="text-xs text-[#7A54A2] line-clamp-2 leading-relaxed mb-2" title={description}>
            {description}
          </p>
        </div>
        
        <div className="mt-auto">
          <RatingStars rating={product.Product_rating || 4.5} />
          
          <div className="flex items-baseline justify-between mb-3">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-[#2D1B47]">{currency(product.Product_price)}</span>
              {discount > 0 && (
                <span className="text-xs line-through text-[#A37CC8] font-medium">{currency(originalPrice)}</span>
              )}
            </div>
            {product.Product_category && (
              <Badge variant="outline" className="text-xs border-[#E6E6FA] text-[#7A54A2] px-2 py-0">
                {product.Product_category.category}
              </Badge>
            )}
          </div>

          <Button
            onClick={e => { e.stopPropagation(); handleAdd(); }}
            disabled={adding}
            className="w-full font-semibold rounded-xl bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] hover:from-[#8360D3] hover:to-[#7A1BE2] text-white transition-all duration-300 shadow-lg hover:shadow-xl border-0 py-2.5 text-sm"
          >
            <ShoppingCart size={16} className="mr-2" /> 
            {adding ? (
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Adding...
              </div>
            ) : (
              "Add to Cart"
            )}
          </Button>
        </div>
      </div>
    </motion.div>
  );
});

const FeaturedProducts: React.FC = () => {
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [totalProducts, setTotalProducts] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const initialLimit = 8;
  const loadMoreCount = 8;

  const fetchCategories = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/api/getAllData`, { timeout: 10000 });
      if (Array.isArray(res.data?.data?.categories)) {
        setCategories(res.data.data.categories);
      }
    } catch (e) {
      console.error("Failed to fetch categories", e);
    }
  }, []);

  const fetchProducts = useCallback(
    async (limit: number, skip: number = 0, append: boolean = false, categorySlug: string = "") => {
      try {
        append ? setLoadingMore(true) : setLoading(true);
        let url = `${API_URL}/api/getproducts?limit=${limit}&skip=${skip}`;
        if (categorySlug) url += `&category=${encodeURIComponent(categorySlug)}`;
        const res = await axios.get(url, { timeout: 10000 });
        const incoming: ApiProduct[] = res.data.products || [];
        setProducts(append ? (prev) => [...prev, ...incoming] : incoming);
        setTotalProducts(res.data.totalProducts || incoming.length);
        setHasMore(incoming.length === limit);
      } catch (err) {
        toast({
          title: "Error",
          description: "Failed to load products. Please try again.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchProducts(initialLimit, 0, false, selectedCategory);
  }, [fetchProducts, selectedCategory]);

  const handleLoadMore = useCallback(() => {
    fetchProducts(loadMoreCount, products.length, true, selectedCategory);
  }, [fetchProducts, loadMoreCount, products.length, selectedCategory]);

  const handleWishlistToggle = useCallback(
    (e: React.MouseEvent, product: ApiProduct) => {
      e.stopPropagation();
      if (!user) return navigate("/login");
      toggleWishlist(product);
      toast({
        title: isInWishlist(product._id) ? "Removed from wishlist" : "Added to wishlist",
        description: product.Product_name,
        duration: 1400,
      });
    },
    [isInWishlist, navigate, toggleWishlist, user]
  );

  const handleAddToCart = useCallback(
    (product: ApiProduct) => {
      if (!user) return navigate("/login");
      addToCart({
        id: parseInt(product._id.slice(-8), 16),
        _id: product._id,
        name: product.Product_name,
        price: currency(product.Product_price),
        originalPrice: currency(calcOriginal(product.Product_price)),
        image: product.Product_image[0] || "",
        isNew: product.isNew || false,
        quantity: 1,
      });
      toast({
        title: "Added to cart",
        description: product.Product_name,
        duration: 1600,
      });
    },
    [addToCart, navigate, user]
  );

  const handleProductClick = useCallback(
    (productId: string) => {
      navigate(`/product/${productId}`);
    },
    [navigate]
  );

  // Loading skeleton
  const LoadingSkeleton = () => (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 mb-12">
      {Array(8).fill(0).map((_, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="bg-white rounded-2xl border border-[#E6E6FA] p-4 shadow-lg"
        >
          <Skeleton className="w-full aspect-[4/5] rounded-xl bg-[#F5F0FA] mb-3" />
          <Skeleton className="h-5 w-3/4 bg-[#F5F0FA] rounded-lg mb-2" />
          <Skeleton className="h-3 w-full bg-[#F5F0FA] rounded-lg mb-2" />
          <Skeleton className="h-3 w-1/2 bg-[#F5F0FA] rounded-lg mb-3" />
          <Skeleton className="h-10 w-full bg-[#F5F0FA] rounded-xl" />
        </motion.div>
      ))}
    </div>
  );

  return (
    <section className="relative py-16 bg-gradient-to-br from-white via-[#FAF7FF] to-[#F5F0FA] overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 -left-20 w-64 h-64 bg-gradient-to-br from-[#E6E6FA]/40 to-[#D8BFD8]/30 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-gradient-to-tl from-[#C8A2C8]/30 to-[#9370DB]/30 rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4">
        {/* Header Section */}
        <motion.header
          className="mb-12 text-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <motion.div
            className="flex justify-center mb-4"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: "spring" }}
          >
            <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 border border-[#E6E6FA] shadow-sm">
              <Sparkles className="text-[#9370DB]" size={16} />
              <span className="text-sm font-semibold text-[#6B4B8A]">Featured</span>
            </div>
          </motion.div>

          <h2 className="text-3xl md:text-4xl font-bold text-[#2D1B47] mb-4">
            Our{" "}
            <span className="bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] bg-clip-text text-transparent">
              Collections
            </span>
          </h2>
          
          <p className="text-[#7A54A2] text-sm md:text-base leading-relaxed max-w-2xl mx-auto mb-6">
            Handpicked jewelry that blends timeless elegance with contemporary style
          </p>

          {totalProducts > 0 && !loading && (
            <div className="bg-white/60 backdrop-blur-sm rounded-xl px-4 py-2 inline-block border border-[#E6E6FA]">
              <p className="text-[#6B4B8A] font-medium text-sm">
                <span className="text-[#9370DB] font-bold">{products.length}</span>
                {totalProducts > products.length ? ` of ${totalProducts}` : ''} pieces
              </p>
            </div>
          )}
        </motion.header>

        {/* Category Filters */}
        <motion.div 
          className="flex flex-wrap justify-center gap-2 mb-8 md:mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Button 
            size="sm" 
            variant={selectedCategory === "" ? "default" : "outline"} 
            onClick={() => setSelectedCategory("")} 
            className="rounded-full px-4 py-1.5 text-xs md:px-6 md:py-2 md:text-sm font-semibold transition-all duration-300 bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] hover:from-[#8360D3] hover:to-[#7A1BE2] text-white border-0 shadow-lg hover:shadow-xl"
          >
            All
          </Button>
          {categories.slice(0, 5).map((cat) => (
            <Button
              key={cat._id}
              size="sm"
              variant={selectedCategory === cat.slug ? "default" : "outline"}
              onClick={() => setSelectedCategory(cat.slug || "")}
              className="rounded-full px-3 py-1.5 text-xs md:px-5 md:py-2 md:text-sm font-medium transition-all duration-300 border-[#E6E6FA] text-[#6B4B8A] hover:bg-[#F9F6FF] hover:border-[#9370DB] hover:text-[#9370DB]"
            >
              {cat.name}
            </Button>
          ))}
        </motion.div>

        {/* Products Grid - 2 cards on mobile, 3 on tablet, 4 on desktop */}
        <AnimatePresence mode="wait">
          {loading ? (
            <LoadingSkeleton />
          ) : (
            <motion.div
              key={selectedCategory}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 mb-8 md:mb-12"
            >
              {products.map((product, index) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onClick={handleProductClick}
                  onWishlistToggle={handleWishlistToggle}
                  onAddToCart={handleAddToCart}
                  inWishlist={isInWishlist(product._id)}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Load More Button */}
        {hasMore && !loading && (
          <motion.div
            className="flex justify-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Button
              variant="outline"
              size="lg"
              onClick={handleLoadMore}
              disabled={loadingMore}
              className="border-[#9370DB] text-[#9370DB] px-8 py-4 rounded-xl font-semibold hover:bg-[#F9F6FF] hover:border-[#8A2BE2] hover:text-[#8A2BE2] transition-all duration-300 text-base shadow-lg hover:shadow-xl backdrop-blur-sm"
            >
              {loadingMore ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-[#9370DB] border-t-transparent rounded-full animate-spin"></div>
                  Loading...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Sparkles size={18} />
                  Load More
                </div>
              )}
            </Button>
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default FeaturedProducts;