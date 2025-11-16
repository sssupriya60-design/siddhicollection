import { Instagram, Mail, Phone, Facebook, MapPin, Send } from "lucide-react";
import { motion } from "framer-motion";
import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const API_URL = import.meta.env.VITE_REACT_APP_API_URL || "http://localhost:3000";

type Category = { _id?: string; name?: string };

const fadeUp = (delay = 0.1) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.45, ease: "easeOut", delay },
});

// Enhanced Logo for Siddhi Collection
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

const Footer: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCats, setLoadingCats] = useState<boolean>(true);
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    (async () => {
      try {
        const { data } = await axios.get(`${API_URL}/api/getAllData`, {
          withCredentials: true,
          timeout: 10000,
          signal: controller.signal,
        });
        const cats: Category[] = Array.isArray(data?.data?.categories) ? data.data.categories : [];
        const seen = new Set<string>();
        const norm = cats
          .map((c) => ({ _id: c?._id, name: c?.name?.trim() }))
          .filter((c) => c.name && !seen.has(c.name!.toLowerCase()) && seen.add(c.name!.toLowerCase()));
        setCategories(norm);
      } catch (e: any) {
        if (e?.name !== "CanceledError" && e?.name !== "AbortError") {
          console.error("Footer: Failed fetching categories", e?.message || e);
          setCategories([]);
        }
      } finally {
        setLoadingCats(false);
      }
    })();

    return () => controller.abort();
  }, []);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    setSubscribing(true);
    // Simulate API call
    setTimeout(() => {
      toast({
        title: "Subscribed!",
        description: "Thank you for subscribing to our newsletter.",
      });
      setEmail("");
      setSubscribing(false);
    }, 1000);
  };

  const quickLinks = useMemo(
    () => [
      { label: "About Us", to: "/about" },
      { label: "Contact", to: "/contact" },
      { label: "Returns & Refunds", to: "/refund" },
      { label: "Privacy Policy", to: "/privacy" },
      { label: "Terms of Service", to: "/terms" },
    ],
    []
  );

  const contactInfo = useMemo(
    () => [
      {
        icon: Mail,
        label: "Email",
        value: "Sssupriya60@gmail.com",
        href: "Sssupriya60@gmail.com"
      },
      {
        icon: Phone,
        label: "Phone",
        value: "+91 9608879806",
        href: "tel:+919608879806"
      },
      {
        icon: MapPin,
        label: "Address",
        value: "Patna Mahendru bihar , 800006",
        href: "#"
      }
    ],
    []
  );

  const socialLinks = useMemo(
    () => [
      {
        icon: Instagram,
        href: "https://www.instagram.com/siddhii___collection",
        label: "Instagram"
      }
    ],
    []
  );

  return (
    <footer className="relative bg-gradient-to-br from-white via-[#FAF7FF] to-[#F5F0FA] border-t border-[#E6E6FA] overflow-hidden">
      {/* Enhanced Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-gradient-to-br from-[#E6E6FA]/30 to-[#D8BFD8]/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-gradient-to-tr from-[#C8A2C8]/20 to-[#9370DB]/20 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-gradient-to-r from-[#E6E6FA]/15 to-[#8A2BE2]/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 py-16 z-10">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-8 xl:gap-12 mb-12">
          {/* Brand Section */}
          <motion.div
            className="xl:col-span-1"
            {...fadeUp(0.1)}
          >
            <div className="mb-6">
              <LogoBrand />
            </div>
            <p className="text-[#7A54A2] leading-relaxed mb-8 text-sm">
              Discover exquisite jewelry collections curated with elegance and modern style. 
              Your perfect destination for contemporary fashion and timeless pieces that celebrate your unique beauty.
            </p>
            
            {/* Social Links */}
            <div className="flex space-x-3">
              {socialLinks.map((social, index) => (
                <motion.a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-white/80 backdrop-blur-sm border border-[#E6E6FA] rounded-xl hover:bg-white transition-all duration-300 shadow-sm hover:shadow-lg"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  aria-label={social.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                >
                  <social.icon size={18} className="text-[#6B4B8A]" />
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div {...fadeUp(0.15)}>
            <h4 className="text-lg font-bold mb-6 text-[#2D1B47] flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] rounded-full"></div>
              Quick Links
            </h4>
            <ul className="space-y-3">
              {quickLinks.map((link, index) => (
                <motion.li
                  key={link.label}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + index * 0.05 }}
                >
                  <Link
                    to={link.to}
                    className="text-[#7A54A2] hover:text-[#6B4B8A] transition-all duration-300 flex items-center group font-medium text-sm"
                  >
                    <div className="w-1.5 h-1.5 bg-[#E6E6FA] rounded-full mr-3 group-hover:bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] transition-all duration-300" />
                    {link.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Categories */}
          <motion.div {...fadeUp(0.2)}>
            <h4 className="text-lg font-bold mb-6 text-[#2D1B47] flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] rounded-full"></div>
              Collections
            </h4>
            <ul className="space-y-3 max-h-48 overflow-y-auto pr-4">
              {loadingCats ? (
                Array(5).fill(0).map((_, index) => (
                  <li key={index} className="flex items-center">
                    <div className="w-1.5 h-1.5 bg-[#E6E6FA] rounded-full mr-3"></div>
                    <div className="h-4 bg-gradient-to-r from-[#F5F0FA] to-[#E6E6FA] rounded animate-pulse w-32"></div>
                  </li>
                ))
              ) : categories.length > 0 ? (
                categories.slice(0, 8).map((cat, idx) => {
                  const name = cat.name || "";
                  const slug = name.toLowerCase().replace(/\s+/g, "-");
                  return (
                    <motion.li
                      key={cat._id || `${name}-${idx}`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 + idx * 0.05 }}
                    >
                      <Link
                        to={`/category/${slug}`}
                        className="text-[#7A54A2] hover:text-[#6B4B8A] transition-all duration-300 flex items-center group font-medium text-sm"
                      >
                        <div className="w-1.5 h-1.5 bg-[#E6E6FA] rounded-full mr-3 group-hover:bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] transition-all duration-300" />
                        {name}
                      </Link>
                    </motion.li>
                  );
                })
              ) : (
                <li className="text-[#A37CC8] text-sm">No collections available.</li>
              )}
            </ul>
          </motion.div>

          {/* Contact & Newsletter */}
          <motion.div {...fadeUp(0.25)}>
            <h4 className="text-lg font-bold mb-6 text-[#2D1B47] flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] rounded-full"></div>
              Stay Connected
            </h4>
            
            {/* Contact Information */}
            <div className="space-y-4 mb-8">
              {contactInfo.map((contact, index) => (
                <motion.a
                  key={contact.label}
                  href={contact.href}
                  className="flex items-center space-x-4 group p-3 rounded-xl hover:bg-white/50 transition-all duration-300"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                >
                  <div className="p-2 bg-white/80 backdrop-blur-sm border border-[#E6E6FA] rounded-lg group-hover:bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] group-hover:text-white transition-all duration-300">
                    <contact.icon size={16} className="text-[#6B4B8A] group-hover:text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[#6B4B8A] font-medium text-sm group-hover:text-[#2D1B47] transition-colors">
                      {contact.value}
                    </p>
                  </div>
                </motion.a>
              ))}
            </div>
            
            {/* Newsletter Signup */}
            <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-4 border border-[#E6E6FA]">
              <h5 className="font-semibold text-[#2D1B47] mb-3 text-sm">Join Our Newsletter</h5>
              <p className="text-[#7A54A2] text-xs mb-4">
                Get updates on new collections and exclusive offers
              </p>
              <form onSubmit={handleSubscribe} className="space-y-3">
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full px-4 py-3 bg-white border border-[#E6E6FA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#9370DB]/30 text-[#6B4B8A] placeholder-[#A37CC8] text-sm"
                    required
                  />
                </div>
                <motion.button
                  type="submit"
                  disabled={subscribing}
                  className="w-full bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] text-white py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 text-sm flex items-center justify-center gap-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {subscribing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Subscribing...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Subscribe
                    </>
                  )}
                </motion.button>
              </form>
            </div>
          </motion.div>
        </div>

        {/* Bottom Section */}
        <motion.div
          className="border-t border-[#E6E6FA] pt-8 flex flex-col md:flex-row justify-between items-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: "easeOut", delay: 0.3 }}
        >
          <p className="text-[#7A54A2] text-sm text-center md:text-left">
            © 2025 Siddhi Collection. All rights reserved. Crafted with 💜 for elegant fashion.
          </p>
          <div className="flex flex-wrap justify-center gap-6 text-sm">
            <Link to="/privacy" className="text-[#7A54A2] hover:text-[#6B4B8A] transition-colors font-medium text-xs">
              Privacy Policy
            </Link>
            <Link to="/terms" className="text-[#7A54A2] hover:text-[#6B4B8A] transition-colors font-medium text-xs">
              Terms of Service
            </Link>
            <Link to="/shipping" className="text-[#7A54A2] hover:text-[#6B4B8A] transition-colors font-medium text-xs">
              Shipping Info
            </Link>
            <Link to="/contact" className="text-[#7A54A2] hover:text-[#6B4B8A] transition-colors font-medium text-xs">
              Support
            </Link>
          </div>
        </motion.div>
      </div>
    </footer>
  );
};

// Toast function for subscription feedback
const toast = ({ title, description }: { title: string; description: string }) => {
  // This would typically come from your toast context
  console.log(`Toast: ${title} - ${description}`);
};

export default Footer;