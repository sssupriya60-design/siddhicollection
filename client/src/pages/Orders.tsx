import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import { useAuth } from "@/components/AuthContext";
import { useToast } from "@/hooks/use-toast";
import axiosInstance from "@/utils/axiosConfig";
import { TokenManager } from "@/utils/tokenManager";
import { format, isValid } from "date-fns";
import {
  Package,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw,
  CreditCard,
  Gift,
  User,
  ArrowLeft,
  Sparkles,
  Eye,
  MapPin,
} from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

/* Types */
type OrderState = "pending" | "processing" | "shipped" | "delivered" | "cancelled" | "failed";
type PayState = "initiated" | "pending" | "paid" | "failed";

interface OrderItem {
  _id?: string;
  productId: string | {
    _id?: string;
    Product_name?: string;
    name?: string;
    Product_image?: string[];
    image?: string;
  };
  name?: string;
  quantity: number;
  price: number;
  image?: string;
}

interface BackendOrder {
  _id: string;
  createdAt: string;
  status: OrderState;
  paymentStatus: PayState;
  paymentMethod: string;
  totalAmount: number;
  itemsTotal?: number;
  deliveryCharge?: number;
  items: OrderItem[];
  shippingAddress: Record<string, string>;
  isCustomHamper?: boolean;
  trackingNumber?: string;
}

interface DisplayOrder {
  _id: string;
  createdAt: string;
  orderStatus: OrderState;
  paymentStatus: PayState;
  paymentMethod: string;
  totalAmount: number;
  itemsTotal: number;
  deliveryCharge: number;
  itemThumb: string;
  itemCount: number;
  isCustomHamper?: boolean;
  trackingNumber?: string;
}

/* Lavender theme configs */
const orderStatus = {
  pending: { 
    icon: Clock, 
    variant: "secondary" as const, 
    label: "Order Placed", 
    progress: 25,
    bgColor: "bg-[#FAF7FF]",
    textColor: "text-[#9370DB]",
    borderColor: "border-[#E6E6FA]",
    gradient: "from-[#FAF7FF] to-[#F5F0FA]"
  },
  processing: { 
    icon: Package, 
    variant: "default" as const, 
    label: "Processing", 
    progress: 50,
    bgColor: "bg-[#FAF7FF]",
    textColor: "text-[#9370DB]",
    borderColor: "border-[#E6E6FA]",
    gradient: "from-[#FAF7FF] to-[#F5F0FA]"
  },
  shipped: { 
    icon: Truck, 
    variant: "outline" as const, 
    label: "Shipped", 
    progress: 75,
    bgColor: "bg-[#FAF7FF]",
    textColor: "text-[#9370DB]",
    borderColor: "border-[#E6E6FA]",
    gradient: "from-[#FAF7FF] to-[#F5F0FA]"
  },
  delivered: { 
    icon: CheckCircle, 
    variant: "default" as const, 
    label: "Delivered", 
    progress: 100,
    bgColor: "bg-[#F0FDF4]",
    textColor: "text-[#10B981]",
    borderColor: "border-[#D1FAE5]",
    gradient: "from-[#F0FDF4] to-[#D1FAE5]"
  },
  cancelled: { 
    icon: XCircle, 
    variant: "destructive" as const, 
    label: "Cancelled", 
    progress: 0,
    bgColor: "bg-[#FEF2F2]",
    textColor: "text-[#EF4444]",
    borderColor: "border-[#FECACA]",
    gradient: "from-[#FEF2F2] to-[#FECACA]"
  },
  failed: { 
    icon: XCircle, 
    variant: "destructive" as const, 
    label: "Failed", 
    progress: 0,
    bgColor: "bg-[#FEF2F2]",
    textColor: "text-[#EF4444]",
    borderColor: "border-[#FECACA]",
    gradient: "from-[#FEF2F2] to-[#FECACA]"
  },
};

const payStatus = {
  initiated: { 
    variant: "secondary" as const, 
    label: "Initiated", 
    color: "bg-[#9370DB]",
    textColor: "text-[#9370DB]"
  },
  pending: { 
    variant: "outline" as const, 
    label: "Pending", 
    color: "bg-[#C8A2C8]",
    textColor: "text-[#7A54A2]"
  },
  paid: { 
    variant: "default" as const, 
    label: "Paid", 
    color: "bg-[#10B981]",
    textColor: "text-[#10B981]"
  },
  failed: { 
    variant: "destructive" as const, 
    label: "Failed", 
    color: "bg-[#EF4444]",
    textColor: "text-[#EF4444]"
  },
};

const PLACEHOLDER = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjRjNGNEY2Ii8+CjxjaXJjbGUgY3g9IjMyIiBjeT0iMzIiIHI9IjgiIGZpbGw9IiM5Q0EzQUYiLz4KPC9zdmc+";

const Orders = () => {
  const { user } = useAuth();
  const userId = user?._id || user?.id;
  const { toast } = useToast();
  const navigate = useNavigate();

  const [orders, setOrders] = useState<DisplayOrder[]>([]);
  const [loading, setLoading] = useState(false);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return isValid(d) ? format(d, "MMM dd, yyyy") : "—";
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return isValid(d) ? format(d, "h:mm a") : "";
  };

  /* Transform backend order to display format */
  const transformOrder = (o: BackendOrder): DisplayOrder => {
    const delivery = o.deliveryCharge ?? 80;
    const itemsTotal = o.itemsTotal ?? Math.max(0, o.totalAmount - delivery);
    
    const firstItem = o.items[0];
    let thumb = PLACEHOLDER;
    
    if (firstItem) {
      if (typeof firstItem.productId === "object" && firstItem.productId) {
        thumb = firstItem.productId.Product_image?.[0] || firstItem.productId.image || PLACEHOLDER;
      } else if (firstItem.image) {
        thumb = firstItem.image;
      }
    }

    return {
      _id: o._id,
      createdAt: o.createdAt,
      orderStatus: o.status,
      paymentStatus: o.paymentStatus,
      paymentMethod: o.paymentMethod,
      totalAmount: o.totalAmount,
      itemsTotal,
      deliveryCharge: delivery,
      itemThumb: thumb,
      itemCount: o.items.length,
      isCustomHamper: o.isCustomHamper,
      trackingNumber: o.trackingNumber,
    };
  };

  /* Fetch orders */
  useEffect(() => {
    if (!userId) return;

    const fetchOrders = async () => {
      setLoading(true);
      try {
        if (!TokenManager.getToken("user")) throw new Error("Authentication required");
        
        const res = await axiosInstance.get(`/orders/${userId}`);
        const list = res.data.orders as BackendOrder[];
        
        setOrders(
          list.map(transformOrder).sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
        );
      } catch (error: any) {
        toast({
          title: "Failed to load orders",
          description: error.message || "Something went wrong",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [userId, toast]);

  /* Loading state */
  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-br from-white via-[#FAF7FF] to-[#F5F0FA]">
          <div className="px-4 pt-24 pb-8">
            <div className="max-w-2xl mx-auto space-y-6">
              {/* Loading Header */}
              <div className="text-center mb-8">
                <div className="w-16 h-1 bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] rounded-full mx-auto mb-4"></div>
                <div className="h-8 bg-[#F5F0FA] rounded-lg w-48 mx-auto mb-2 animate-pulse"></div>
                <div className="h-4 bg-[#F5F0FA] rounded w-32 mx-auto animate-pulse"></div>
              </div>

              {/* Loading Cards */}
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="animate-pulse border-[#E6E6FA] bg-white/50 backdrop-blur-sm">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-[#F5F0FA] rounded-xl"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-[#F5F0FA] rounded w-3/4"></div>
                        <div className="h-3 bg-[#F5F0FA] rounded w-1/2"></div>
                        <div className="h-3 bg-[#F5F0FA] rounded w-1/3"></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </>
    );
  }

  /* Not authenticated */
  if (!userId) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-br from-white via-[#FAF7FF] to-[#F5F0FA]">
          <div className="px-4 pt-24 pb-8">
            <Card className="max-w-md mx-auto text-center border-[#E6E6FA] bg-white/80 backdrop-blur-sm shadow-xl rounded-3xl">
              <CardContent className="pt-8 px-6 pb-6">
                <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-[#E6E6FA] to-[#D8BFD8] rounded-full flex items-center justify-center">
                  <User className="text-[#6B4B8A]" size={32} />
                </div>
                <h2 className="text-2xl font-bold mb-3 text-[#2D1B47]">Login Required</h2>
                <p className="text-[#7A54A2] mb-6 text-base">
                  Please log in to view your orders
                </p>
                <Button 
                  onClick={() => navigate("/login")} 
                  className="w-full bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] hover:from-[#8360D3] hover:to-[#7A1BE2] text-white py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  Go to Login
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header />
      {/* Lavender gradient background */}
      <div className="min-h-screen bg-gradient-to-br from-white via-[#FAF7FF] to-[#F5F0FA]">
        <div className="px-4 pt-24 pb-8">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <Button
                variant="ghost"
                onClick={() => navigate("/profile")}
                className="mb-6 -ml-3 text-[#6B4B8A] hover:text-[#8A2BE2] hover:bg-[#F9F6FF] rounded-xl transition-all duration-300"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Profile
              </Button>
              
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring" }}
                  className="flex justify-center mb-4"
                >
                  <div className="flex items-center gap-3 bg-white/80 backdrop-blur-sm rounded-full px-6 py-3 border border-[#E6E6FA] shadow-lg">
                    <Package className="text-[#9370DB]" size={20} />
                    <span className="text-sm font-semibold text-[#6B4B8A]">Order History</span>
                  </div>
                </motion.div>

                <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-[#9370DB] via-[#8A2BE2] to-[#6B4B8A] bg-clip-text text-transparent">
                  My Orders
                </h1>
                <p className="text-[#7A54A2] text-lg">
                  {orders.length} order{orders.length !== 1 ? "s" : ""} • Your shopping journey
                </p>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 text-[#7A54A2]">
                  <Sparkles size={16} />
                  <span className="text-sm font-medium">Track your orders</span>
                </div>
                
                <Button
                  variant="outline"
                  onClick={() => window.location.reload()}
                  disabled={loading}
                  className="border-[#E6E6FA] text-[#6B4B8A] hover:bg-[#F9F6FF] hover:border-[#9370DB] rounded-xl transition-all duration-300"
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
                  Refresh
                </Button>
              </div>
            </motion.div>

            {/* Empty state */}
            {orders.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card className="text-center py-12 border-[#E6E6FA] bg-white/80 backdrop-blur-sm shadow-xl rounded-3xl">
                  <CardContent>
                    <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-[#E6E6FA] to-[#D8BFD8] rounded-full flex items-center justify-center">
                      <Package className="text-[#6B4B8A]" size={40} />
                    </div>
                    <h3 className="text-2xl font-bold mb-3 text-[#2D1B47]">No Orders Yet</h3>
                    <p className="text-[#7A54A2] mb-6 text-base max-w-md mx-auto">
                      Start your shopping journey and discover beautiful pieces that tell your story
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                      <Button 
                        onClick={() => navigate("/")} 
                        className="bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] hover:from-[#8360D3] hover:to-[#7A1BE2] text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                      >
                        Start Shopping
                      </Button>
                      <Button 
                        variant="outline"
                        onClick={() => navigate("/categories")} 
                        className="border-[#E6E6FA] text-[#6B4B8A] hover:bg-[#F9F6FF] hover:border-[#9370DB] px-8 py-3 rounded-xl font-semibold transition-all duration-300"
                      >
                        Browse Collections
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              /* Orders list */
              <div className="grid gap-6">
                {orders.map((order, index) => {
                  const status = orderStatus[order.orderStatus];
                  const payment = payStatus[order.paymentStatus];
                  const StatusIcon = status.icon;

                  return (
                    <motion.div
                      key={order._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.1 }}
                    >
                      <Card className={`overflow-hidden border-2 bg-white/90 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 ${status.borderColor} rounded-3xl`}>
                        <CardHeader className="pb-4 px-6 pt-6">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className={`w-12 h-12 ${status.bgColor} rounded-xl flex items-center justify-center border ${status.borderColor} shadow-sm`}>
                                <StatusIcon className={`w-6 h-6 ${status.textColor}`} />
                              </div>
                              
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <span className="font-bold text-lg bg-gradient-to-r from-[#2D1B47] to-[#6B4B8A] bg-clip-text text-transparent">
                                    #{order._id.slice(-8).toUpperCase()}
                                  </span>
                                  {order.isCustomHamper && (
                                    <Badge className="bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] text-white text-xs px-3 py-1 border-0 shadow-lg">
                                      <Gift className="w-3 h-3 mr-1" />
                                      Custom Hamper
                                    </Badge>
                                  )}
                                </div>
                                <div className="flex items-center gap-2 text-sm text-[#7A54A2]">
                                  <Clock className="w-4 h-4" />
                                  <span>{formatDate(order.createdAt)}</span>
                                  <span>•</span>
                                  <span>{formatTime(order.createdAt)}</span>
                                </div>
                              </div>
                            </div>
                            
                            <Badge 
                              variant={status.variant} 
                              className="text-sm px-4 py-1.5 font-semibold shadow-sm"
                            >
                              {status.label}
                            </Badge>
                          </div>
                        </CardHeader>

                        <CardContent className="px-6 pb-6 space-y-4">
                          {/* Order items preview */}
                          <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-[#FAF7FF] to-[#F5F0FA] rounded-2xl border border-[#E6E6FA]">
                            <Avatar className="w-16 h-16 rounded-xl border-2 border-white shadow-lg">
                              <AvatarImage 
                                src={order.itemThumb} 
                                className="object-cover"
                                onError={(e) => {
                                  const target = e.currentTarget as HTMLImageElement;
                                  target.src = PLACEHOLDER;
                                }}
                              />
                              <AvatarFallback className="rounded-xl bg-gradient-to-br from-[#E6E6FA] to-[#D8BFD8]">
                                <Package className="w-6 h-6 text-[#6B4B8A]" />
                              </AvatarFallback>
                            </Avatar>
                            
                            <div className="flex-1">
                              <p className="font-semibold text-[#2D1B47] text-base">
                                {order.itemCount} item{order.itemCount > 1 ? "s" : ""}
                              </p>
                              <div className="text-sm text-[#7A54A2]">
                                Items: ₹{order.itemsTotal.toLocaleString()} • Delivery: ₹{order.deliveryCharge.toLocaleString()}
                              </div>
                            </div>
                            
                            <div className="text-right">
                              <p className="font-bold text-xl bg-gradient-to-r from-[#9370DB] to-[#8A2BE2] bg-clip-text text-transparent">
                                ₹{order.totalAmount.toLocaleString()}
                              </p>
                              <p className="text-xs text-[#7A54A2]">Total Amount</p>
                            </div>
                          </div>

                          <Separator className="bg-[#E6E6FA]" />

                          {/* Progress bar for active orders */}
                          {order.orderStatus !== "cancelled" && order.orderStatus !== "failed" && (
                            <div className="space-y-3">
                              <div className="flex justify-between text-sm text-[#6B4B8A] font-medium">
                                <span>Order Progress</span>
                                <span>{status.progress}% Complete</span>
                              </div>
                              <Progress 
                                value={status.progress} 
                                className="h-2.5 bg-[#E6E6FA] rounded-full"
                              />
                              <div className="flex justify-between text-xs text-[#7A54A2]">
                                <span>Placed</span>
                                <span>Processing</span>
                                <span>Shipped</span>
                                <span>Delivered</span>
                              </div>
                            </div>
                          )}

                          {/* Payment and tracking info */}
                          <div className="grid md:grid-cols-2 gap-4">
                            <div className="flex items-center justify-between p-3 bg-[#FAF7FF] rounded-xl border border-[#E6E6FA]">
                              <div className="flex items-center gap-2">
                                <CreditCard className="w-4 h-4 text-[#9370DB]" />
                                <span className="text-sm font-medium text-[#6B4B8A]">
                                  {order.paymentMethod}
                                </span>
                              </div>
                              
                              <Badge 
                                variant={payment.variant} 
                                className="text-xs px-3 py-1 font-semibold"
                              >
                                {payment.label}
                              </Badge>
                            </div>

                            {order.trackingNumber && (
                              <div className="flex items-center justify-between p-3 bg-[#FAF7FF] rounded-xl border border-[#E6E6FA]">
                                <div className="flex items-center gap-2">
                                  <Truck className="w-4 h-4 text-[#9370DB]" />
                                  <span className="text-sm font-medium text-[#6B4B8A]">Tracking</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <code className="text-xs font-mono text-[#7A54A2] bg-white px-2 py-1 rounded border">
                                    {order.trackingNumber}
                                  </code>
                                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                    <Eye className="w-3 h-3" />
                                  </Button>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Action buttons */}
                          <div className="flex gap-3 pt-2">
                            <Button
                              variant="outline"
                              className="flex-1 border-[#E6E6FA] text-[#6B4B8A] hover:bg-[#F9F6FF] hover:border-[#9370DB] rounded-xl transition-all duration-300"
                            >
                              View Details
                            </Button>
                            {(order.orderStatus === "shipped" || order.orderStatus === "delivered") && (
                              <Button
                                variant="outline"
                                className="flex-1 border-[#E6E6FA] text-[#6B4B8A] hover:bg-[#F9F6FF] hover:border-[#9370DB] rounded-xl transition-all duration-300"
                              >
                                Track Order
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Orders;