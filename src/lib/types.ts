export type Role = "user" | "seller" | "admin";
export type SellerStatus = "pending" | "approved" | "rejected";
export type Condition = "new" | "like-new" | "used" | "refurbished";
export type ListingStatus = "pending" | "approved" | "rejected" | "sold" | "active";
export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded";
export type OrderPaymentStatus = "unpaid" | "paid" | "failed" | "refunded";

export type SessionUser = {
  id: string; name: string; email: string; image: string; role: Role; sellerStatus: SellerStatus | null; isBanned: boolean;
};

export type Profile = {
  _id: string; name: string; email: string; profileImage: string; phone: string; address: string; role: Role;
  sellerStatus: SellerStatus | null; businessName: string; businessDescription: string; wishlist: string[]; createdAt: string;
};

export type Meta = { page: number; limit: number; total: number; totalPages: number };

export type Category = {
  _id: string; name: string; description: string; image: string; isActive: boolean; listingCount: number;
};

export type PublicSeller = {
  _id: string; name: string; profileImage?: string; businessName?: string; businessDescription?: string; createdAt?: string;
};

export type Listing = {
  _id: string; title: string; description: string; images: string[]; price: number; condition: Condition; location: string;
  status: ListingStatus; isFeatured: boolean; views: number; createdAt: string; isAvailable: boolean;
  categoryId: { _id: string; name: string } | null;
  sellerId: PublicSeller | null;
};
export type ListingDetail = Listing & { sellerRating: { average: number; count: number } };
export type SellerListing = Listing & { sales: { revenue: number; orders: number } };

export type Order = {
  _id: string; amount: number; currency: string; status: OrderStatus; paymentStatus: OrderPaymentStatus; createdAt: string;
  listingId: string;
  listingSnapshot: { title: string; image: string; condition: Condition; location: string };
  buyerId: { _id: string; name: string; email: string; phone?: string } | null;
  sellerId: PublicSeller | null;
  shippingAddress: { fullName: string; phone: string; address: string; city: string; note?: string };
  timeline: { status: OrderStatus; note?: string; at: string }[];
  refundRequest?: { status: "requested" | "approved" | "declined"; reason?: string; requestedAt?: string };
  isReviewed?: boolean;
};
export type OrderDetail = Order & {
  payment: { transactionId?: string; method: string; status: string; paidAt?: string } | null;
  review: Review | null;
};

export type Review = {
  _id: string; orderId: string; rating: number; comment: string; createdAt: string;
  reviewerId: { _id: string; name: string; profileImage?: string } | null;
  sellerId: { _id: string; name: string; businessName?: string } | null;
  listingId: { _id: string; title: string; images?: string[] } | null;
};

export type SellerApplication = {
  _id: string; businessName: string; businessDescription: string; status: SellerStatus; createdAt: string; reviewedAt?: string;
  nidOrDocument?: { filename?: string; contentType?: string };
  userId: { _id: string; name: string; email: string; phone?: string; role: Role; sellerStatus: SellerStatus | null } | null;
};

export type PaymentStatus = {
  orderId: string; listingId: string; title: string; amount: number; orderStatus: OrderStatus;
  paymentStatus: OrderPaymentStatus; transactionId: string | null; isFinal: boolean; canRetry: boolean;
};

export type AppNotification = {
  _id: string; type: string; title: string; message: string; link: string; isRead: boolean; createdAt: string;
};
