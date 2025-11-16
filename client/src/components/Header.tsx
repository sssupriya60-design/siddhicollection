// src/components/Header.jsx

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ShoppingCart, User, LayoutDashboard, Heart, Menu, X } from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { useCart } from "./CartContext";
import { useWishlist } from "./WishlistContext";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import Fuse from "fuse.js";
import { TokenManager } from "@/utils/tokenManager";

const prefersReducedMotion =
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
const MotionDiv = prefersReducedMotion ? "div" : motion.div;

// 💜 Elegant Logo Component
const LogoBrand = () => (
  <div className="flex items-center gap-3">
    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#E6E6FA] to-[#D8BFD8] border border-[#C8A2C8]/50 shadow-lg flex items-center justify-center">
      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#9370DB] to-[#8A2BE2] shadow-inner"></div>
    </div>
    <div className="flex flex-col">
      <h1 className="font-bold text-xl bg-gradient-to-r from-[#6B4B8A] to-[#8A2BE2] bg-clip-text text-transparent tracking-tight">
        Siddhi Collection
      </h1>
      <p className="text-xs text-[#A37CC8] font-light">Elegant Jewelry</p>
    </div>
  </div>
);

const Header = () => {
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showNavbar, setShowNavbar] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [products, setProducts] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);

  const profileMenuRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const lastScrollY = useRef(0);
  const scrollRAF = useRef(null);

  const { user, logout, isAuthenticated } = useAuth();
  const { cart } = useCart();
  const { getTotalItems } = useWishlist();
  const { toast } = useToast();
  const navigate = useNavigate();

  const totalQuantity = useMemo(
    () => cart?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0,
    [cart]
  );
  const totalWishlistItems = useMemo(
    () => (getTotalItems ? getTotalItems() : 0),
    [getTotalItems]
  );

  const fuse = useMemo(() => {
    if (products.length === 0) return null;
    return new Fuse(products, {
      keys: ["Product_name", "Product_category.category", "Product_discription"],
      threshold: 0.4,
    });
  }, [products]);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setIsProfileMenuOpen(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target)) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(searchQuery.trim()), 250);
    return () => clearTimeout(id);
  }, [searchQuery]);

  useEffect(() => {
    if (!debouncedQuery || !fuse) return setSearchResults([]);
    const results = fuse.search(debouncedQuery).slice(0, 6).map((r) => r.item);
    setSearchResults(results);
  }, [debouncedQuery, fuse]);

  useEffect(() => {
    (async () => {
      try {
        const API_URL = import.meta.env.VITE_REACT_APP_API_URL || "http://localhost:3000";
        const res = await fetch(`${API_URL}/api/getproducts`, { credentials: "include" });
        const data = await res.json();
        setProducts(data.products || []);
      } catch {
        setProducts([]);
      }
    })();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (scrollRAF.current) return;
      scrollRAF.current = requestAnimationFrame(() => {
        const y = window.scrollY;
        setShowNavbar(y <= lastScrollY.current || y < 60);
        lastScrollY.current = y;
        scrollRAF.current = null;
      });
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const adminToken = TokenManager.getToken("admin");
    const userRole =
      user?.role === "admin" ||
      localStorage.getItem("user_role") === "admin";
    setIsAdmin(Boolean(adminToken && userRole));
  }, [user]);

  const handleLogout = useCallback(() => {
    logout();
    toast({ title: "Logged out", description: "See you soon!" });
    navigate("/");
    setIsMobileMenuOpen(false);
  }, [logout, toast, navigate]);

  const NavigationItem = ({ onClick, children, icon: Icon, isMobile = false }) => (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 ${
        isMobile 
          ? "w-full px-6 py-4 text-lg border-b border-[#F5F0FA] hover:bg-[#F9F6FF] transition-colors"
          : "px-4 py-2 text-[#6B4B8A] hover:text-[#8A2BE2] hover:bg-[#F9F6FF] rounded-xl transition-all duration-200"
      }`}
    >
      {Icon && <Icon size={isMobile ? 24 : 20} />}
      <span className={isMobile ? "font-medium" : "font-normal"}>{children}</span>
    </button>
  );

  return (
    <MotionDiv
      initial={{ y: -100 }}
      animate={{ y: showNavbar ? 0 : -100 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-xl border-b border-[#E6E6FA]/50 shadow-sm"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <button 
            onClick={() => navigate("/")} 
            className="flex items-center gap-2 transition-transform hover:scale-105 duration-200"
          >
            <LogoBrand />
          </button>

          {/* Desktop Search */}
          <div className="hidden lg:flex flex-1 mx-12 relative max-w-2xl">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for elegant jewelry..."
                className="w-full pl-12 pr-6 py-3 bg-[#FAF7FF] border border-[#E6E6FA] rounded-2xl focus:ring-3 focus:ring-[#C8A2C8]/30 focus:border-[#9370DB] transition-all duration-300 text-[#6B4B8A] placeholder-[#A37CC8] shadow-sm"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9370DB]" size={20} />
              
              {/* Search Results Dropdown */}
              <AnimatePresence>
                {searchResults.length > 0 && debouncedQuery && (
                  <MotionDiv
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-white border border-[#E6E6FA] rounded-2xl shadow-xl overflow-hidden z-50"
                  >
                    {searchResults.map((product, index) => (
                      <button
                        key={product.id || index}
                        onClick={() => {
                          navigate(`/product/${product.id}`);
                          setSearchQuery("");
                          setSearchResults([]);
                        }}
                        className="w-full px-4 py-3 text-left hover:bg-[#F9F6FF] border-b border-[#F5F0FA] last:border-b-0 transition-colors"
                      >
                        <div className="font-medium text-[#6B4B8A]">{product.Product_name}</div>
                        <div className="text-sm text-[#A37CC8]">{product.Product_category?.category}</div>
                      </button>
                    ))}
                  </MotionDiv>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-2">
            {isAdmin && (
              <button
                onClick={() => navigate("/admin")}
                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] text-white rounded-xl hover:from-[#8360D3] hover:to-[#7A1BE2] transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                <LayoutDashboard size={18} />
                <span className="font-medium">Admin</span>
              </button>
            )}

            <button
              onClick={() => navigate("/wishlist")}
              className="p-3 text-[#7A54A2] hover:text-[#8A2BE2] hover:bg-[#F9F6FF] rounded-xl relative transition-all duration-200 group"
            >
              <Heart size={22} className="group-hover:scale-110 transition-transform" />
              {totalWishlistItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-gradient-to-r from-[#FF6B9D] to-[#FF8E53] text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-lg">
                  {totalWishlistItems}
                </span>
              )}
            </button>

            <button
              onClick={() => navigate("/cart")}
              className="p-3 text-[#7A54A2] hover:text-[#8A2BE2] hover:bg-[#F9F6FF] rounded-xl relative transition-all duration-200 group"
            >
              <ShoppingCart size={22} className="group-hover:scale-110 transition-transform" />
              {totalQuantity > 0 && (
                <span className="absolute -top-1 -right-1 bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-lg">
                  {totalQuantity}
                </span>
              )}
            </button>

            {!isAuthenticated ? (
              <div className="flex items-center space-x-3 ml-2">
                <button
                  onClick={() => navigate("/login")}
                  className="px-6 py-2.5 text-[#6B4B8A] hover:text-[#8A2BE2] font-medium rounded-xl hover:bg-[#F9F6FF] transition-all duration-200"
                >
                  Sign In
                </button>
                <button
                  onClick={() => navigate("/signup")}
                  className="px-6 py-2.5 bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] text-white rounded-xl hover:from-[#8360D3] hover:to-[#7A1BE2] transition-all duration-300 shadow-lg hover:shadow-xl font-medium"
                >
                  Sign Up
                </button>
              </div>
            ) : (
              <div className="relative" ref={profileMenuRef}>
                <button
                  className="p-3 text-[#7A54A2] hover:text-[#8A2BE2] hover:bg-[#F9F6FF] rounded-xl transition-all duration-200 group"
                  onClick={() => setIsProfileMenuOpen((s) => !s)}
                >
                  <User size={22} className="group-hover:scale-110 transition-transform" />
                </button>
                <AnimatePresence>
                  {isProfileMenuOpen && (
                    <MotionDiv
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-56 bg-white border border-[#E6E6FA] rounded-2xl shadow-xl overflow-hidden z-50"
                    >
                      <div className="p-4 border-b border-[#F5F0FA] bg-gradient-to-r from-[#FAF7FF] to-[#F5F0FA]">
                        <div className="font-medium text-[#6B4B8A]">{user?.name || "User"}</div>
                        <div className="text-sm text-[#A37CC8]">{user?.email || ""}</div>
                      </div>
                      <button
                        onClick={() => {
                          navigate("/profile");
                          setIsProfileMenuOpen(false);
                        }}
                        className="w-full px-4 py-3 text-left text-[#6B4B8A] hover:bg-[#F9F6FF] transition-colors border-b border-[#F5F0FA]"
                      >
                        My Profile
                      </button>
                      <button
                        onClick={handleLogout}
                        className="w-full px-4 py-3 text-left text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        Logout
                      </button>
                    </MotionDiv>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            ref={mobileMenuRef}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-3 text-[#6B4B8A] hover:bg-[#F9F6FF] rounded-xl transition-all duration-200"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <MotionDiv
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-[#E6E6FA] shadow-lg"
          >
            <div className="px-4 py-4">
              {/* Mobile Search */}
              <div className="relative mb-4">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search jewelry..."
                  className="w-full pl-12 pr-4 py-3 bg-[#FAF7FF] border border-[#E6E6FA] rounded-xl text-[#6B4B8A] placeholder-[#A37CC8]"
                />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9370DB]" size={20} />
              </div>

              <div className="space-y-1">
                {isAdmin && (
                  <NavigationItem 
                    onClick={() => { navigate("/admin"); setIsMobileMenuOpen(false); }} 
                    icon={LayoutDashboard}
                    isMobile
                  >
                    Admin Dashboard
                  </NavigationItem>
                )}
                <NavigationItem 
                  onClick={() => { navigate("/wishlist"); setIsMobileMenuOpen(false); }} 
                  icon={Heart}
                  isMobile
                >
                  Wishlist {totalWishlistItems > 0 && `(${totalWishlistItems})`}
                </NavigationItem>
                <NavigationItem 
                  onClick={() => { navigate("/cart"); setIsMobileMenuOpen(false); }} 
                  icon={ShoppingCart}
                  isMobile
                >
                  Cart {totalQuantity > 0 && `(${totalQuantity})`}
                </NavigationItem>
                
                {isAuthenticated ? (
                  <>
                    <NavigationItem 
                      onClick={() => { navigate("/profile"); setIsMobileMenuOpen(false); }} 
                      icon={User}
                      isMobile
                    >
                      My Profile
                    </NavigationItem>
                    <button
                      onClick={handleLogout}
                      className="w-full px-6 py-4 text-lg text-rose-600 hover:bg-rose-50 border-b border-[#F5F0FA] transition-colors text-left flex items-center gap-3"
                    >
                      <User size={24} />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <NavigationItem
                      onClick={() => { navigate("/login"); setIsMobileMenuOpen(false); }} 
                      isMobile
                    >
                      Sign In
                    </NavigationItem>
                    <NavigationItem 
                      onClick={() => { navigate("/signup"); setIsMobileMenuOpen(false); }} 
                      isMobile
                    >
                      Sign Up
                    </NavigationItem>
                  </>
                )}
              </div>
            </div>
          </MotionDiv>
        )}
      </AnimatePresence>
    </MotionDiv>
  );
};

export default Header;