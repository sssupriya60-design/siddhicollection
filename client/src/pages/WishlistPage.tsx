import React, { useState, useCallback, useMemo, useRef } from "react";
import { useWishlist } from "@/components/WishlistContext";
import { useCart } from "@/components/CartContext";
import { useAuth } from "@/components/AuthContext";
import { Button } from "@/components/ui/button";
import { Heart, Star, ShoppingCart, Sparkles, Plus, Minus, Trash2, Loader2, Crown, Gem, ArrowLeft, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

// ✅ Individual WishlistItem with local quantity state
const OptimizedWishlistItem = React.memo(({ 
  item, 
  onRemove, 
  onAddToCart, 
  onNavigate 
}: {
  item: any;
  onRemove: (productId: string) => void;
  onAddToCart: (product: any, quantity: number) => void;
  onNavigate: (productId: string) => void;
}) => {
  const { updateQuantity } = useWishlist();
  const product = item.product;
  
  // ✅ LOCAL state for immediate UI feedback
  const [localQuantity, setLocalQuantity] = useState(item.quantity);
  const [isUpdating, setIsUpdating] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout>();

  // ✅ Debounced update to context/backend
  const debouncedUpdate = useCallback((newQuantity: number) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(async () => {
      setIsUpdating(true);
      try {
        if (newQuantity < 1) {
          onRemove(product._id);
        } else {
          await updateQuantity(product._id, newQuantity);
        }
      } catch (error) {
        // Rollback on error
        setLocalQuantity(item.quantity);
        toast({
          title: "Error",
          description: "Failed to update quantity",
          variant: "destructive"
        });
      } finally {
        setIsUpdating(false);
      }
    }, 500); // 500ms debounce
  }, [product._id, updateQuantity, onRemove, item.quantity]);

  // ✅ Immediate local update with debounced sync
  const handleQuantityChange = useCallback((change: number) => {
    const newQuantity = Math.max(0, localQuantity + change);
    setLocalQuantity(newQuantity);
    debouncedUpdate(newQuantity);
  }, [localQuantity, debouncedUpdate]);

  // ✅ Memoized calculations
  const { originalPrice, discount } = useMemo(() => {
    const orig = Math.round(product.Product_price * 1.2);
    const disc = Math.round(((orig - product.Product_price) / orig) * 100);
    return { originalPrice: orig, discount: disc };
  }, [product.Product_price]);

  const handleProductClick = useCallback(() => {
    onNavigate(product._id);
  }, [product._id, onNavigate]);

  const handleAddToCartClick = useCallback(() => {
    onAddToCart(product, localQuantity);
  }, [product, localQuantity, onAddToCart]);

  const handleRemoveClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onRemove(product._id);
  }, [product._id, onRemove]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group bg-white/80 backdrop-blur-sm rounded-2xl border border-[#E6E6FA] shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col hover:-translate-y-2 hover:scale-[1.02]"
      whileHover={{ y: -4 }}
    >
      {/* Product Image */}
      <div 
        className="relative aspect-square overflow-hidden cursor-pointer bg-gradient-to-br from-[#FAF7FF] to-[#F5F0FA] rounded-t-2xl"
        onClick={handleProductClick}
      >
        <img
          src={product.Product_image?.[0] || '/api/placeholder/400/400'}
          alt={product.Product_name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        
        {/* Quantity Badge */}
        {localQuantity > 1 && (
          <div className="absolute top-4 left-4 bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] text-white text-sm font-bold px-3 py-1 rounded-full shadow-lg border border-white/20">
            {localQuantity}
          </div>
        )}
        
        {/* Wishlist Button */}
        <Button
          variant="secondary"
          size="icon"
          type="button"
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] border-[#9370DB] text-white hover:from-[#8360D3] hover:to-[#7A1BE2] shadow-lg z-10"
          onClick={handleRemoveClick}
          disabled={isUpdating}
        >
          <Heart size={18} fill="currentColor" />
        </Button>

        {/* Premium Badges */}
        <div className="absolute bottom-4 left-4 flex flex-col gap-2">
          {discount > 0 && (
            <div className="bg-gradient-to-r from-[#FF6B9D] to-[#FF8E53] text-white text-xs font-bold px-3 py-1 rounded-full border-0 shadow-lg">
              {discount}% OFF
            </div>
          )}
          {product.isNew && (
            <div className="bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] text-white text-xs font-bold px-3 py-1 rounded-full border-0 shadow-lg">
              <Sparkles size={10} className="inline mr-1" />
              NEW
            </div>
          )}
        </div>

        {/* Quick View Button */}
        <motion.div
          className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          whileHover={{ scale: 1.05 }}
        >
          <Button
            variant="secondary"
            size="icon"
            className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm border-[#E6E6FA] text-[#6B4B8A] hover:bg-white hover:text-[#9370DB] shadow-lg"
            onClick={handleProductClick}
          >
            <Eye size={16} />
          </Button>
        </motion.div>

        {/* Shimmer effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-out" />
      </div>

      {/* Product Info */}
      <div className="p-5 flex-grow flex flex-col">
        <div className="mb-4">
          <h3 
            className="font-bold text-base text-[#2D1B47] line-clamp-2 leading-tight cursor-pointer hover:text-[#9370DB] transition-colors mb-2"
            onClick={handleProductClick}
          >
            {product.Product_name}
          </h3>
        </div>

        <div className="mt-auto">
          {/* Price Section */}
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xl font-bold text-[#2D1B47]">
              ₹{product.Product_price.toLocaleString()}
            </span>
            {discount > 0 && (
              <span className="text-sm text-[#A37CC8] line-through">
                ₹{originalPrice.toLocaleString()}
              </span>
            )}
          </div>

          {/* ✅ Optimized Quantity Controls */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-[#7A54A2]">Quantity:</span>
            <div className="flex items-center bg-[#FAF7FF] rounded-xl border border-[#E6E6FA]">
              <Button
                variant="ghost"
                size="sm"
                type="button"
                className="w-8 h-8 p-0 hover:bg-[#F5F0FA] rounded-l-lg disabled:opacity-50 text-[#6B4B8A]"
                onClick={() => handleQuantityChange(-1)}
                disabled={isUpdating}
              >
                <Minus size={14} />
              </Button>
              
              <span className="px-3 py-1 text-sm font-semibold min-w-[2rem] text-center relative text-[#2D1B47]">
                {localQuantity}
                {isUpdating && (
                  <div className="absolute inset-0 bg-white/80 flex items-center justify-center rounded">
                    <div className="w-2 h-2 bg-[#9370DB] rounded-full animate-pulse"></div>
                  </div>
                )}
              </span>
              
              <Button
                variant="ghost"
                size="sm"
                type="button"
                className="w-8 h-8 p-0 hover:bg-[#F5F0FA] rounded-r-lg disabled:opacity-50 text-[#6B4B8A]"
                onClick={() => handleQuantityChange(1)}
                disabled={isUpdating || localQuantity >= 99}
              >
                <Plus size={14} />
              </Button>
            </div>
          </div>

          {/* Add to Cart Button */}
          <Button
            type="button"
            className="w-full rounded-xl py-3 text-sm font-semibold bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] hover:from-[#8360D3] hover:to-[#7A1BE2] text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed border-0"
            onClick={handleAddToCartClick}
            disabled={isUpdating || !product.Product_available}
          >
            {isUpdating ? (
              <Loader2 size={16} className="mr-2 animate-spin" />
            ) : (
              <ShoppingCart size={16} className="mr-2" />
            )}
            {!product.Product_available 
              ? 'Out of Stock' 
              : `Add ${localQuantity > 1 ? `${localQuantity} ` : ''}to Cart`
            }
          </Button>
        </div>
      </div>
    </motion.div>
  );
});

OptimizedWishlistItem.displayName = 'OptimizedWishlistItem';

// ✅ Main WishlistPage with minimal re-renders
const WishlistPage: React.FC = () => {
  const { 
    wishlist, 
    clearWishlist, 
    removeFromWishlist,
    getTotalItems,
    getTotalUniqueItems,
    loading
  } = useWishlist();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Redirect if not authenticated
  if (!user) {
    navigate("/login");
    return null;
  }

  // ✅ Stable handlers - only recreate when dependencies change
  const handleAddToCart = useCallback((product: any, quantity: number) => {
    try {
      const cartProduct = {
        id: Math.floor(Math.random() * 1000000),
        _id: product._id,
        name: product.Product_name,
        price: `₹${product.Product_price}`,
        originalPrice: `₹${Math.round(product.Product_price * 1.2)}`,
        image: product.Product_image?.[0] || '/api/placeholder/400/400',
        isNew: false,
        quantity: quantity,
        Product_name: product.Product_name,
        Product_price: product.Product_price,
        Product_image: product.Product_image,
      };

      addToCart(cartProduct);
      
      toast({
        title: "Added to cart",
        description: `${quantity} x ${product.Product_name} added to cart`,
        duration: 2000
      });
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast({
        title: "Error",
        description: "Could not add to cart",
        variant: "destructive"
      });
    }
  }, [addToCart]);

  const handleRemove = useCallback((productId: string) => {
    removeFromWishlist(productId);
    toast({ 
      title: "Removed from wishlist",
      description: "Item has been removed",
      duration: 2000 
    });
  }, [removeFromWishlist]);

  const handleNavigate = useCallback((productId: string) => {
    navigate(`/product/${productId}`);
  }, [navigate]);

  const handleClearWishlist = useCallback(() => {
    clearWishlist();
    toast({ 
      title: "Wishlist cleared", 
      description: "All items have been removed from your wishlist",
      duration: 2000 
    });
  }, [clearWishlist]);

  // ✅ Memoize expensive calculations
  const totalItems = useMemo(() => getTotalItems(), [getTotalItems]);
  const totalUniqueItems = useMemo(() => getTotalUniqueItems(), [getTotalUniqueItems]);

  // Loading and empty states...
  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-white via-[#FAF7FF] to-[#F5F0FA] pt-24">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-12 shadow-2xl border border-[#E6E6FA]">
            <div className="relative mb-6">
              <div className="w-16 h-16 border-4 border-[#E6E6FA] rounded-full animate-spin"></div>
              <div className="absolute top-0 left-0 w-16 h-16 border-4 border-[#9370DB] rounded-full animate-spin border-t-transparent"></div>
            </div>
            <h2 className="text-2xl font-bold text-center text-[#2D1B47]">
              Loading your wishlist...
            </h2>
          </div>
        </div>
      </>
    );
  }

  if (!wishlist || wishlist.length === 0) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex flex-col items-center justify-center text-center px-6 bg-gradient-to-br from-white via-[#FAF7FF] to-[#F5F0FA] pt-24">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-12 shadow-2xl border border-[#E6E6FA] max-w-md">
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-[#E6E6FA] to-[#D8BFD8] rounded-full flex items-center justify-center">
              <Heart className="text-[#6B4B8A]" size={32} fill="currentColor" />
            </div>
            <h2 className="text-3xl font-bold text-[#2D1B47] mb-4">
              Your Wishlist is Empty
            </h2>
            <p className="text-lg text-[#7A54A2] mb-8">
              Discover our premium collection and save your favorite pieces for later.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                onClick={() => navigate("/")}
                size="lg"
                type="button"
                className="bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] hover:from-[#8360D3] hover:to-[#7A1BE2] text-white shadow-lg hover:shadow-xl transition-all duration-300 rounded-xl"
              >
                <Gem className="w-5 h-5 mr-2" />
                Explore Collections
              </Button>
              <Button 
                onClick={() => navigate("/categories")}
                variant="outline"
                size="lg"
                type="button"
                className="border-[#E6E6FA] text-[#6B4B8A] hover:bg-[#F9F6FF] hover:border-[#9370DB] rounded-xl"
              >
                Browse Categories
              </Button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header />
      <section className="min-h-screen bg-gradient-to-br from-white via-[#FAF7FF] to-[#F5F0FA] pt-24">
        <div className="container mx-auto px-4 lg:px-6 py-12">
          {/* Header */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-12 gap-6"
          >
            <div className="flex-1">
              <Button
                variant="ghost"
                onClick={() => navigate(-1)}
                className="mb-4 -ml-3 text-[#6B4B8A] hover:text-[#8A2BE2] hover:bg-[#F9F6FF] rounded-xl transition-all duration-300"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm text-[#6B4B8A] px-5 py-2 rounded-full text-sm font-semibold mb-4 border border-[#E6E6FA] shadow-lg"
              >
                <Crown className="w-4 h-4" />
                Siddhi Collection Premium
              </motion.div>
              
              <h2 className="text-4xl md:text-5xl font-bold text-[#2D1B47] mb-3">
                My Wishlist
              </h2>
              <p className="text-lg text-[#7A54A2]">
                Curated collection of your favorite premium jewelry pieces
              </p>
            </div>
            
            {wishlist.length > 0 && (
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-2xl font-bold text-[#2D1B47]">{totalUniqueItems}</div>
                  <div className="text-sm text-[#7A54A2]">Unique Items</div>
                </div>
                <Button
                  variant="outline"
                  size="lg"
                  type="button"
                  onClick={handleClearWishlist}
                  className="border-[#E6E6FA] text-[#6B4B8A] hover:bg-[#F9F6FF] hover:border-[#9370DB] hover:text-[#8A2BE2] rounded-xl font-semibold transition-all duration-300"
                  disabled={loading}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear All
                </Button>
              </div>
            )}
          </motion.div>

          {/* ✅ Optimized Products Grid - Each item manages its own state */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ staggerChildren: 0.1 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {wishlist.map((item, index) => (
              <OptimizedWishlistItem
                key={item.product._id}
                item={item}
                onRemove={handleRemove}
                onAddToCart={handleAddToCart}
                onNavigate={handleNavigate}
              />
            ))}
          </motion.div>

          {/* Premium Summary */}
          {wishlist.length > 0 && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-16 text-center"
            >
              <div className="inline-flex items-center gap-4 bg-white/80 backdrop-blur-sm px-8 py-4 rounded-2xl shadow-lg border border-[#E6E6FA]">
                <Gem className="w-5 h-5 text-[#9370DB]" />
                <span className="text-sm text-[#6B4B8A] font-semibold">
                  Curating <span className="text-[#9370DB] font-bold">{totalItems}</span> premium product{totalItems !== 1 ? 's' : ''} across <span className="text-[#9370DB] font-bold">{totalUniqueItems}</span> unique item{totalUniqueItems !== 1 ? 's' : ''}
                </span>
              </div>
            </motion.div>
          )}
        </div>
      </section>
      <Footer />
    </>
  );
};

export default React.memo(WishlistPage);