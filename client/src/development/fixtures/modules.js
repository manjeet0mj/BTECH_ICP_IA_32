export const developmentModules = [
  { id: "authentication", name: "Authentication", description: "Account access and user identity.", icon: "ShieldCheck", options: ["jwt", "roles"] },
  { id: "products", name: "Products", description: "Manage and display the product catalogue.", icon: "Package", options: ["categories", "variants", "stock"] },
  { id: "cart", name: "Shopping Cart", description: "Collect products before checkout.", icon: "ShoppingCart", options: ["guestCart", "persistentCart"] },
  { id: "orders", name: "Orders", description: "Order status and purchase history.", icon: "ClipboardList", options: ["tracking", "statuses"] },
  { id: "payments", name: "Payments", description: "Payment provider configuration.", icon: "CreditCard", options: [
    { id: "provider", label: "Payment provider", type: "select", choices: ["Razorpay", "Stripe", "Test mode"] },
    { id: "testMode", label: "Use test mode", type: "checkbox" },
  ] },
  { id: "admin-dashboard", name: "Admin Dashboard", description: "Administrative views for store management.", icon: "PanelsTopLeft", options: [] },
  { id: "reviews", name: "Reviews", description: "Customer ratings and review moderation.", icon: "Star", options: ["ratings", "moderation"] },
  { id: "coupons", name: "Coupons", description: "Discount and coupon configuration.", icon: "TicketPercent", options: [] },
  { id: "wishlist", name: "Wishlist", description: "Let shoppers save products for later.", icon: "Heart", options: [] },
  { id: "search", name: "Search", description: "Search and filter the product catalogue.", icon: "Search", options: [] },
];
