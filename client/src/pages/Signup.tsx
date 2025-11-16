import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff, Crown, Sparkles, Gem, Shield, Mail, User, Lock, ArrowRight } from "lucide-react";
import axios from "axios";
import { useAuth } from "@/components/AuthContext";
import { motion } from "framer-motion";

const API_URL = import.meta.env.VITE_REACT_APP_API_URL || "http://localhost:3000";

const Signup = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login } = useAuth();

  // Form fields
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // UI states
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Handle form submit for normal signup
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords do not match",
        variant: "destructive",
      });
      return;
    }
    setLoading(true);
    try {
      await axios.post(`${API_URL}/auth/signup`, {
        firstName: firstName || email.split("@")[0],
        email,
        password,
        confirmPassword,
      });

      const loginRes = await axios.post(
        `${API_URL}/auth/login`,
        { email, password },
        { withCredentials: true }
      );

      const data = loginRes.data;
      if (data.accessToken && data.reply) {
        localStorage.setItem("user_token", data.accessToken);
        localStorage.setItem("user", JSON.stringify(data.reply));
        login(data.reply);

        toast({
          title: "Welcome to Siddhi Collection!",
          description: "Your premium account has been created successfully.",
        });

        navigate("/");
      } else {
        throw new Error("Failed to sign in automatically");
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: err?.response?.data?.message || "Registration failed",
        variant: "destructive",
      });
      setLoading(false);
    }
  };

  // Handle Google OAuth signup
  const handleGoogleSignup = () => {
    window.location.href = `${API_URL}/auth/google`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-white via-[#FAF7FF] to-[#F5F0FA]">
      {/* Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-gradient-to-br from-[#E6E6FA]/40 to-[#D8BFD8]/30 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-gradient-to-tl from-[#C8A2C8]/30 to-[#9370DB]/30 rounded-full blur-3xl"></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, type: "spring" }}
          className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden border border-[#E6E6FA]"
        >
          {/* Header */}
          <div className="px-8 pt-8 text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm text-[#6B4B8A] px-6 py-3 rounded-full text-sm font-bold mb-6 border border-[#E6E6FA] shadow-lg"
            >
              <Crown className="w-4 h-4" />
              Siddhi Collection Premium
              <Gem className="w-4 h-4" />
            </motion.div>
            
            <motion.h2 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-4xl font-bold bg-gradient-to-r from-[#9370DB] via-[#8A2BE2] to-[#6B4B8A] bg-clip-text text-transparent mb-3"
            >
              Create Account
            </motion.h2>
            
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-[#7A54A2] text-base"
            >
              Join our exclusive jewelry collection
            </motion.p>
          </div>

          {/* Signup Form */}
          <motion.form
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            onSubmit={handleSubmit}
            className="px-8 pb-8 space-y-6 mt-6"
          >
            {/* Email Field */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
              className="space-y-3"
            >
              <label htmlFor="email" className="block text-sm font-semibold text-[#6B4B8A]">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#A37CC8]" />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="name@example.com"
                  className="h-12 bg-white/80 border-[#E6E6FA] focus:border-[#9370DB] focus:ring-[#9370DB]/20 rounded-xl pl-10 transition-all duration-300"
                />
              </div>
            </motion.div>

            {/* Name Field */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.65 }}
              className="space-y-3"
            >
              <label htmlFor="firstName" className="block text-sm font-semibold text-[#6B4B8A]">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#A37CC8]" />
                <Input
                  id="firstName"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Your full name"
                  className="h-12 bg-white/80 border-[#E6E6FA] focus:border-[#9370DB] focus:ring-[#9370DB]/20 rounded-xl pl-10 transition-all duration-300"
                />
              </div>
            </motion.div>

            {/* Password Field */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 }}
              className="space-y-3"
            >
              <label htmlFor="password" className="block text-sm font-semibold text-[#6B4B8A]">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#A37CC8]" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Create a secure password"
                  className="pr-10 h-12 bg-white/80 border-[#E6E6FA] focus:border-[#9370DB] focus:ring-[#9370DB]/20 rounded-xl pl-10 transition-all duration-300"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#9370DB] hover:text-[#6B4B8A] transition-colors duration-200"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              <p className="text-xs text-[#A37CC8]">Minimum 8 characters with letters and numbers</p>
            </motion.div>

            {/* Confirm Password Field */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.75 }}
              className="space-y-3"
            >
              <label htmlFor="confirmPassword" className="block text-sm font-semibold text-[#6B4B8A]">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#A37CC8]" />
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  placeholder="Confirm your password"
                  className="pr-10 h-12 bg-white/80 border-[#E6E6FA] focus:border-[#9370DB] focus:ring-[#9370DB]/20 rounded-xl pl-10 transition-all duration-300"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#9370DB] hover:text-[#6B4B8A] transition-colors duration-200"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </motion.div>

            {/* Security Notice */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="flex items-start space-x-4 p-4 bg-gradient-to-r from-[#FAF7FF] to-[#F5F0FA] rounded-2xl border border-[#E6E6FA]"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-[#E6E6FA] to-[#D8BFD8] rounded-xl flex items-center justify-center flex-shrink-0">
                <Shield className="h-5 w-5 text-[#6B4B8A]" />
              </div>
              <div className="text-sm">
                <p className="font-semibold text-[#2D1B47]">Secure Account</p>
                <p className="mt-1 text-[#7A54A2]">Your information is protected with enterprise-grade security</p>
              </div>
            </motion.div>

            {/* Terms Agreement */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.85 }}
              className="flex items-center space-x-3"
            >
              <input
                id="terms"
                name="terms"
                type="checkbox"
                required
                className="h-5 w-5 text-[#9370DB] focus:ring-[#9370DB] border-[#E6E6FA] rounded-lg transition-colors duration-200"
              />
              <label htmlFor="terms" className="text-sm text-[#7A54A2]">
                I agree to the{" "}
                <Link to={"/terms"} className="font-semibold text-[#9370DB] hover:text-[#6B4B8A] transition-colors duration-200">
                  Terms and Conditions
                </Link>
              </label>
            </motion.div>

            {/* Submit Button */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
            >
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] hover:from-[#8360D3] hover:to-[#7A1BE2] text-white font-bold shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105"
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-3">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Creating Your Account...
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    Create Premium Account
                    <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform duration-200" />
                  </div>
                )}
              </Button>
            </motion.div>

            {/* Divider */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.95 }}
              className="relative"
            >
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#E6E6FA]" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-3 bg-white/90 text-[#7A54A2] font-medium">Or continue with</span>
              </div>
            </motion.div>

            {/* Google Auth Button */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
            >
              <Button
                type="button"
                onClick={handleGoogleSignup}
                variant="outline"
                className="w-full h-12 rounded-xl border-2 border-[#E6E6FA] text-[#6B4B8A] hover:bg-[#F9F6FF] hover:border-[#9370DB] font-semibold transition-all duration-300 group"
              >
                <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Continue with Google
              </Button>
            </motion.div>
          </motion.form>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.05 }}
            className="px-8 pb-8 -mt-2"
          >
            <p className="text-center text-sm text-[#7A54A2]">
              Already have an account?{" "}
              <Link to="/login" className="font-semibold text-[#9370DB] hover:text-[#6B4B8A] transition-colors duration-200 inline-flex items-center gap-1">
                Sign in here
                <ArrowRight className="w-3 h-3" />
              </Link>
            </p>
          </motion.div>

          {/* Premium Accent */}
          <div className="h-2 w-full bg-gradient-to-r from-[#9370DB] via-[#8A2BE2] to-[#6B4B8A]" />
        </motion.div>
      </div>
    </div>
  );
};

export default Signup;