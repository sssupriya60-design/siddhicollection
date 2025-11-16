import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axiosInstance from "@/utils/axiosConfig";
import { Sparkles, Search, SortAsc, Heart, ShoppingCart, Eye, Crown, Filter } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import AnnouncementBar from "@/components/AnnouncementBar";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useWishlist } from "@/components/WishlistContext";
import { useCart } from "@/components/CartContext";
import { useAuth } from "@/components/AuthContext";
import { toast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

interface Product {
  _id: string;
  Product_name: string;
  Product_price: number;
  Product_discription: string;
  Product_category: string;
  Product_image: string[];
  isNew?: boolean;
  Product_available?: boolean;
  Product_rating?: number;
}

const CategoryPage = () => {
  const { categoryName } = useParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'name' | 'price-low' | 'price-high'>('price-low');
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100000]);

  const navigate = useNavigate();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    const fetchProducts = async () => {
      if (!categoryName) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        
        const res = await axiosInstance.get(
          `/api/getproductsbycategory?category=${categoryName}`
        );
        
        const productsData = res.data.product || res.data.products || [];
        setProducts(productsData);
        
        if (productsData.length === 0) {
          console.warn('No products found for category:', categoryName);
        }
        
      } catch (error: any) {
        console.error("Failed to load products for category:", categoryName, error);
        
        const errorMessage = error.response?.status === 404 
          ? `No products found in ${categoryName} category`
          : `Failed to load ${categoryName} products. Please try again.`;
          
        toast({
          title: "Error loading products",
          description: errorMessage,
          duration: 3000,
        });
        
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [categoryName, toast]);

  const sortedProducts = [...products].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return a.Product_price - b.Product_price;
      case 'price-high':
        return b.Product_price - a.Product_price;
      case 'name':
      default:
        return a.Product_name.localeCompare(b.Product_name);
    }
  });

  const filteredProducts = sortedProducts.filter(product => 
    product.Product_price >= priceRange[0] && product.Product_price <= priceRange[1]
  );

  const calculateDiscount = (price: number, originalPrice: number): number => {
    return Math.round(((originalPrice - price) / originalPrice) * 100);
  };

  const handleWishlistToggle = (e: React.MouseEvent, product: Product): void => {
    e.stopPropagation();
    if (user) {
      const wishlistProduct = {
        _id: product._id,
        Product_name: product.Product_name,
        Product_price: product.Product_price,
        Product_image: product.Product_image,
        isNew: product.isNew,
        category: product.Product_category,
        description: product.Product_discription
      };
      
      const wasInWishlist = isInWishlist(product._id);
      toggleWishlist(wishlistProduct);
      
      toast({ 
        title: wasInWishlist ? "Removed from wishlist" : "Added to wishlist",
        description: wasInWishlist 
          ? `${product.Product_name} removed from your wishlist` 
          : `${product.Product_name} added to your wishlist`,
        duration: 2000 
      });
    } else {
      navigate("/login");
    }
  };

  const handleAddToCart = (product: Product): void => {
    if (user) {
      try {
        const cartProduct = {
          id: parseInt(product._id.slice(-8), 16),
          _id: product._id,
          name: product.Product_name,
          price: `₹${product.Product_price}`,
          originalPrice: `₹${Math.round(product.Product_price * 1.2)}`,
          image: product.Product_image[0] || '',
          rating: product.Product_rating || 4.5,
          isNew: product.isNew || false,
          quantity: 1,
          Product_name: product.Product_name,
          Product_price: product.Product_price,
          Product_image: product.Product_image,
          Product_available: product.Product_available
        };
        
        addToCart(cartProduct);
        toast({ 
          title: "Added to cart", 
          description: `${product.Product_name} has been added to your cart`,
          duration: 3000 
        });
      } catch (error) {
        console.error('Error adding to cart:', error);
        toast({
          title: "Error",
          description: "Failed to add to cart. Please try again.",
          duration: 2000,
        });
      }
    } else {
      navigate("/login");
    }
  };

  const handleProductClick = (productId: string): void => {
    navigate(`/product/${productId}`);
  };

  const SkeletonCard = () => (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-[#E6E6FA] shadow-lg overflow-hidden animate-pulse">
      <div className="aspect-square bg-gradient-to-br from-[#F5F0FA] to-[#E6E6FA]"></div>
      <div className="p-4">
        <div className="h-4 bg-[#E6E6FA] rounded mb-2"></div>
        <div className="h-6 bg-gradient-to-r from-[#E6E6FA] to-[#F5F0FA] rounded mb-3"></div>
        <div className="h-10 bg-[#E6E6FA] rounded-xl"></div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-[#FAF7FF] to-[#F5F0FA]">
      <AnnouncementBar />
      <Header />
      
      {/* Premium Hero Section */}
      <div className="pt-24 pb-8 relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -left-32 w-96 h-96 bg-gradient-to-br from-[#E6E6FA]/40 to-[#D8BFD8]/30 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-gradient-to-tl from-[#C8A2C8]/30 to-[#9370DB]/30 rounded-full blur-3xl"></div>
        </div>
        
        <div className="container mx-auto px-4 lg:px-6 relative">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div 
              className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm text-[#6B4B8A] px-6 py-3 rounded-full text-sm font-semibold mb-6 border border-[#E6E6FA] shadow-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Crown className="w-4 h-4" />
              Siddhi Collection Premium
            </motion.div>
            
            <motion.h1 
              className="text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-[#9370DB] via-[#8A2BE2] to-[#6B4B8A] bg-clip-text text-transparent mb-6 capitalize leading-tight"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              {categoryName} Collection
            </motion.h1>
            
            <motion.p 
              className="text-lg md:text-xl text-[#7A54A2] mb-8 leading-relaxed font-medium"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              Discover our curated selection of premium {categoryName} pieces, meticulously crafted for exceptional quality and timeless elegance
            </motion.p>
            
            {!loading && products.length > 0 && (
              <motion.div 
                className="inline-flex items-center gap-4 bg-white/80 backdrop-blur-sm border border-[#E6E6FA] rounded-full px-6 py-3 text-sm shadow-lg"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.6 }}
              >
                <span className="text-[#2D1B47] font-bold">
                  {products.length} Premium Product{products.length !== 1 ? 's' : ''}
                </span>
                <div className="w-2 h-2 bg-[#9370DB] rounded-full"></div>
                <span className="text-[#7A54A2] font-medium">
                  Quality Guaranteed
                </span>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Controls Section */}
      {!loading && products.length > 0 && (
        <div className="bg-white/90 backdrop-blur-md border-y border-[#E6E6FA] sticky top-0 z-30 shadow-sm">
          <div className="container mx-auto px-4 lg:px-6 py-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-sm text-[#6B4B8A] font-semibold">
                  {filteredProducts.length} Products
                </span>
                {filteredProducts.length !== products.length && (
                  <Badge className="bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] text-white text-xs">
                    Filtered
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-4 w-full sm:w-auto">
                {/* Sort Filter */}
                <div className="flex items-center gap-2">
                  <SortAsc className="w-4 h-4 text-[#9370DB]" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-white border-2 border-[#E6E6FA] rounded-xl px-4 py-2.5 text-sm font-semibold text-[#6B4B8A] focus:outline-none focus:ring-2 focus:ring-[#9370DB]/30 focus:border-[#9370DB] transition-all duration-300 shadow-sm hover:shadow-md min-w-[160px]"
                  >
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="name">Name: A to Z</option>
                  </select>
                </div>

                {/* Price Range Filter */}
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-[#9370DB]" />
                  <select
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === 'all') setPriceRange([0, 100000]);
                      else if (value === 'under-5000') setPriceRange([0, 5000]);
                      else if (value === '5000-15000') setPriceRange([5000, 15000]);
                      else if (value === 'over-15000') setPriceRange([15000, 100000]);
                    }}
                    className="bg-white border-2 border-[#E6E6FA] rounded-xl px-4 py-2.5 text-sm font-semibold text-[#6B4B8A] focus:outline-none focus:ring-2 focus:ring-[#9370DB]/30 focus:border-[#9370DB] transition-all duration-300 shadow-sm hover:shadow-md min-w-[140px]"
                  >
                    <option value="all">All Prices</option>
                    <option value="under-5000">Under ₹5,000</option>
                    <option value="5000-15000">₹5,000 - ₹15,000</option>
                    <option value="over-15000">Over ₹15,000</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="container mx-auto px-4 lg:px-6 py-8 lg:py-12">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 lg:gap-6">
            {Array.from({ length: 10 }).map((_, index) => (
              <SkeletonCard key={index} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 lg:py-24">
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 lg:p-12 max-w-md mx-auto shadow-2xl border border-[#E6E6FA]">
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-[#E6E6FA] to-[#D8BFD8] rounded-full flex items-center justify-center">
                <Search className="text-[#6B4B8A]" size={32} />
              </div>
              <h3 className="text-2xl lg:text-3xl font-bold text-[#2D1B47] mb-4">
                Collection Empty
              </h3>
              <p className="text-base text-[#7A54A2] mb-6 leading-relaxed">
                We're curating the perfect {categoryName} collection for you. Check back soon for premium additions!
              </p>
              <Button
                variant="outline"
                className="rounded-xl px-8 py-3 border-2 border-[#E6E6FA] text-[#6B4B8A] hover:bg-[#F9F6FF] hover:border-[#9370DB] font-semibold transition-all duration-300"
                onClick={() => window.history.back()}
              >
                ← Return to Collections
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Premium Products Grid */}
            <motion.div 
              className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 lg:gap-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, staggerChildren: 0.1 }}
            >
              {filteredProducts.map((product, index) => {
                const originalPrice = Math.round(product.Product_price * 1.2);
                const discount = calculateDiscount(product.Product_price, originalPrice);
                const isHovered = hoveredProduct === product._id;
                const inWishlist = isInWishlist(product._id);

                return (
                  <motion.div
                    key={product._id}
                    className="group bg-white/80 backdrop-blur-sm rounded-2xl border border-[#E6E6FA] shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden flex flex-col hover:-translate-y-2 hover:scale-[1.02]"
                    onMouseEnter={() => setHoveredProduct(product._id)}
                    onMouseLeave={() => setHoveredProduct(null)}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                  >
                    {/* Product Image */}
                    <div
                      className="relative aspect-square overflow-hidden cursor-pointer rounded-t-2xl bg-gradient-to-br from-[#FAF7FF] to-[#F5F0FA]"
                      onClick={() => handleProductClick(product._id)}
                    >
                      <img
                        src={product.Product_image[0]}
                        alt={product.Product_name}
                        className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110"
                        loading="lazy"
                      />
                      
                      {/* Overlay effects */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#2D1B47]/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      
                      {/* Premium Badges */}
                      <div className="absolute top-3 left-3 flex flex-col gap-2">
                        {product.isNew && (
                          <Badge className="bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] text-white text-xs font-bold px-3 py-1 border-0 shadow-lg">
                            <Sparkles size={10} className="inline mr-1" />
                            NEW
                          </Badge>
                        )}
                        {discount > 0 && (
                          <Badge className="bg-gradient-to-r from-[#FF6B9D] to-[#FF8E53] text-white text-xs font-bold px-3 py-1 border-0 shadow-lg">
                            {discount}% OFF
                          </Badge>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="absolute top-3 right-3 flex flex-col gap-2">
                        <Button
                          variant="secondary"
                          size="icon"
                          className={`w-9 h-9 rounded-full backdrop-blur-md border transition-all duration-300 ${
                            inWishlist
                              ? "bg-gradient-to-r from-rose-500 to-pink-500 border-rose-400/50 text-white hover:from-rose-600 hover:to-pink-600 shadow-lg shadow-rose-300/40"
                              : "bg-white/90 border-[#E6E6FA] text-[#6B4B8A] hover:bg-gradient-to-r hover:from-rose-500 hover:to-pink-500 hover:border-rose-400/50 hover:text-white"
                          } ${isHovered ? 'scale-110 shadow-xl' : 'shadow-lg'}`}
                          onClick={(e) => handleWishlistToggle(e, product)}
                        >
                          <Heart
                            size={14}
                            fill={inWishlist ? "currentColor" : "none"}
                          />
                        </Button>
                        
                        <Button
                          variant="secondary"
                          size="icon"
                          className={`w-9 h-9 rounded-full bg-white/90 backdrop-blur-md border-[#E6E6FA] text-[#6B4B8A] hover:bg-gradient-to-r hover:from-[#9370DB] hover:to-[#8A2BE2] hover:text-white hover:border-[#9370DB]/50 transition-all duration-300 shadow-lg ${
                            isHovered ? 'scale-110 shadow-xl' : ''
                          }`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleProductClick(product._id);
                          }}
                        >
                          <Eye size={14} />
                        </Button>
                      </div>

                      {/* Quick Add Button */}
                      <motion.div
                        className="absolute bottom-3 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-300"
                        initial={{ y: 10, opacity: 0 }}
                        whileHover={{ y: 0, opacity: 1 }}
                      >
                        <Button
                          className="bg-white/90 backdrop-blur-sm text-[#6B4B8A] hover:bg-white hover:text-[#8A2BE2] font-semibold rounded-xl px-4 py-2 text-xs shadow-lg border border-[#E6E6FA]"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddToCart(product);
                          }}
                        >
                          Quick Add
                        </Button>
                      </motion.div>
                    </div>

                    {/* Product Info */}
                    <div className="p-4 flex-grow flex flex-col">
                      <div className="mb-3">
                        <h3
                          className="font-bold text-sm text-[#2D1B47] line-clamp-2 leading-tight cursor-pointer hover:text-[#9370DB] transition-colors mb-2 min-h-[40px]"
                          onClick={() => handleProductClick(product._id)}
                        >
                          {product.Product_name}
                        </h3>
                      </div>

                      <div className="mt-auto">
                        {/* Price Section */}
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-base font-bold text-[#2D1B47]">
                            ₹{product.Product_price.toLocaleString()}
                          </span>
                          {discount > 0 && (
                            <span className="text-xs text-[#A37CC8] line-through bg-[#F5F0FA] px-2 py-0.5 rounded-full">
                              ₹{originalPrice.toLocaleString()}
                            </span>
                          )}
                        </div>

                        {/* Add to Cart Button */}
                        <Button
                          className="w-full rounded-xl py-2.5 text-xs font-semibold bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] hover:from-[#8360D3] hover:to-[#7A1BE2] text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-xl border-0 backdrop-blur-sm"
                          onClick={() => handleAddToCart(product)}
                        >
                          <ShoppingCart size={14} className="mr-2" />
                          Add to Cart
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>

            {/* No Results State */}
            {filteredProducts.length === 0 && products.length > 0 && (
              <motion.div 
                className="text-center py-16"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
              >
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 max-w-md mx-auto shadow-2xl border border-[#E6E6FA]">
                  <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-[#E6E6FA] to-[#D8BFD8] rounded-full flex items-center justify-center">
                    <Filter className="text-[#6B4B8A]" size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-[#2D1B47] mb-3">
                    No Products Match Your Filters
                  </h3>
                  <p className="text-[#7A54A2] mb-4">
                    Try adjusting your price range to see more products
                  </p>
                  <Button
                    onClick={() => setPriceRange([0, 100000])}
                    className="bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] hover:from-[#8360D3] hover:to-[#7A1BE2] text-white rounded-xl"
                  >
                    Reset Filters
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Premium Results Summary */}
            {filteredProducts.length > 0 && (
              <motion.div 
                className="text-center mt-16 pt-8 border-t border-[#E6E6FA]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 0.6 }}
              >
                <div className="inline-flex items-center gap-3 bg-white/80 backdrop-blur-sm text-[#6B4B8A] px-8 py-4 rounded-full text-sm font-bold shadow-lg border border-[#E6E6FA]">
                  <Crown className="w-5 h-5" />
                  Discovered {filteredProducts.length} premium product{filteredProducts.length !== 1 ? 's' : ''} in {categoryName}
                </div>
              </motion.div>
            )}
          </>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default CategoryPage;