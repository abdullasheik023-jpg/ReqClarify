import type { DomainDefinition, DomainFeature } from "./types";

const features: DomainFeature[] = [
  {
    id: "catalog",
    name: "Product catalog",
    patterns: [
      /\b(catalog(?:ue)?|product (?:listings?|pages?|catalog)|browse products?|list(?:ing)? products?|collections?|categories|products?|items? for sale|range of (?:products|goods))\b/i,
    ],
    detail:
      "Products are organised into categories with photos, descriptions, prices, variants, and stock status, and can be kept up to date by store staff.",
    need: "Browse the full range with clear prices and availability",
    metric: {
      metric: "Catalog coverage",
      detail: "Share of sellable products listed with a photo, price, description, and stock status.",
    },
  },
  {
    id: "search",
    name: "Search & filtering",
    patterns: [/\b(search(?:ing)?|filter(?:ing|s)?|sort by|browse by|look ?up)\b/i],
    detail:
      "Shoppers can search and filter the catalog by category, price, and attributes, with results updating as they type.",
    need: "Find the right product without scrolling through everything",
    metric: {
      metric: "Search success rate",
      detail: "Share of searches that lead to a product view or an order.",
    },
  },
  {
    id: "cart-checkout",
    name: "Cart & checkout",
    patterns: [
      /\b(shopping cart|\bcart\b|\bbasket\b|checkout|add to cart|buy now|place (?:an )?order|order online)\b/i,
    ],
    detail:
      "Shoppers can add products to a cart, review quantities and totals, and complete checkout with validated contact and delivery details.",
    need: "Order in a few taps without back-and-forth messages",
    metric: {
      metric: "Cart-to-order conversion",
      detail: "Share of started checkouts that become completed orders.",
    },
  },
  {
    id: "payments",
    name: "Online payments",
    patterns: [
      /\b(pay(?:ment|ments)?|pay online|stripe|paypal|credit card|debit card|\bupi\b|mobile money|cash on delivery|bank transfer)\b/i,
    ],
    detail:
      "Shoppers pay online through a payment provider, with immediate confirmation and a receipt; card details never touch the store's servers.",
    need: "Pay securely without sharing card details by message",
    metric: {
      metric: "Online payment success rate",
      detail: "Share of payment attempts that complete on the first try.",
    },
  },
  {
    id: "order-management",
    name: "Order management & fulfilment",
    patterns: [
      /\b(order (?:management|tracking|history|status)|manage orders|track orders|fulfil(?:l)?ment|shipping|deliver(?:y|ies)?|pickup|pick-up|returns?|refunds?)\b/i,
    ],
    detail:
      "Staff see every order in one queue, update its status from received to delivered or collected, and shoppers can follow the order's progress.",
    need: "Know what has been ordered and where each order stands",
    metric: {
      metric: "Orders fulfilled on time",
      detail: "Share of orders delivered or ready for pickup within the promised window.",
    },
    internal: true,
  },
  {
    id: "inventory",
    name: "Inventory tracking",
    patterns: [
      /\b(inventory|stock levels?|stock management|stock control|warehouse|out of stock|restock|stock)\b/i,
    ],
    detail:
      "Stock levels update whenever an order is placed or an item is added, and low-stock products are flagged before they sell out.",
    need: "Know what is in stock without counting by hand",
    internal: true,
    metric: {
      metric: "Stock-outs avoided",
      detail: "Products that stay in stock because a low-stock flag was acted on in time.",
    },
  },
  {
    id: "accounts",
    name: "Customer accounts",
    patterns: [
      /\b(accounts?|sign ?in|sign ?up|log ?in|register|registration|profile|wishlist|saved (?:items|addresses))\b/i,
    ],
    detail:
      "Shoppers can create an account to save addresses, view order history, and reorder, and can check out as a guest where allowed.",
    need: "Save their details and see past orders",
    metric: {
      metric: "Repeat purchase rate",
      detail: "Share of customers who place more than one order.",
    },
  },
  {
    id: "reviews",
    name: "Reviews & ratings",
    patterns: [/\b(reviews?|ratings?|testimonials?|star ratings?)\b/i],
    detail:
      "Shoppers can leave a rating and review on products they bought, and staff can moderate responses.",
    need: "See what other shoppers thought before buying",
    metric: {
      metric: "Average product rating",
      detail: "Average rating and number of reviews per product over time.",
    },
  },
  {
    id: "admin",
    name: "Store administration",
    patterns: [
      /\b(admin(?:istration)?|back ?office|store dashboard|manage products|manage orders|manage staff|price list)\b/i,
    ],
    detail:
      "Store staff manage products, orders, and settings from a protected back office with a record of who changed what.",
    need: "Manage the store without asking a developer",
    internal: true,
  },
  {
    id: "discounts",
    name: "Discounts & promotions",
    patterns: [/\b(discounts?|promo ?codes?|coupons?|vouchers?|offers?|sales? campaigns?)\b/i],
    detail:
      "Staff can create percentage or fixed-amount discounts that apply at checkout with clear validity dates and usage limits.",
    need: "Run simple promotions without manual price edits",
    internal: true,
  },
  {
    id: "notifications",
    name: "Order notifications",
    patterns: [
      /\b(order confirmation|email confirmation|order updates?|notif(?:y|ication|ications)|sms|reminders?|shipping updates?)\b/i,
    ],
    detail:
      "Shoppers receive an order confirmation and status updates by email or SMS, and staff are alerted when an order needs attention.",
    need: "Know the order was received and when it will arrive",
  },
  {
    id: "analytics",
    name: "Sales reporting",
    patterns: [/\b(analytics|sales reports?|reports?|dashboards?|metrics|insights?)\b/i],
    detail:
      "A dashboard shows orders, revenue, and best-selling products by period, with filters and exportable reports.",
    need: "See what is selling and where orders stand",
    internal: true,
  },
];

export const ecommerceDomain: DomainDefinition = {
  id: "ecommerce",
  label: "E-commerce",
  summary: "Online stores and marketplaces that list products, take orders, and fulfil deliveries.",
  signals: [
    { pattern: /\b(online store|e-?commerce|storefront|shop online|sell (?:products?|items?|goods)|marketplace)\b/i, weight: 6, label: "online store" },
    { pattern: /\b(shopping cart|\bcart\b|checkout|add to cart|product page|product listing|catalog(?:ue)?)\b/i, weight: 3.5, label: "shopping cart" },
    { pattern: /\b(orders?|products?|shipping|delivery|inventory|stock)\b/i, weight: 1.5, label: "orders" },
    { pattern: /\b(customers?|buyers?|shoppers?)\b/i, weight: 1, label: "shoppers" },
    { pattern: /\b(retail(?:er|ers| store| shop)?|shop|store|point of sale|pos system)\b/i, weight: 1.5, label: "retail store" },
  ],
  features,
  nfrs: [
    {
      id: "secure-checkout",
      title: "Secure checkout",
      detail:
        "Checkout and account pages are served over HTTPS, prices and totals are recalculated on the server, and payment details are handled only by the payment provider.",
    },
    {
      id: "mobile-speed",
      title: "Fast on mobile networks",
      detail:
        "Product listing and product pages become usable within about 2.5 seconds on a mid-range phone over 4G, with images sized for mobile.",
    },
    {
      id: "inventory-accuracy",
      title: "Stock accuracy",
      detail:
        "Stock is reserved when an order is placed and released if payment fails, so two shoppers do not buy the same last item.",
    },
    {
      id: "order-visibility",
      title: "Order status visibility",
      detail:
        "Every order has a clear status that shoppers and staff can see, and status changes are recorded with a timestamp.",
    },
    {
      id: "accessible-shopping",
      title: "Accessible shopping",
      detail:
        "Product, cart, and checkout pages meet WCAG 2.1 AA: keyboard operable, labelled form fields, and sufficient colour contrast.",
    },
  ],
  metrics: [
    {
      id: "completed-orders",
      metric: "Completed orders per week",
      detail: "Number of paid or confirmed orders placed through the store each week.",
    },
    {
      id: "average-order-value",
      metric: "Average order value",
      detail: "Average value of a completed order, tracked over time and by product category.",
    },
    {
      id: "cart-abandonment",
      metric: "Cart abandonment rate",
      detail: "Share of carts that are started but never become orders.",
    },
    {
      id: "repeat-purchase",
      metric: "Repeat purchase rate",
      detail: "Share of customers who return and place a second order.",
    },
  ],
  constraints: [
    {
      label: "Payments & data security",
      kind: "compliance",
      missing:
        "Not specified — confirm payment provider requirements, card-data rules (for example PCI DSS), and the returns or tax obligations the store must meet.",
    },
    {
      label: "Catalog & content",
      kind: "tech",
      missing:
        "Not specified — confirm the number of products, product images, and whether an existing catalog can be imported.",
    },
    {
      label: "Budget",
      kind: "budget",
      missing: "Not specified — confirm the budget for development, hosting, and payment fees.",
    },
    {
      label: "Timeline",
      kind: "timeline",
      missing: "Not specified — confirm the target launch date and any seasonal deadline.",
    },
  ],
  defaultAudience: {
    name: "Online shoppers",
    description: "People browsing the store on phone or desktop who want to find products and place an order.",
    needs: [
      "Browse products with clear prices and availability",
      "Order and pay online in a few steps",
      "Track the status of an order",
    ],
  },
  audienceOptions: [
    { value: "shoppers", label: "Online shoppers", hint: "People buying from the store" },
    { value: "administrators", label: "Store administrators", hint: "People managing products and orders" },
    { value: "fulfilment", label: "Warehouse and fulfilment staff", hint: "People picking, packing, and shipping orders" },
    { value: "support", label: "Customer support team", hint: "People handling order questions and returns" },
    { value: "sellers", label: "Marketplace sellers", hint: "Third-party sellers listing their own products" },
  ],
  audienceProfiles: {
    shoppers: {
      name: "Online shoppers",
      description: "People browsing the store on phone or desktop who want to find products and place an order.",
    },
    administrators: {
      name: "Store administrators",
      description: "People who manage products, orders, discounts, and store settings.",
    },
    fulfilment: {
      name: "Warehouse and fulfilment staff",
      description: "People who pick, pack, and hand over orders for delivery or pickup.",
    },
    support: {
      name: "Customer support team",
      description: "People who answer order questions, process returns, and help shoppers.",
    },
    sellers: {
      name: "Marketplace sellers",
      description: "Third-party sellers who list and manage their own products and orders.",
    },
  },
  answers: {
    features: {
      products: {
        "physical-products": {
          title: "Physical product catalog",
          detail: "Physical products are listed with photos, prices, variants, weight or size options, and stock status.",
          need: "Browse physical products with accurate prices and stock",
        },
        "digital-products": {
          title: "Digital product catalog",
          detail: "Digital products are listed with a secure download or access link delivered after payment.",
          need: "Buy and receive digital products instantly",
        },
        services: {
          title: "Service listings",
          detail: "Services are listed with descriptions, durations, and prices, and can be requested or purchased online.",
          need: "See services and what they cost before ordering",
        },
        mixed: {
          title: "Mixed product catalog",
          detail: "Physical, digital, and service items are listed in one catalog with the fields that apply to each type.",
          need: "Browse everything the store offers in one place",
        },
      },
      payments: {
        card: {
          title: "Card payments online",
          detail: "Shoppers pay by debit or credit card through a payment provider, with confirmation shown immediately and a receipt emailed afterwards.",
          need: "Pay by card without sharing card details by message",
          metric: { metric: "Online payment success rate", detail: "Share of payment attempts that complete on the first try." },
        },
        upi: {
          title: "Mobile money & UPI payments",
          detail: "Shoppers can pay with UPI or a supported mobile wallet through the payment provider, with immediate confirmation.",
          need: "Pay with the method already on their phone",
        },
        "bank-transfer": {
          title: "Bank transfer payments",
          detail: "Shoppers can choose bank transfer and upload proof of payment, and staff mark the order as paid after checking it.",
          need: "Pay by bank transfer where cards are not used",
        },
        cod: {
          title: "Cash on delivery",
          detail: "Shoppers can choose cash on delivery where the delivery area supports it, and the order is marked paid when delivered.",
          need: "Pay when the order arrives",
        },
      },
      "payments-detail": {
        gateway: {
          title: "Hosted payment gateway",
          detail: "A hosted payment provider such as Stripe or PayPal collects card details, so sensitive data never touches the store's servers.",
          need: "Accept card payments safely",
        },
        confirmation: {
          title: "Immediate transaction confirmation",
          detail: "The customer sees a clear success or failure state as soon as payment completes, and the order is only placed after the provider confirms it.",
          need: "Know immediately whether payment worked",
        },
        receipts: {
          title: "Automatic receipts and invoices",
          detail: "A receipt with order and payment reference is emailed after each successful payment.",
          need: "Keep a record of what was paid",
        },
        refunds: {
          title: "Refund handling",
          detail: "Staff can refund an order from its record, the provider is called server-side, and the refund is logged against the order.",
          need: "Refund a customer without leaving the back office",
        },
        retry: {
          title: "Retry failed payments",
          detail: "If payment fails, the cart is kept and the customer can retry with the same or another method.",
          need: "Recover a failed payment without rebuilding the cart",
        },
      },
      delivery: {
        "home-delivery": {
          title: "Home delivery",
          detail: "Shoppers enter a delivery address at checkout, and staff see the address and delivery window on each order.",
          need: "Have an order delivered to their address",
          metric: { metric: "Orders fulfilled on time", detail: "Share of orders delivered within the promised window." },
        },
        "store-pickup": {
          title: "Store pickup",
          detail: "Shoppers choose a pickup location and time, and staff mark the order as ready for collection.",
          need: "Collect an order at a convenient time",
        },
        "courier-integration": {
          title: "Courier booking & tracking",
          detail: "Orders are handed to a courier with a tracking reference that shoppers can follow.",
          need: "Track the delivery after ordering",
        },
        "digital-delivery": {
          title: "Digital delivery",
          detail: "Digital orders are delivered automatically by email or account access after payment is confirmed.",
          need: "Receive digital purchases right away",
        },
      },
      admin: {
        "manage-products": {
          title: "Product management",
          detail: "Staff can add, edit, and archive products, including prices, photos, and categories, without code changes.",
          need: "Keep the catalog current without a developer",
        },
        "manage-orders": {
          title: "Order management",
          detail: "Staff see orders in a queue, update status, and add notes that the support team can see.",
          need: "Process orders from one queue",
        },
        "manage-stock": {
          title: "Stock management",
          detail: "Staff update stock levels and see low-stock alerts before products sell out.",
          need: "Know what is running low",
          metric: { metric: "Stock-outs avoided", detail: "Products that stay in stock because a low-stock flag was acted on in time." },
        },
        discounts: {
          title: "Discounts & promotions",
          detail: "Staff create time-limited promo codes that apply at checkout with clear rules and usage limits.",
          need: "Run promotions without editing prices by hand",
        },
        reports: {
          title: "Sales reporting",
          detail: "A dashboard shows orders, revenue, and best-selling products by period, with exportable reports.",
          need: "See what is selling and where orders stand",
        },
      },
    },
    users: {
      users: {
        shoppers: {
          name: "Online shoppers",
          description: "People browsing the store on phone or desktop who want to find products and place an order.",
          needs: ["Browse products with clear prices and availability", "Order and pay online in a few steps"],
        },
        administrators: {
          name: "Store administrators",
          description: "People who manage products, orders, discounts, and store settings.",
          needs: ["Manage products, orders, and stock", "See sales and order status at a glance"],
        },
        fulfilment: {
          name: "Warehouse and fulfilment staff",
          description: "People who pick, pack, and hand over orders for delivery or pickup.",
          needs: ["See each order's items and delivery details", "Update order status as work progresses"],
        },
        support: {
          name: "Customer support team",
          description: "People who answer order questions, process returns, and help shoppers.",
          needs: ["Look up an order and its history", "Update an order or start a return"],
        },
        sellers: {
          name: "Marketplace sellers",
          description: "Third-party sellers who list and manage their own products and orders.",
          needs: ["Manage their own products and stock", "See orders that belong to them"],
        },
      },
    },
    integrations: {
      integrations: {
        "inventory-erp": {
          name: "Inventory or ERP system",
          detail: "Stock and product data sync with the existing inventory or ERP system; confirm which direction and how often.",
        },
        "payment-provider": {
          name: "Payment provider",
          detail: "A hosted payment provider (for example Stripe or PayPal) handles card details and confirms payment status.",
        },
        "shipping-carrier": {
          name: "Shipping carrier",
          detail: "Courier booking and tracking references exchanged with the delivery provider.",
        },
        "email-sms": {
          name: "Email & SMS provider",
          detail: "Order confirmations and status updates sent by email and SMS.",
        },
        spreadsheets: {
          name: "Spreadsheet import/export",
          detail: "Products or orders imported from and exported to CSV or Google Sheets.",
        },
        marketplace: {
          name: "Marketplace channel",
          detail: "Products and orders synced with an external marketplace such as an online marketplace or social shop.",
        },
      },
    },
    ignored: {
      payments: ["no-online-payment"],
      delivery: ["not-decided"],
      admin: ["none"],
      integrations: ["none"],
    },
  },
  problem: () =>
    "Customers cannot browse the full range or order online today, so orders depend on messages or phone calls and the store has no single view of stock and orders.",
  outcome: () =>
    "Customers can browse, order, and pay online, and staff can manage products, orders, and stock from one place.",
  title: ({ aiPowered }) =>
    aiPowered ? "AI-Powered E-Commerce Platform" : "E-Commerce Store Platform",
  technology: (ctx) => [
    {
      label: "Platform",
      value:
        ctx.platform.id !== "unknown"
          ? `${ctx.platform.label} with a responsive storefront and a protected staff back office.`
          : "A responsive web storefront with a protected staff back office is proposed.",
      source: ctx.platform.id !== "unknown" ? "input" : "assumed",
    },
    {
      label: "Storefront",
      value: "A server-rendered storefront optimised for mobile networks, with product pages, cart, and checkout.",
      source: "assumed",
    },
    {
      label: "Payments",
      value: "A hosted payment provider such as Stripe or PayPal handles card details; confirm the provider before build.",
      source: "assumed",
    },
    {
      label: "Data storage",
      value: "A relational database for products, orders, customers, and stock, with backups enabled.",
      source: "assumed",
    },
    {
      label: "Fulfilment",
      value: "Order status tracking for delivery or pickup, with email or SMS updates to shoppers.",
      source: "assumed",
    },
  ],
  openQuestions: {
    constraints: [
      "Which payment methods and security requirements apply, and what is the target launch date?",
    ],
    platform: [
      "Does the store need a public website and a staff back office, or only one of the two?",
    ],
    integrations: [
      "Are there existing payment, shipping, inventory, or accounting tools the store must connect to?",
    ],
    metrics: [
      "Which measures matter most — completed orders, average order value, conversion, or repeat purchases?",
    ],
    nonFunctional: [
      "What level of traffic should the store handle at launch, and are there seasonal peaks to plan for?",
    ],
    problem: ["Does the inferred problem statement match what you want the online store to fix?"],
    users: ["Who needs access — shoppers only, or also staff managing products and orders?"],
  },
  questions: [
    {
      id: "q-ec-users",
      field: "users",
      dimension: "users",
      order: 20,
      priority: 94,
      kind: "multi",
      prompt: "Who will use the store platform?",
      help: "Select every group that needs access, or describe another group.",
      options: [
        { value: "shoppers", label: "Online shoppers", hint: "People buying from the store" },
        { value: "administrators", label: "Store administrators", hint: "People managing products and orders" },
        { value: "fulfilment", label: "Warehouse and fulfilment staff", hint: "People picking, packing, and shipping orders" },
        { value: "support", label: "Customer support team", hint: "People handling order questions and returns" },
        { value: "sellers", label: "Marketplace sellers", hint: "Third-party sellers listing their own products" },
      ],
      allowOther: true,
      otherLabel: "Another group",
    },
    {
      id: "q-ec-products",
      field: "products",
      dimension: "functional",
      order: 30,
      priority: 92,
      kind: "multi",
      prompt: "What will the store sell?",
      help: "This decides the product fields, delivery, and checkout steps that are needed.",
      options: [
        { value: "physical-products", label: "Physical products", hint: "Shipped or collected by the customer" },
        { value: "digital-products", label: "Digital products", hint: "Delivered online after payment" },
        { value: "services", label: "Services", hint: "Listed and requested or purchased online" },
        { value: "mixed", label: "A mix of these", hint: "Physical, digital, and service items together" },
      ],
      allowOther: true,
      otherLabel: "Something else",
      when: (ctx) => !ctx.featureIds.has("catalog"),
    },
    {
      id: "q-ec-payments",
      field: "payments",
      dimension: "functional",
      order: 32,
      priority: 90,
      kind: "multi",
      prompt: "How should customers pay?",
      help: "Select the payment methods needed at launch. Choose 'No online payment yet' to leave payments out of scope.",
      options: [
        { value: "card", label: "Debit or credit card", hint: "Through a hosted payment provider" },
        { value: "upi", label: "UPI or mobile money", hint: "Pay from a phone wallet" },
        { value: "bank-transfer", label: "Bank transfer", hint: "Customer uploads proof of payment" },
        { value: "cod", label: "Cash on delivery", hint: "Paid when the order arrives" },
        { value: "no-online-payment", label: "No online payment yet", hint: "Order first, arrange payment separately" },
      ],
      allowOther: true,
      otherLabel: "Another payment method",
    },
    {
      id: "q-ec-payments-detail",
      field: "payments-detail",
      dimension: "functional",
      order: 75,
      priority: 99,
      kind: "multi",
      prompt: "What should the payment flow include?",
      help: "This follow-up appears because online payment was selected.",
      options: [
        { value: "gateway", label: "Hosted payment gateway", hint: "Card details never touch your servers" },
        { value: "confirmation", label: "Transaction confirmation", hint: "Customer sees success or failure immediately" },
        { value: "receipts", label: "Automatic receipts or invoices", hint: "Emailed after each successful payment" },
        { value: "refunds", label: "Refund handling", hint: "Refund from the order record with an audit trail" },
        { value: "retry", label: "Retry failed payments", hint: "Customer can retry without losing the cart" },
      ],
      allowOther: true,
      otherLabel: "Something else",
      followUp: true,
      when: (ctx) => ctx.picked("payments", "card", "upi", "bank-transfer"),
    },
    {
      id: "q-ec-delivery",
      field: "delivery",
      dimension: "functional",
      order: 33,
      priority: 85,
      kind: "multi",
      prompt: "How should orders be delivered or collected?",
      help: "Select every option the first release needs.",
      options: [
        { value: "home-delivery", label: "Home delivery", hint: "Customer enters a delivery address" },
        { value: "store-pickup", label: "Store pickup", hint: "Customer collects at a chosen time" },
        { value: "courier-integration", label: "Courier booking and tracking", hint: "Tracking reference for the customer" },
        { value: "digital-delivery", label: "Digital delivery", hint: "Automatic delivery after payment" },
        { value: "not-decided", label: "Not decided yet", hint: "Keep fulfilment open for now" },
      ],
      allowOther: true,
      otherLabel: "Another option",
      when: (ctx) => !ctx.featureIds.has("order-management"),
    },
    {
      id: "q-ec-admin",
      field: "admin",
      dimension: "functional",
      order: 34,
      priority: 80,
      kind: "multi",
      prompt: "What should store staff be able to manage?",
      help: "Select what the back office needs in the first release, or choose 'Nothing yet'.",
      options: [
        { value: "manage-products", label: "Products and prices" },
        { value: "manage-orders", label: "Orders and status" },
        { value: "manage-stock", label: "Stock levels" },
        { value: "discounts", label: "Discounts and promo codes" },
        { value: "reports", label: "Sales reports" },
        { value: "none", label: "Nothing yet", hint: "Leave the back office out of the first release" },
      ],
      allowOther: true,
      otherLabel: "Another task",
      when: (ctx) => !ctx.featureIds.has("admin") && !ctx.featureIds.has("inventory"),
    },
    {
      id: "q-ec-integrations",
      field: "integrations",
      dimension: "integrations",
      order: 60,
      priority: 82,
      kind: "multi",
      prompt: "Does the store need to connect to existing tools?",
      help: "Select all that apply, or choose 'None — standalone'.",
      options: [
        { value: "inventory-erp", label: "Inventory or ERP system" },
        { value: "payment-provider", label: "Payment provider", hint: "Stripe, PayPal, or local provider" },
        { value: "shipping-carrier", label: "Shipping carrier" },
        { value: "email-sms", label: "Email and SMS delivery" },
        { value: "spreadsheets", label: "Spreadsheets or CSV files" },
        { value: "marketplace", label: "Marketplace channel" },
        { value: "none", label: "None — standalone" },
      ],
      allowOther: true,
      otherLabel: "Another system",
    },
    {
      id: "q-ec-constraints",
      field: "constraints",
      dimension: "constraints",
      order: 80,
      priority: 76,
      kind: "text",
      prompt: "What constraints should the brief respect?",
      help: "Budget, launch date, catalog size, existing tools, or security obligations. One line is enough.",
      placeholder: "e.g. Launch before the holiday season, around 300 products, budget $12k, must accept cards online",
      maxLength: 600,
    },
    {
      id: "q-ec-problem",
      field: "problem",
      dimension: "problem",
      order: 10,
      priority: 68,
      kind: "text",
      prompt: "What problem should the online store solve?",
      help: "One or two sentences about how orders are taken today and where it breaks down.",
      placeholder: "e.g. Customers message us on social media to order, we lose track of stock, and orders get missed.",
      maxLength: 600,
      when: (ctx) => ctx.finding("problem").status !== "found",
    },
  ],
  extractEntities: () => ({}),
};
