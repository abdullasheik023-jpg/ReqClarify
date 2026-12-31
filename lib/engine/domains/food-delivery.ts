import type { DomainDefinition, DomainFeature } from "./types";

const features: DomainFeature[] = [
  {
    id: "menus",
    name: "Restaurant & menu browsing",
    patterns: [
      /\b(restaurant menus?|menus?|dishes|cuisines?|browse restaurants?|restaurants?|cafes?|kitchens?)\b/i,
    ],
    detail:
      "Shoppers browse partner restaurants and their menus, with dish descriptions, prices, and availability per restaurant.",
    need: "See what food is available nearby and what it costs",
    metric: { metric: "Menus viewed before ordering", detail: "Share of sessions that open a restaurant menu and place an order." },
  },
  {
    id: "ordering",
    name: "Cart & order placement",
    patterns: [/\b(cart|basket|place (?:an )?order|order food|food orders?|online orders?|checkout|order(?:s|ing)? online)\b/i],
    detail:
      "Customers build an order from one restaurant, review it, and confirm delivery address and time before placing it.",
    need: "Order food in a few taps without calling the restaurant",
    metric: { metric: "Orders placed per week", detail: "Number of completed food orders submitted each week." },
  },
  {
    id: "payments",
    name: "Online payments",
    patterns: [/\b(pay(?:ment|ments)?|pay by card|card payment|online pay|upi|wallet|stripe|razorpay|cash on delivery)\b/i],
    detail:
      "Customers pay by card or wallet through a payment provider, with cash on delivery available where required and a receipt shown immediately.",
    need: "Pay for the order without handling cash",
    metric: { metric: "Orders paid online", detail: "Share of orders paid online rather than on delivery." },
  },
  {
    id: "order-tracking",
    name: "Live order tracking",
    patterns: [/\b(track(?:ing)? (?:the |their |my )?(?:order|delivery|food)|live tracking|order status|order progress|real[- ]time tracking|\beta\b)\b/i],
    detail:
      "Customers follow each order through confirmed, preparing, on the way, and delivered, with an estimated arrival time.",
    need: "Know where the order is without calling the restaurant",
    metric: { metric: "Orders tracked to delivery", detail: "Share of orders where the customer opens tracking at least once." },
  },
  {
    id: "driver-dispatch",
    name: "Driver dispatch & delivery management",
    patterns: [/\b(drivers?|riders?|delivery partners?|delivery agents?|dispatch|delivery (?:agents?|staff|team|zone))\b/i],
    detail:
      "Orders are assigned to available drivers, who see their deliveries, update status, and record proof of delivery.",
    need: "Assign deliveries and see which orders are on the road",
    metric: { metric: "On-time deliveries", detail: "Share of orders delivered within the promised window." },
  },
  {
    id: "restaurant-dashboard",
    name: "Restaurant dashboard",
    patterns: [/\b(restaurant (dashboard|admin|portal|panel)|vendor (dashboard|portal)|kitchen (display|dashboard)|manage menus?|restaurant partners?)\b/i],
    detail:
      "Restaurants accept or reject incoming orders, mark items unavailable, and update menus from their own dashboard.",
    need: "Keep menus current and accept orders without phone calls",
    internal: true,
  },
  {
    id: "reviews",
    name: "Ratings & reviews",
    patterns: [/\b(reviews?|ratings?|feedback|stars)\b/i],
    detail: "Customers rate the food and delivery after an order, and restaurants can reply to reviews.",
    need: "See what other customers thought before ordering",
  },
  {
    id: "notifications",
    name: "Order notifications",
    patterns: [/\b(notif(?:y|ication|ications)|sms|push|alerts?|reminders?)\b/i],
    detail: "Customers and restaurants receive automatic updates when an order is confirmed, preparing, or arriving.",
    need: "Be told when the order status changes",
  },
];

export const foodDeliveryDomain: DomainDefinition = {
  id: "food-delivery",
  label: "Food delivery",
  summary: "Platforms that let customers order food from restaurants and have it delivered or collected.",
  signals: [
    { pattern: /\b(food delivery|food ordering|meal delivery|restaurant delivery|online food|food app|order food)\b/i, weight: 9, label: "food delivery" },
    { pattern: /\b(restaurants?|cafes?|dark kitchens?|kitchens?|dishes|cuisines?|menus?)\b/i, weight: 3.5, label: "restaurants and menus" },
    { pattern: /\b(delivery (?:app|driver|drivers|riders?|tracking|address|zone)|couriers?|riders?)\b/i, weight: 3, label: "delivery riders" },
    { pattern: /\b(takeaway|takeout|meals?|diners?|hungry)\b/i, weight: 2, label: "meals" },
  ],
  features,
  nfrs: [
    {
      id: "status-accuracy",
      title: "Accurate order status",
      detail:
        "Order status and estimated delivery time update as soon as the restaurant or driver changes them, and never show an earlier state after a later one.",
    },
    {
      id: "peak-load",
      title: "Handles meal-time peaks",
      detail:
        "Browsing, checkout, and tracking stay responsive during lunch and dinner peaks, with queueing for order writes rather than dropped requests.",
    },
    {
      id: "payment-security",
      title: "Safe payment handling",
      detail:
        "Card details are entered in the payment provider's hosted form, never stored on the platform, and every order total is recalculated on the server.",
    },
    {
      id: "location-privacy",
      title: "Protects customer addresses and location",
      detail:
        "Delivery addresses and driver location are visible only to the parties of an active order and are hidden once it is delivered.",
    },
  ],
  metrics: [
    { id: "on-time", metric: "On-time deliveries", detail: "Share of orders delivered within the promised window." },
    { id: "order-completion", metric: "Orders completed per week", detail: "Number of orders delivered or collected each week." },
    { id: "repeat-rate", metric: "Repeat order rate", detail: "Share of customers who order again within 30 days." },
    { id: "status-delay", metric: "Time to update order status", detail: "Average time between a status change and the customer seeing it." },
  ],
  constraints: [
    {
      label: "Delivery area",
      kind: "compliance",
      missing: "Not specified — confirm which areas or zones the first release serves and any food-safety or licensing rules.",
    },
    {
      label: "Timeline",
      kind: "timeline",
      missing: "Not specified — confirm the launch date and pilot restaurants.",
    },
    {
      label: "Budget",
      kind: "budget",
      missing: "Not specified — confirm the budget for development, hosting, and delivery commissions.",
    },
    {
      label: "Technology",
      kind: "tech",
      missing: "Not specified — confirm any existing POS, payment, or mapping provider that must be supported.",
    },
  ],
  defaultAudience: {
    name: "Customers and restaurant partners",
    description: "People ordering food and the restaurants and drivers fulfilling those orders.",
    needs: ["Order food without calling", "Know when the order will arrive", "Keep the menu and orders on time"],
  },
  audienceOptions: [
    { value: "customers", label: "Customers ordering food", hint: "Browse menus and place orders" },
    { value: "restaurants", label: "Restaurants and kitchen staff", hint: "Manage menus and accept orders" },
    { value: "drivers", label: "Delivery riders and drivers", hint: "Pick up orders and deliver them" },
    { value: "support", label: "Support and operations staff", hint: "Resolve order and delivery problems" },
    { value: "admins", label: "Platform administrators", hint: "Onboard restaurants and run the service" },
  ],
  audienceProfiles: {
    customers: {
      name: "Customers ordering food",
      description: "People browsing nearby restaurants and ordering meals for delivery or pickup.",
      needs: ["Find a restaurant and dish quickly", "Know when the order will arrive"],
    },
    restaurants: {
      name: "Restaurants and kitchen staff",
      description: "Kitchen teams who keep menus current and prepare incoming orders on time.",
      needs: ["Receive orders without phone calls", "Mark items and dishes unavailable"],
    },
    drivers: {
      name: "Delivery riders and drivers",
      description: "Riders who collect orders and deliver them within the promised time.",
      needs: ["See the next delivery and address", "Update status as they go"],
    },
    support: {
      name: "Support and operations staff",
      description: "People resolving late, missing, or refunded orders.",
      needs: ["See the full order timeline", "Issue refunds and contact drivers"],
    },
    admins: {
      name: "Platform administrators",
      description: "People onboarding restaurants, setting zones, and monitoring daily volume.",
      needs: ["Onboard restaurants and set delivery zones", "Monitor orders and cancellations"],
    },
  },
  answers: {
    features: {
      ordering: {
        "menu-browsing": {
          title: "Restaurant & menu browsing",
          detail: "Customers browse restaurants and their menus with dish descriptions, prices, and availability.",
          need: "See what food is available nearby",
          metric: { metric: "Menus viewed before ordering", detail: "Share of sessions that open a restaurant menu and place an order." },
        },
        "cart-checkout": {
          title: "Cart & checkout",
          detail: "Customers review their order, confirm the delivery address, and place it from one restaurant.",
          need: "Order food in a few taps",
          metric: { metric: "Orders placed per week", detail: "Number of completed food orders submitted each week." },
        },
        "scheduled-orders": {
          title: "Scheduled & pre-orders",
          detail: "Customers choose a later delivery or collection time when placing an order.",
          need: "Order ahead for a specific time",
        },
        "group-orders": {
          title: "Group orders",
          detail: "Several people add items to one shared order before it is sent to the restaurant.",
          need: "Order together with friends or colleagues",
        },
        "multi-restaurant": {
          title: "Multi-restaurant carts",
          detail: "Customers combine dishes from more than one restaurant in a single checkout.",
          need: "Order from more than one restaurant at once",
        },
      },
      payments: {
        card: {
          title: "Card payments online",
          detail: "Customers pay by credit or debit card in the payment provider's hosted form, with confirmation and receipt.",
          need: "Pay by card without cash",
          metric: { metric: "Orders paid online", detail: "Share of orders paid online rather than on delivery." },
        },
        "cash-on-delivery": {
          title: "Cash on delivery",
          detail: "Customers can pay the driver in cash, and drivers record collection against the order.",
          need: "Pay cash when the order arrives",
        },
        wallet: {
          title: "In-app wallet",
          detail: "Customers keep a stored balance and use it to pay for orders, with a visible transaction history.",
          need: "Pay from a stored balance",
        },
        upi: {
          title: "UPI or bank transfer",
          detail: "Customers pay through a UPI or instant bank transfer flow and the order is confirmed only after payment clears.",
          need: "Pay from a bank account or UPI app",
        },
      },
      delivery: {
        "own-riders": {
          title: "Own delivery fleet",
          detail: "The platform assigns its own riders to orders and tracks their progress until delivery.",
          need: "Control the whole delivery experience",
          metric: { metric: "On-time deliveries", detail: "Share of orders delivered within the promised window." },
        },
        "courier-partners": {
          title: "Third-party courier dispatch",
          detail: "Deliveries are handed to a courier partner through their API, with a tracking reference stored on the order.",
          need: "Deliver without running a own fleet",
        },
        pickup: {
          title: "Customer pickup",
          detail: "Customers choose collection and see the restaurant address and a pickup time window.",
          need: "Collect the order themselves",
        },
        "live-tracking": {
          title: "Live order tracking",
          detail: "Customers follow each order through confirmed, preparing, on the way, and delivered, with an estimated arrival time.",
          need: "Know where the order is",
          metric: { metric: "Orders tracked to delivery", detail: "Share of orders where the customer opens tracking at least once." },
        },
        "delivery-zones": {
          title: "Delivery zones & fees",
          detail: "Deliveries are limited to defined zones, with fees and minimum order values calculated per zone on the server.",
          need: "Only accept orders that can actually be delivered",
        },
      },
      tracking: {
        "live-map": {
          title: "Live rider map",
          detail: "The customer sees the rider's position on a map while the order is on the way.",
          need: "See where the rider is right now",
        },
        "status-steps": {
          title: "Status timeline",
          detail: "The order page shows each step — confirmed, preparing, on the way, delivered — with the time it happened.",
          need: "Know what stage the order is at",
        },
        eta: {
          title: "Estimated arrival time",
          detail: "An estimated arrival time is shown after the restaurant accepts and updates when the rider starts.",
          need: "Know when to expect the order",
        },
        "driver-contact": {
          title: "Contact the rider",
          detail: "The customer can call or message the rider about the delivery without seeing their personal number.",
          need: "Reach the rider about the delivery",
        },
      },
    },
    users: {
      users: {
        customers: {
          name: "Customers ordering food",
          description: "People browsing nearby restaurants and ordering meals for delivery or pickup.",
          needs: ["Find a restaurant and dish quickly", "Know when the order will arrive"],
        },
        restaurants: {
          name: "Restaurants and kitchen staff",
          description: "Kitchen teams who keep menus current and prepare incoming orders on time.",
          needs: ["Receive orders without phone calls", "Mark dishes unavailable"],
        },
        drivers: {
          name: "Delivery riders and drivers",
          description: "Riders who collect orders and deliver them within the promised time.",
          needs: ["See the next delivery", "Update status on the road"],
        },
        support: {
          name: "Support and operations staff",
          description: "People resolving late, missing, or refunded orders.",
          needs: ["See the full order timeline", "Issue refunds"],
        },
        admins: {
          name: "Platform administrators",
          description: "People onboarding restaurants, setting zones, and monitoring daily volume.",
          needs: ["Onboard restaurants", "Monitor volume and cancellations"],
        },
      },
    },
    integrations: {
      integrations: {
        "payment-gateway": {
          name: "Payment gateway",
          detail: "A hosted payment provider such as Stripe or Razorpay handles card and wallet payments and confirms status.",
        },
        maps: {
          name: "Maps & geocoding",
          detail: "Address lookup, delivery zones, and rider tracking through a mapping provider.",
        },
        "sms-email": {
          name: "SMS & email delivery",
          detail: "An SMS or email provider for order confirmations and delivery updates.",
        },
        pos: {
          name: "Restaurant POS",
          detail: "Orders pushed into the restaurant's existing point-of-sale system rather than a separate tablet.",
        },
      },
    },
    ignored: {
      integrations: ["none"],
      payments: ["not-decided"],
      delivery: ["not-decided"],
    },
  },
  problem: (ctx) =>
    `Ordering food today depends on phone calls to restaurants, and customers have no reliable way to see menus, track a delivery, or know when it will arrive${
      ctx.featureNames.length > 0 ? ` — the request asks for ${ctx.featureNames.slice(0, 3).map((name) => name.toLowerCase()).join(", ")}` : ""
    }.`,
  outcome: () =>
    "Customers order food in a few taps, see when it will arrive, and restaurants and drivers handle every order in one system.",
  title: ({ input }) => {
    if (/\b(restaurant app|restaurant ordering|table booking)\b/i.test(input)) return "Restaurant Ordering Platform";
    if (/\b(cloud kitchen|dark kitchen)\b/i.test(input)) return "Cloud Kitchen Ordering Platform";
    return "Food Delivery Platform";
  },
  technology: (ctx) => [
    {
      label: "Platform",
      value:
        ctx.platform.id !== "unknown"
          ? `${ctx.platform.label} for customers, plus a restaurant and driver view.`
          : "A customer mobile app or responsive web app, plus a restaurant dashboard and a driver view.",
      source: ctx.platform.id !== "unknown" ? "input" : "assumed",
    },
    {
      label: "Application stack",
      value: "A server-rendered web application or mobile client with a relational database and background jobs for order updates.",
      source: "assumed",
    },
    {
      label: "Payments",
      value: "A hosted payment provider for cards and wallets; order totals recalculated on the server before payment.",
      source: "assumed",
    },
    {
      label: "Maps & location",
      value: "A mapping provider for address lookup, delivery zones, and rider tracking.",
      source: "assumed",
    },
    {
      label: "Notifications",
      value: "Push notifications in the app with SMS or email fallback for order and delivery updates.",
      source: "assumed",
    },
  ],
  openQuestions: {
    constraints: ["Which delivery zones, opening hours, and food-safety or licensing rules apply to the first release?"],
    platform: ["Should customers order from a mobile app, a website, or both, and what do restaurants and drivers use?"],
    integrations: ["Which payment provider, mapping service, POS, or SMS gateway must the first release connect to?"],
    metrics: ["Which measures matter most — on-time deliveries, repeat orders, or average order value?"],
    nonFunctional: ["How many orders per day are expected at launch, and how fast must order and tracking updates appear?"],
    problem: ["What happens today when a customer tries to order — phone calls, missed orders, or no delivery visibility?"],
    users: ["Who uses the platform — customers, restaurants, drivers, or support staff — and what does each need?"],
  },
  questions: [
    {
      id: "q-fd-users",
      field: "users",
      dimension: "users",
      order: 20,
      priority: 96,
      kind: "multi",
      prompt: "Who will use the food delivery platform?",
      help: "Select every group that needs access. Each group gets a different view and permissions.",
      options: [
        { value: "customers", label: "Customers ordering food", hint: "Browse menus and place orders" },
        { value: "restaurants", label: "Restaurants and kitchen staff", hint: "Manage menus and accept orders" },
        { value: "drivers", label: "Delivery riders and drivers", hint: "Collect and deliver orders" },
        { value: "support", label: "Support and operations staff", hint: "Resolve order problems" },
        { value: "admins", label: "Platform administrators", hint: "Onboard restaurants and set zones" },
      ],
      allowOther: true,
      otherLabel: "Another group",
    },
    {
      id: "q-fd-ordering",
      field: "ordering",
      dimension: "functional",
      order: 30,
      priority: 94,
      kind: "multi",
      prompt: "What should customers be able to order?",
      help: "Select the ordering capabilities the first release needs. Only selected items become requirements.",
      options: [
        { value: "menu-browsing", label: "Browse restaurants and menus", hint: "Dishes, prices, and availability" },
        { value: "cart-checkout", label: "Cart and checkout", hint: "Review the order and confirm the address" },
        { value: "scheduled-orders", label: "Scheduled and pre-orders", hint: "Choose a later delivery time" },
        { value: "group-orders", label: "Group orders", hint: "Several people add to one order" },
        { value: "multi-restaurant", label: "Order from several restaurants", hint: "One checkout across restaurants" },
      ],
      allowOther: true,
      otherLabel: "Another ordering capability",
    },
    {
      id: "q-fd-delivery",
      field: "delivery",
      dimension: "functional",
      order: 40,
      priority: 92,
      kind: "multi",
      prompt: "How should food reach the customer?",
      help: "Select every delivery or collection option the first release needs.",
      options: [
        { value: "own-riders", label: "Own delivery riders", hint: "Platform staff deliver the orders" },
        { value: "courier-partners", label: "Third-party couriers", hint: "Hand deliveries to a courier service" },
        { value: "pickup", label: "Customer pickup", hint: "Customers collect from the restaurant" },
        { value: "live-tracking", label: "Live order tracking", hint: "Customers follow the order to the door" },
        { value: "delivery-zones", label: "Delivery zones and fees", hint: "Only accept orders inside a zone" },
        { value: "not-decided", label: "Not decided yet", hint: "Leave delivery open for now" },
      ],
      allowOther: true,
      otherLabel: "Another delivery option",
    },
    {
      id: "q-fd-payments",
      field: "payments",
      dimension: "functional",
      order: 45,
      priority: 88,
      kind: "multi",
      prompt: "Which payment methods should customers be able to use?",
      help: "Select every payment method the first release must accept.",
      options: [
        { value: "card", label: "Card payment online", hint: "Credit or debit card through a provider" },
        { value: "cash-on-delivery", label: "Cash on delivery", hint: "Paid to the rider on arrival" },
        { value: "wallet", label: "In-app wallet", hint: "Stored balance used for orders" },
        { value: "upi", label: "UPI or bank transfer", hint: "Instant transfer from a bank account" },
        { value: "not-decided", label: "Not decided yet", hint: "Confirm before checkout is built" },
      ],
      allowOther: true,
      otherLabel: "Another payment method",
      when: (ctx) => ctx.featureIds.has("ordering") || ctx.featureIds.has("payments") || ctx.analysis.features.length < 2,
    },
    {
      id: "q-fd-tracking",
      field: "tracking",
      dimension: "functional",
      order: 75,
      priority: 98,
      kind: "multi",
      prompt: "What should customers see while the order is on the way?",
      help: "This follow-up appears because tracking or delivery management is part of your request.",
      options: [
        { value: "live-map", label: "Live rider map", hint: "Rider position shown on a map" },
        { value: "status-steps", label: "Status timeline", hint: "Confirmed, preparing, on the way, delivered" },
        { value: "eta", label: "Estimated arrival time", hint: "Shown and updated as the order progresses" },
        { value: "driver-contact", label: "Contact the rider", hint: "Call or message without a personal number" },
      ],
      allowOther: true,
      otherLabel: "Something else",
      followUp: true,
      when: (ctx) =>
        ctx.picked("delivery", "live-tracking", "own-riders") || ctx.featureIds.has("order-tracking"),
    },
    {
      id: "q-fd-integrations",
      field: "integrations",
      dimension: "integrations",
      order: 60,
      priority: 86,
      kind: "multi",
      prompt: "Does the platform need to connect to existing services?",
      help: "Select all that apply, or choose 'None — standalone'.",
      options: [
        { value: "payment-gateway", label: "Payment gateway", hint: "Stripe, Razorpay, or similar" },
        { value: "maps", label: "Maps and geocoding", hint: "Addresses, zones, and rider tracking" },
        { value: "sms-email", label: "SMS and email delivery", hint: "Order confirmations and updates" },
        { value: "pos", label: "Restaurant POS", hint: "Push orders into the till system" },
        { value: "none", label: "None — standalone", hint: "No external connections in the first release" },
      ],
      allowOther: true,
      otherLabel: "Another service",
    },
    {
      id: "q-fd-constraints",
      field: "constraints",
      dimension: "constraints",
      order: 80,
      priority: 74,
      kind: "text",
      prompt: "What constraints should the brief respect?",
      help: "Delivery areas, launch date, budget, licensing rules, or existing tools. One line is enough.",
      placeholder: "e.g. Start with 20 restaurants in one city, launch in 3 months, budget around $30k",
      maxLength: 600,
    },
    {
      id: "q-fd-problem",
      field: "problem",
      dimension: "problem",
      order: 10,
      priority: 68,
      kind: "text",
      prompt: "What problem should the food delivery platform solve?",
      help: "One or two sentences about how orders are taken today and where it breaks down.",
      placeholder: "e.g. Orders come in by phone, they are written on paper, and customers keep calling to ask where their food is.",
      maxLength: 600,
      when: (ctx) => ctx.finding("problem").status !== "found",
    },
  ],
};
