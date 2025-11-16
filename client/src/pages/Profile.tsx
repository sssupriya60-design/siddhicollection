import { useEffect, useState, useCallback } from "react";
import Header from "@/components/Header";
import { useAuth } from "@/components/AuthContext";
import { useToast } from "@/hooks/use-toast";
import axiosInstance from '@/utils/axiosConfig';
import { format, isValid } from "date-fns";
import { 
  User, 
  Mail, 
  Shield, 
  Calendar, 
  Phone, 
  MapPin, 
  Edit3, 
  Save, 
  X,
  CheckCircle,
  AlertCircle,
  Package,
  Heart,
  Sparkles,
  Crown,
  Gem,
  Award,
  Settings,
  ShoppingBag,
  Star,
  CreditCard
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface UserProfile {
  _id?: string;
  firstName: string;
  lastName?: string;
  email: string;
  phoneNo?: number | string;
  role: string;
  createdAt?: string;
  updatedAt?: string;
  isVerified?: boolean;
  isPhoneVerified?: boolean;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    pinCode?: string;
    country?: string;
  };
  street?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  country?: string;
  profilePicture?: string;
  dateOfBirth?: string;
  lastLogin?: string;
}

interface EditableUserData {
  firstName: string;
  lastName: string;
  phoneNo: string;
  street: string;
  city: string;
  state: string;
  pinCode: string;
  country: string;
}

const Profile = () => {
  const { user, updateUser }: { user: UserProfile | null; updateUser: (userData: any) => void } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editData, setEditData] = useState<EditableUserData>({
    firstName: '',
    lastName: '',
    phoneNo: '',
    street: '',
    city: '',
    state: '',
    pinCode: '',
    country: 'India'
  });

  const formatPhoneNumber = (phoneNo: string | number | undefined): string => {
    if (!phoneNo) return 'Not provided';
    
    const phoneStr = phoneNo.toString();
    
    if (phoneStr.startsWith('+91 ')) {
      return phoneStr;
    }
    
    if (phoneStr.startsWith('91') && phoneStr.length === 12) {
      const actualNumber = phoneStr.substring(2);
      return `+91 ${actualNumber.replace(/(\d{5})(\d{5})/, '$1-$2')}`;
    }
    
    if (phoneStr.length === 10 && /^\d+$/.test(phoneStr)) {
      return `+91 ${phoneStr.replace(/(\d{5})(\d{5})/, '$1-$2')}`;
    }
    
    return phoneStr;
  };

  const validateEditData = (): boolean => {
    if (!editData.firstName.trim()) {
      toast({
        title: "Validation Error",
        description: "First name is required",
        variant: "destructive"
      });
      return false;
    }
    
    if (editData.phoneNo) {
      const cleanPhone = editData.phoneNo.replace(/\D/g, '');
      
      if (cleanPhone.length !== 10) {
        toast({
          title: "Validation Error", 
          description: "Phone number must be exactly 10 digits",
          variant: "destructive"
        });
        return false;
      }
      
      if (!['6', '7', '8', '9'].includes(cleanPhone[0])) {
        toast({
          title: "Validation Error",
          description: "Indian mobile numbers must start with 6, 7, 8, or 9",
          variant: "destructive"
        });
        return false;
      }
    }
    
    return true;
  };

  const fetchUserProfile = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const response = await axiosInstance.get('/auth/user/profile');
      const profileData = response.data.user || response.data;

      setUserProfile(profileData);
      
      let cleanPhoneForEdit = '';
      if (profileData.phoneNo) {
        const phoneStr = profileData.phoneNo.toString();
        
        if (phoneStr.startsWith('+91 ')) {
          cleanPhoneForEdit = phoneStr.substring(4);
        } else if (phoneStr.startsWith('91') && phoneStr.length === 12) {
          cleanPhoneForEdit = phoneStr.substring(2);
        } else if (phoneStr.length === 10) {
          cleanPhoneForEdit = phoneStr;
        }
      }
      
      setEditData({
        firstName: profileData.firstName || '',
        lastName: profileData.lastName || '',
        phoneNo: cleanPhoneForEdit,
        street: profileData.address?.street || profileData.street || '',
        city: profileData.address?.city || profileData.city || '',
        state: profileData.address?.state || profileData.state || '',
        pinCode: profileData.address?.pinCode || profileData.pinCode || '',
        country: profileData.address?.country || profileData.country || 'India'
      });
      
    } catch (error) {
      console.error('Error fetching user profile:', error);
      
      if (user) {
        setUserProfile(user);
        
        let cleanPhoneForEdit = '';
        if (user.phoneNo) {
          const phoneStr = user.phoneNo.toString();
          if (phoneStr.startsWith('+91 ')) {
            cleanPhoneForEdit = phoneStr.substring(4);
          } else if (phoneStr.startsWith('91') && phoneStr.length === 12) {
            cleanPhoneForEdit = phoneStr.substring(2);
          } else if (phoneStr.length === 10) {
            cleanPhoneForEdit = phoneStr;
          }
        }
        
        setEditData({
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          phoneNo: cleanPhoneForEdit,
          street: user.address?.street || user.street || '',
          city: user.address?.city || user.city || '',
          state: user.address?.state || user.state || '',
          pinCode: user.address?.pinCode || user.pinCode || '',
          country: user.address?.country || user.country || 'India'
        });
      }
      
      toast({
        title: "Profile Load Warning", 
        description: "Some profile data may not be available. Please try refreshing.",
        variant: "default"
      });
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  useEffect(() => {
    fetchUserProfile();
  }, [fetchUserProfile]);

  const handleSaveProfile = async () => {
    if (!userProfile || !validateEditData()) return;
    
    setIsSaving(true);
    try {
      const cleanPhoneNumber = editData.phoneNo ? editData.phoneNo.replace(/\D/g, '') : null;
      
      const updatePayload = {
        firstName: editData.firstName.trim(),
        lastName: editData.lastName.trim(),
        phoneNo: cleanPhoneNumber ? `+91 ${cleanPhoneNumber}` : null,
        address: {
          street: editData.street.trim() || null,
          city: editData.city.trim() || null,
          state: editData.state.trim() || null,
          pinCode: editData.pinCode.trim() || null,
          country: editData.country.trim() || 'India'
        }
      };

      const response = await axiosInstance.put('/auth/user/profile', updatePayload);
      const updatedProfile = response.data.user || response.data;
      
      setUserProfile(updatedProfile);
      updateUser(updatedProfile);
      setIsEditing(false);
      
      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated.",
        variant: "default"
      });
      
    } catch (error) {
      console.error('Error updating profile:', error);
      
      toast({
        title: "Update Failed",
        description: "Failed to update profile. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (field: keyof EditableUserData, value: string) => {
    setEditData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const formatDate = (dateString: string | undefined, formatString: string): string => {
    if (!dateString) return 'N/A';
    
    try {
      const date = new Date(dateString);
      if (!isValid(date)) return 'N/A';
      return format(date, formatString);
    } catch (error) {
      console.error('Date formatting error:', error);
      return 'N/A';
    }
  };

  const getUserInitials = (firstName?: string, lastName?: string): string => {
    const first = firstName?.trim() || '';
    const last = lastName?.trim() || '';
    
    if (first && last) {
      return `${first.charAt(0).toUpperCase()}${last.charAt(0).toUpperCase()}`;
    } else if (first) {
      return first.charAt(0).toUpperCase();
    } else if (last) {
      return last.charAt(0).toUpperCase();
    } else {
      return 'U';
    }
  };

  const getDisplayName = (firstName?: string, lastName?: string): string => {
    const first = firstName?.trim() || '';
    const last = lastName?.trim() || '';
    
    if (first && last) {
      return `${first} ${last}`;
    } else if (first) {
      return first;
    } else if (last) {
      return last;
    } else {
      return 'User';
    }
  };

  const getFormattedAddress = (profile: UserProfile): string => {
    const address = profile.address || profile;
    const parts = [
      address.street,
      address.city,
      address.state,
      address.pinCode,
      address.country
    ].filter(Boolean);
    
    return parts.length > 0 ? parts.join(', ') : 'Not provided';
  };

  const LoadingSpinner = () => (
    <div className="min-h-screen flex flex-col justify-center items-center py-20 bg-gradient-to-br from-white via-[#FAF7FF] to-[#F5F0FA]">
      <div className="relative mb-6">
        <div className="w-16 h-16 border-4 border-[#E6E6FA] rounded-full animate-spin"></div>
        <div className="absolute top-0 left-0 w-16 h-16 border-4 border-[#9370DB] rounded-full animate-spin border-t-transparent"></div>
      </div>
      <p className="text-[#6B4B8A] text-lg font-medium">Loading your profile...</p>
    </div>
  );

  if (!user) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-white via-[#FAF7FF] to-[#F5F0FA]">
          <Card className="text-center max-w-md p-8 border-[#E6E6FA] bg-white/80 backdrop-blur-sm shadow-2xl rounded-3xl">
            <CardContent className="pt-6">
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-[#E6E6FA] to-[#D8BFD8] rounded-full flex items-center justify-center">
                <User className="text-[#6B4B8A]" size={32} />
              </div>
              <h1 className="text-3xl font-bold text-[#2D1B47] mb-4">
                Please Login
              </h1>
              <p className="text-[#7A54A2] mb-8 text-base leading-relaxed">
                You need to be logged in to view your profile information.
              </p>
              <Button 
                onClick={() => navigate('/login')}
                className="bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] hover:from-[#8360D3] hover:to-[#7A1BE2] text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
              >
                Go to Login
              </Button>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  const currentProfile = userProfile || user;

  return (
    <>
      <Header />
      <div className="min-h-screen py-16 px-4 lg:px-8 pt-24 bg-gradient-to-br from-white via-[#FAF7FF] to-[#F5F0FA]">
        {/* Background Decorations */}
        <div className="fixed top-20 left-10 w-32 h-32 rounded-full bg-[#E6E6FA]/20 blur-3xl animate-pulse" />
        <div className="fixed bottom-40 right-10 w-48 h-48 rounded-full bg-[#D8BFD8]/20 blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        
        <div className="max-w-6xl mx-auto relative z-10">
          {/* Page Header */}
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="inline-flex items-center gap-3 bg-white/80 backdrop-blur-sm text-[#6B4B8A] px-6 py-3 rounded-full text-sm font-semibold mb-6 border border-[#E6E6FA] shadow-lg"
            >
              <Crown className="w-4 h-4" />
              Siddhi Collection Premium
            </motion.div>
            <h1 className="text-4xl md:text-5xl font-bold text-[#2D1B47] mb-4">
              My Profile
            </h1>
            <p className="text-lg text-[#7A54A2] max-w-2xl mx-auto leading-relaxed">
              Manage your account information and preferences with elegance
            </p>
          </motion.div>

          {loading ? (
            <LoadingSpinner />
          ) : (
            <>
              {/* Profile Header Section */}
              <motion.div 
                className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl border border-[#E6E6FA] p-8 mb-8"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
              >
                <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8">
                  {/* Avatar Section */}
                  <div className="relative group">
                    <div className="w-32 h-32 bg-gradient-to-br from-[#9370DB] to-[#8A2BE2] rounded-full flex items-center justify-center shadow-2xl">
                      <span className="text-4xl font-bold text-white">
                        {getUserInitials(currentProfile.firstName, currentProfile.lastName)}
                      </span>
                    </div>
                    <div className="absolute -bottom-2 -right-2">
                      <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg border border-[#E6E6FA]">
                        {currentProfile.isVerified ? (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        ) : (
                          <AlertCircle className="w-5 h-5 text-[#9370DB]" />
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* User Info */}
                  <div className="flex-1 text-center lg:text-left">
                    <h2 className="text-3xl font-bold text-[#2D1B47] mb-3">
                      {getDisplayName(currentProfile.firstName, currentProfile.lastName)}
                    </h2>
                    <div className="flex flex-wrap gap-3 items-center justify-center lg:justify-start mb-4">
                      <div className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FAF7FF] to-[#F5F0FA] px-4 py-2 rounded-full border border-[#E6E6FA]">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        <span className="text-sm font-medium text-[#6B4B8A]">Active Account</span>
                      </div>
                      
                      {currentProfile.isPhoneVerified && (
                        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-green-50 to-emerald-50 px-4 py-2 rounded-full border border-green-200">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-sm font-medium text-green-700">Phone Verified</span>
                        </div>
                      )}

                      <Badge className="bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] text-white text-sm px-4 py-1 border-0">
                        {currentProfile.role || 'user'}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap gap-6 text-[#7A54A2]">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        <span className="text-sm">{currentProfile.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span className="text-sm">
                          Joined {formatDate(currentProfile.createdAt, 'MMM yyyy')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Edit Button */}
                  <Button
                    onClick={() => setIsEditing(true)}
                    className="bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] hover:from-[#8360D3] hover:to-[#7A1BE2] text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    <Edit3 className="w-4 h-4 mr-2" />
                    Edit Profile
                  </Button>
                </div>
              </motion.div>

              {/* Quick Actions */}
              <motion.div 
                className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                {[
                  { icon: ShoppingBag, label: "My Orders", path: "/orders", color: "text-[#9370DB]" },
                  { icon: Heart, label: "Wishlist", path: "/wishlist", color: "text-rose-500" },
                  { icon: Sparkles, label: "Hampers", path: "/custom-hamper", color: "text-[#8A2BE2]" },
                  { icon: CreditCard, label: "Payments", path: "/payments", color: "text-green-500" },
                ].map((action, index) => (
                  <motion.button
                    key={action.label}
                    onClick={() => navigate(action.path)}
                    className="flex flex-col items-center p-6 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-[#E6E6FA] hover:shadow-2xl transition-all duration-300 hover:scale-105"
                    whileHover={{ y: -4 }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="w-12 h-12 bg-gradient-to-br from-[#FAF7FF] to-[#F5F0FA] rounded-xl flex items-center justify-center mb-3 border border-[#E6E6FA]">
                      <action.icon className={`w-6 h-6 ${action.color}`} />
                    </div>
                    <span className="text-sm font-semibold text-[#2D1B47]">{action.label}</span>
                  </motion.button>
                ))}
              </motion.div>

              {/* Profile Information Grid */}
              <motion.div 
                className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-[#E6E6FA] p-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                {/* Edit mode header */}
                {isEditing && (
                  <div className="flex flex-col sm:flex-row items-center justify-between mb-8 p-6 bg-gradient-to-r from-[#FAF7FF] to-[#F5F0FA] rounded-2xl border border-[#E6E6FA]">
                    <div className="flex items-center gap-3 mb-4 sm:mb-0">
                      <Edit3 className="w-5 h-5 text-[#9370DB]" />
                      <span className="font-semibold text-[#6B4B8A] text-lg">Editing Profile</span>
                    </div>
                    <div className="flex gap-3">
                      <Button
                        variant="outline"
                        onClick={() => setIsEditing(false)}
                        disabled={isSaving}
                        className="border-[#E6E6FA] text-[#6B4B8A] hover:bg-[#F9F6FF] hover:border-[#9370DB] rounded-xl transition-all duration-300"
                      >
                        <X className="w-4 h-4 mr-2" />
                        Cancel
                      </Button>
                      <Button
                        onClick={handleSaveProfile}
                        disabled={isSaving}
                        className="bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] hover:from-[#8360D3] hover:to-[#7A1BE2] text-white rounded-xl font-semibold transition-all duration-300"
                      >
                        {isSaving ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <Save className="w-4 h-4 mr-2" />
                            Save Changes
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                  {/* Personal Details */}
                  <div className="space-y-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-r from-[#FAF7FF] to-[#F5F0FA] rounded-xl flex items-center justify-center border border-[#E6E6FA]">
                        <User className="w-5 h-5 text-[#9370DB]" />
                      </div>
                      <h3 className="text-2xl font-bold text-[#2D1B47]">Personal Details</h3>
                    </div>

                    {/* Personal Details Fields */}
                    {[
                      { 
                        label: "First Name", 
                        value: currentProfile.firstName || 'Not provided',
                        field: 'firstName' as keyof EditableUserData,
                        icon: User,
                        placeholder: "Enter first name"
                      },
                      { 
                        label: "Last Name", 
                        value: currentProfile.lastName || 'Not provided',
                        field: 'lastName' as keyof EditableUserData,
                        icon: User,
                        placeholder: "Enter last name"
                      },
                      { 
                        label: "Email Address", 
                        value: currentProfile.email || 'Not provided',
                        field: null,
                        icon: Mail,
                        description: "Email cannot be changed"
                      },
                      { 
                        label: "Phone Number", 
                        value: formatPhoneNumber(currentProfile.phoneNo),
                        field: 'phoneNo' as keyof EditableUserData,
                        icon: Phone,
                        placeholder: "Enter 10-digit mobile number",
                        type: "tel",
                        verified: currentProfile.isPhoneVerified
                      },
                    ].map((field, index) => (
                      <motion.div
                        key={field.label}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 + index * 0.1 }}
                        className="bg-gradient-to-br from-[#FAF7FF] to-[#F5F0FA] p-6 rounded-2xl border border-[#E6E6FA] hover:shadow-lg transition-all duration-300"
                      >
                        <div className="flex items-center gap-3 mb-4">
                          <field.icon className="w-5 h-5 text-[#9370DB]" />
                          <label className="text-sm font-semibold text-[#6B4B8A] uppercase tracking-wide">
                            {field.label}
                          </label>
                        </div>
                        
                        {isEditing && field.field ? (
                          <div className="space-y-3">
                            <Input
                              type={field.type || "text"}
                              value={editData[field.field]}
                              onChange={(e) => handleInputChange(field.field!, field.type === 'tel' ? e.target.value.replace(/\D/g, '').slice(0, 10) : e.target.value)}
                              className="text-lg font-bold border-[#E6E6FA] focus:border-[#9370DB] rounded-xl bg-white"
                              placeholder={field.placeholder}
                              maxLength={field.type === 'tel' ? 10 : undefined}
                            />
                            {field.verified && (
                              <div className="flex items-center gap-2">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                <span className="text-sm text-green-600 font-medium">Verified</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div>
                            <p className="text-xl font-bold text-[#2D1B47]">
                              {field.value}
                            </p>
                            {field.description && (
                              <p className="text-sm text-[#7A54A2] mt-2">{field.description}</p>
                            )}
                            {field.verified && (
                              <div className="flex items-center gap-2 mt-2">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                <span className="text-sm text-green-600 font-medium">Verified</span>
                              </div>
                            )}
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>

                  {/* Address & Account Information */}
                  <div className="space-y-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-r from-[#FAF7FF] to-[#F5F0FA] rounded-xl flex items-center justify-center border border-[#E6E6FA]">
                        <MapPin className="w-5 h-5 text-[#9370DB]" />
                      </div>
                      <h3 className="text-2xl font-bold text-[#2D1B47]">Address & Account</h3>
                    </div>

                    {/* Address Field */}
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 }}
                      className="bg-gradient-to-br from-[#FAF7FF] to-[#F5F0FA] p-6 rounded-2xl border border-[#E6E6FA] hover:shadow-lg transition-all duration-300"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <MapPin className="w-5 h-5 text-[#9370DB]" />
                        <label className="text-sm font-semibold text-[#6B4B8A] uppercase tracking-wide">
                          Address
                        </label>
                      </div>
                      {isEditing ? (
                        <div className="space-y-4">
                          <Input
                            value={editData.street}
                            onChange={(e) => handleInputChange('street', e.target.value)}
                            placeholder="Street address"
                            className="border-[#E6E6FA] focus:border-[#9370DB] rounded-xl bg-white"
                          />
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <Input
                              value={editData.city}
                              onChange={(e) => handleInputChange('city', e.target.value)}
                              placeholder="City"
                              className="border-[#E6E6FA] focus:border-[#9370DB] rounded-xl bg-white"
                            />
                            <Input
                              value={editData.state}
                              onChange={(e) => handleInputChange('state', e.target.value)}
                              placeholder="State"
                              className="border-[#E6E6FA] focus:border-[#9370DB] rounded-xl bg-white"
                            />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <Input
                              value={editData.pinCode}
                              onChange={(e) => handleInputChange('pinCode', e.target.value)}
                              placeholder="PIN Code"
                              className="border-[#E6E6FA] focus:border-[#9370DB] rounded-xl bg-white"
                            />
                            <Input
                              value={editData.country}
                              onChange={(e) => handleInputChange('country', e.target.value)}
                              placeholder="Country"
                              className="border-[#E6E6FA] focus:border-[#9370DB] rounded-xl bg-white"
                            />
                          </div>
                        </div>
                      ) : (
                        <p className="text-lg font-medium text-[#2D1B47] leading-relaxed">
                          {getFormattedAddress(currentProfile)}
                        </p>
                      )}
                    </motion.div>

                    {/* Account Information Fields */}
                    {[
                      {
                        label: "Member Since",
                        value: formatDate(currentProfile.createdAt, 'MMMM d, yyyy'),
                        description: formatDate(currentProfile.createdAt, "'Joined' EEEE 'at' h:mm a"),
                        icon: Calendar
                      },
                      {
                        label: "Account Status",
                        value: "Active",
                        description: "Your account is in good standing",
                        icon: Shield
                      },
                    ].map((field, index) => (
                      <motion.div
                        key={field.label}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + index * 0.1 }}
                        className="bg-gradient-to-br from-[#FAF7FF] to-[#F5F0FA] p-6 rounded-2xl border border-[#E6E6FA] hover:shadow-lg transition-all duration-300"
                      >
                        <div className="flex items-center gap-3 mb-4">
                          <field.icon className="w-5 h-5 text-[#9370DB]" />
                          <label className="text-sm font-semibold text-[#6B4B8A] uppercase tracking-wide">
                            {field.label}
                          </label>
                        </div>
                        <p className="text-xl font-bold text-[#2D1B47]">
                          {field.value}
                        </p>
                        <p className="text-sm text-[#7A54A2] mt-2">
                          {field.description}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default Profile;