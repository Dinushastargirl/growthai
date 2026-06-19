import type { BusinessSize, Industry } from "@/types/analysis";

export const INDUSTRIES: Industry[] = [
  "Retail",
  "Restaurant",
  "Salon",
  "Tuition",
  "E-commerce",
  "Manufacturing",
  "Other",
];

export const BUSINESS_SIZES: { value: BusinessSize; label: string }[] = [
  { value: "1-5", label: "1–5 employees" },
  { value: "5-20", label: "5–20 employees" },
  { value: "20-50", label: "20–50 employees" },
  { value: "50+", label: "50+ employees" },
];

export const DEFAULT_FORM = {
  businessName: "",
  industry: "Retail" as Industry,
  businessSize: "1-5" as BusinessSize,
};

export type CategoryKey =
  | "Business Identity"
  | "Revenue Reality"
  | "Customer Behavior"
  | "Marketing Reality"
  | "Business Bottlenecks"
  | "Growth Perception"
  | "Industry Focus";

export interface CategoryStyle {
  label: string;
  icon: string; // Emoji or SVG path identifier
  colorClass: string; // Tailwind text color
  bgClass: string; // Tailwind background color
  borderClass: string; // Tailwind border color
  gradientClass: string; // Tailwind gradient
}

export const CATEGORY_STYLES: Record<CategoryKey, CategoryStyle> = {
  "Business Identity": {
    label: "Business Identity",
    icon: "🟦",
    colorClass: "text-blue-600",
    bgClass: "bg-blue-50",
    borderClass: "border-blue-100",
    gradientClass: "from-blue-500 to-indigo-600",
  },
  "Revenue Reality": {
    label: "Revenue Reality",
    icon: "🟨",
    colorClass: "text-amber-600",
    bgClass: "bg-amber-50",
    borderClass: "border-amber-100",
    gradientClass: "from-amber-400 to-orange-500",
  },
  "Customer Behavior": {
    label: "Customer Behavior",
    icon: "🟧",
    colorClass: "text-orange-600",
    bgClass: "bg-orange-50",
    borderClass: "border-orange-100",
    gradientClass: "from-orange-500 to-rose-600",
  },
  "Marketing Reality": {
    label: "Marketing Reality",
    icon: "🟥",
    colorClass: "text-red-600",
    bgClass: "bg-red-50",
    borderClass: "border-red-100",
    gradientClass: "from-rose-500 to-red-600",
  },
  "Business Bottlenecks": {
    label: "Business Bottlenecks",
    icon: "🟪",
    colorClass: "text-violet-600",
    bgClass: "bg-violet-50",
    borderClass: "border-violet-100",
    gradientClass: "from-violet-500 to-purple-600",
  },
  "Growth Perception": {
    label: "Growth Perception",
    icon: "⚫",
    colorClass: "text-slate-700",
    bgClass: "bg-slate-100",
    borderClass: "border-slate-200",
    gradientClass: "from-slate-700 to-slate-900",
  },
  "Industry Focus": {
    label: "Industry Focus",
    icon: "🟢",
    colorClass: "text-emerald-600",
    bgClass: "bg-emerald-50",
    borderClass: "border-emerald-100",
    gradientClass: "from-emerald-500 to-teal-600",
  },
};

export interface QuestionDefinition {
  id: string;
  category: CategoryKey;
  question: string;
  placeholder: string;
  suggestions: string[];
  industries?: Industry[]; // If undefined, applies to all
}

export const INTERVIEW_QUESTIONS: QuestionDefinition[] = [
  // 1. Business Identity
  {
    id: "identity_do",
    category: "Business Identity",
    question: "What does your business do?",
    placeholder: "Describe your core product, service, and who you sell to...",
    suggestions: [
      "We run a neighborhood Italian dining spot serving handmade pasta.",
      "A boutique hair salon focusing on coloring and premium care.",
      "An online Shopify store retailing eco-friendly kitchenware.",
      "An after-school tuition center offering science tuition for high-schoolers.",
      "A local contract manufacturer producing custom metal enclosures.",
    ],
  },
  {
    id: "identity_time",
    category: "Business Identity",
    question: "How long have you been operating?",
    placeholder: "e.g., 2 years, 6 months...",
    suggestions: ["Less than 1 year", "1–3 years", "3–5 years", "5+ years"],
  },
  {
    id: "identity_why",
    category: "Business Identity",
    question: "Why did you start this business?",
    placeholder: "What was your personal drive, passion, or market opportunity?",
    suggestions: [
      "Obsessed with the craft and wanted complete creative freedom.",
      "Noticed a severe lack of high-quality options in my local area.",
      "Took over a multi-generational family operation.",
      "Wanted to build financial independence and scale an enterprise.",
    ],
  },

  // 2. Revenue Reality
  {
    id: "revenue_source",
    category: "Revenue Reality",
    question: "Where does most of your income come from?",
    placeholder: "Which product line, client tier, or sales channel generates the bulk of revenue?",
    suggestions: [
      "Our dine-in restaurant traffic and food orders.",
      "A premium subscription tier/monthly service packages.",
      "Walk-in foot traffic purchasing our high-margin retail items.",
      "A small handful of large wholesale B2B contracts.",
    ],
  },
  {
    id: "revenue_trend",
    category: "Revenue Reality",
    question: "Is your revenue increasing, stable, or declining?",
    placeholder: "Explain the trend over the last 6–12 months...",
    suggestions: [
      "Increasing steadily month-over-month (growing pains) 📈",
      "Stable but stagnant, flatlining for several quarters ➡️",
      "Declining steadily due to falling foot traffic/customer losses 📉",
    ],
  },
  {
    id: "revenue_strength",
    category: "Revenue Reality",
    question: "What do you think is your strongest product/service?",
    placeholder: "Which offering has the highest customer satisfaction or margin?",
    suggestions: [
      "Our signature chef's tasting menu.",
      "Custom individual consultations / personal styling.",
      "Our core grade-10 mathematics curriculum package.",
      "Our premium organic cotton bedding sets.",
    ],
  },

  // 3. Customer Behavior
  {
    id: "customer_why",
    category: "Customer Behavior",
    question: "Why do customers choose you over competitors?",
    placeholder: "What is your unique advantage in their eyes?",
    suggestions: [
      "Unmatched personal customer service and attention to detail.",
      "We offer the lowest prices in the local district.",
      "Superb quality materials and durable product build.",
      "Extremely convenient location with ample parking space.",
    ],
  },
  {
    id: "customer_noreturn",
    category: "Customer Behavior",
    question: "Why do customers NOT return?",
    placeholder: "What friction point causes them to buy only once?",
    suggestions: [
      "Fierce competitor discounting and aggressive proximity advertising.",
      "Lack of post-purchase follow-up or any customer loyalty scheme.",
      "High prices compared to newer discount competitors.",
      "Friction in bookings, long delivery times, or wait lists.",
    ],
  },
  {
    id: "customer_complaint",
    category: "Customer Behavior",
    question: "What is the most common customer complaint?",
    placeholder: "What issue keeps coming up in reviews or talks?",
    suggestions: [
      "Wait times are too long during peak operational hours.",
      "Difficulty booking slots or contacting customer service.",
      "Prices are too high for the perceived size/portion.",
      "Certain popular items are frequently out of stock.",
    ],
  },

  // 4. Marketing Reality
  {
    id: "marketing_source",
    category: "Marketing Reality",
    question: "Where do your customers come from?",
    placeholder: "How do people find out you exist?",
    suggestions: [
      "Almost entirely physical foot traffic and neighborhood walk-ins.",
      "Word of mouth recommendations and parent/friend referrals.",
      "Google Search, local SEO, and online map reviews.",
      "Paid social media advertisements on Instagram, Facebook, and TikTok.",
    ],
  },
  {
    id: "marketing_active",
    category: "Marketing Reality",
    question: "What marketing do you currently do?",
    placeholder: "List your active channels (socials, ads, emails, offline)...",
    suggestions: [
      "We do zero active marketing, strictly rely on word of mouth.",
      "Post organically on Instagram/Facebook once or twice a week.",
      "Run small-budget localized Facebook/Instagram advertising campaigns.",
      "Send out occasional email newsletters and hand out local flyers.",
    ],
  },
  {
    id: "marketing_stop",
    category: "Marketing Reality",
    question: "What happens if you stop marketing for a week?",
    placeholder: "Does your pipeline dry up instantly, or is there zero change?",
    suggestions: [
      "Immediate, visible drop in website traffic and inbound leads.",
      "No impact whatsoever, as we don't do any active marketing anyway.",
      "Minimal short-term effect, but long-term brand presence slowly fades.",
      "Nothing, our consistent referral loop keeps us booked out.",
    ],
  },

  // 5. Business Bottlenecks
  {
    id: "bottleneck_hardest",
    category: "Business Bottlenecks",
    question: "What part of your business is hardest to manage?",
    placeholder: "Staff, finances, inventory, customer support...",
    suggestions: [
      "Hiring, training, and retaining reliable front-line staff.",
      "Managing stock inventory levels and raw material logistics.",
      "Keeping track of cash flow, invoices, and accounting tasks.",
      "Maintaining a consistent lead pipeline and managing marketing campaigns.",
    ],
  },
  {
    id: "bottleneck_delay",
    category: "Business Bottlenecks",
    question: "What task do you delay the most?",
    placeholder: "Administrative duties, bookkeeping, sales calls, marketing...",
    suggestions: [
      "Monthly bookkeeping, tax compliance, and financial tracking.",
      "Direct sales outreach, follow-ups, and customer feedback surveys.",
      "Creating social media content and updating the marketing calendar.",
      "Conducting employee performance reviews and process documentation.",
    ],
  },

  // 6. Growth Perception
  {
    id: "growth_stopping",
    category: "Growth Perception",
    question: "What do you think is stopping your growth?",
    placeholder: "Is it market conditions, lack of time, poor positioning...",
    suggestions: [
      "Lack of working capital to invest in marketing or inventory.",
      "Intense local competition undercutting our pricing models.",
      "The business owner is fully stuck doing daily operations, leaving no time.",
      "Very low search visibility and poor digital brand awareness.",
    ],
  },
  {
    id: "growth_one_fix",
    category: "Growth Perception",
    question: "If you could fix ONE thing, what would it be?",
    placeholder: "What single fix would solve 80% of your problems?",
    suggestions: [
      "Double our customer acquisition and foot traffic numbers.",
      "Systematize/automate day-to-day operations so I can step away.",
      "Hire a trustworthy general manager to lead the floor staff.",
      "Substantially increase average order values and profit margins.",
    ],
  },

  // 7. Industry Specific (Restaurant)
  {
    id: "ind_restaurant_peak",
    category: "Industry Focus",
    question: "What are your peak hours/days, and how do you handle off-peak hours?",
    placeholder: "Explain how you manage staffing and tables during slow periods...",
    suggestions: [
      "Weekend dinner rushes are packed, but weekdays are completely dead.",
      "Intense lunch rush 12-2 PM daily, with long customer wait times.",
      "Offer happy hours and off-peak promotions to attract remote workers.",
    ],
    industries: ["Restaurant"],
  },
  {
    id: "ind_restaurant_repeat",
    category: "Industry Focus",
    question: "What is your repeat customer rate and average order value?",
    placeholder: "Do you have loyal regulars, and how much do they spend per visit?",
    suggestions: [
      "Highly loyal regulars make up 60%+ of sales, average bill is $25.",
      "Rely mostly on one-time tourist foot traffic, average bill is $50.",
      "Unsure of exact numbers, but repeat rate is lower than we'd like.",
    ],
    industries: ["Restaurant"],
  },

  // 7. Industry Specific (Salon)
  {
    id: "ind_salon_booking",
    category: "Industry Focus",
    question: "What booking system do you use, and how do clients schedule appointments?",
    placeholder: "Is booking fully automated, or do you handle it via phone/WhatsApp?",
    suggestions: [
      "Accept bookings manually via Instagram DM, phone calls, and WhatsApp.",
      "We use a digital scheduling portal (Fresha, Vagaro, Mindbody).",
      "Entirely walk-in based; we don't have a structured booking system.",
    ],
    industries: ["Salon"],
  },
  {
    id: "ind_salon_ratio",
    category: "Industry Focus",
    question: "What is your walk-in vs. appointment ratio?",
    placeholder: "Do clients book in advance, or do they drop in randomly?",
    suggestions: [
      "90% of clients book weeks in advance; walk-ins are rare.",
      "Split 50/50; we get significant foot traffic but need bookings to fill gaps.",
      "Almost entirely walk-in based, resulting in idle staff during slow times.",
    ],
    industries: ["Salon"],
  },

  // 7. Industry Specific (Retail)
  {
    id: "ind_retail_fast_slow",
    category: "Industry Focus",
    question: "What are your fast vs. slow-moving products?",
    placeholder: "Which items fly off shelves, and which gather dust?",
    suggestions: [
      "Basic items sell out instantly, while premium accessories sit for months.",
      "Products are highly seasonal; winter stock remains unsold in summer.",
      "Struggling to track because we don't review POS reports regularly.",
    ],
    industries: ["Retail"],
  },
  {
    id: "ind_retail_stock_issues",
    category: "Industry Focus",
    question: "How often do you face stockouts or excess inventory?",
    placeholder: "Does cash flow get tied up in inventory that won't sell?",
    suggestions: [
      "Constantly running out of popular items, losing immediate sales.",
      "A lot of cash is tied up in dead stock, forcing constant discounts.",
      "Decent supply chain, but lead times are slow for restocking.",
    ],
    industries: ["Retail"],
  },

  // 7. Industry Specific (Tuition)
  {
    id: "ind_tuition_retention",
    category: "Industry Focus",
    question: "What is your typical student retention rate or duration?",
    placeholder: "How long do students stay enrolled, and when do they drop off?",
    suggestions: [
      "Students typically stay for 1+ years until they complete school exams.",
      "High dropout rates at the end of semesters or over summer break.",
      "Retention is strong, but finding new students to fill slots is hard.",
    ],
    industries: ["Tuition"],
  },
  {
    id: "ind_tuition_referrals",
    category: "Industry Focus",
    question: "What is your primary student referral source?",
    placeholder: "Do you rely on word of mouth or online listings?",
    suggestions: [
      "Highly dependent on parent word-of-mouth recommendations.",
      "Acquire students through localized physical flyers and school banners.",
      "Find clients through Google Maps optimization and parenting forums.",
    ],
    industries: ["Tuition"],
  },

  // 7. Industry Specific (E-commerce)
  {
    id: "ind_ecommerce_abandonment",
    category: "Industry Focus",
    question: "What is your website's cart abandonment rate?",
    placeholder: "Are people adding items to their cart but not checking out?",
    suggestions: [
      "Extremely high (over 75%), people drop off at shipping costs.",
      "Average (55%–65%), but we have no abandoned cart email flows.",
      "We do not track cart abandonment metrics at all.",
    ],
    industries: ["E-commerce"],
  },
  {
    id: "ind_ecommerce_traffic",
    category: "Industry Focus",
    question: "What is your primary source of website traffic?",
    placeholder: "Meta Ads, organic search, influencers, repeat buyers...",
    suggestions: [
      "90% of traffic comes from paid Meta (Instagram/Facebook) ads.",
      "Mainly organic search engine rankings (SEO) and blog posts.",
      "Direct visits from our email list and social media page link-in-bio.",
    ],
    industries: ["E-commerce"],
  },

  // 7. Industry Specific (Manufacturing)
  {
    id: "ind_manufacturing_delays",
    category: "Industry Focus",
    question: "What is your biggest supply chain or raw material delay?",
    placeholder: "Are material delays stopping you from fulfilling client orders?",
    suggestions: [
      "Importing components takes 8–12 weeks, delaying production cycles.",
      "Local raw material costs fluctuate wildly, harming our quote margins.",
      "Suppliers are reliable, but shipping costs have risen by 30% recently.",
    ],
    industries: ["Manufacturing"],
  },
  {
    id: "ind_manufacturing_capacity",
    category: "Industry Focus",
    question: "What is your current production capacity utilization rate?",
    placeholder: "Are machines sitting idle, or are you fully booked?",
    suggestions: [
      "Running at 95%+ capacity; we must decline contracts due to no space.",
      "Operating at only 50% capacity; we need more orders to cover overhead.",
      "Fluctuates wildly depending on client purchase order seasons.",
    ],
    industries: ["Manufacturing"],
  },

  // 7. Industry Specific (Other)
  {
    id: "ind_other_bottleneck",
    category: "Industry Focus",
    question: "What is your primary operational bottleneck?",
    placeholder: "What manual work slows down service/product delivery?",
    suggestions: [
      "Manual invoice generation, billing follow-ups, and paper receipts.",
      "Slow customer support response times across email and phone.",
      "Delivery of the custom work itself requires too much specialized labor.",
    ],
    industries: ["Other"],
  },
  {
    id: "ind_other_acquisition",
    category: "Industry Focus",
    question: "What is your primary client acquisition channel?",
    placeholder: "How do you find new customers or B2B contracts?",
    suggestions: [
      "Direct outbound sales, cold calling, and email outreach.",
      "Attending local business chambers and industry networking events.",
      "Local classified ads, directory listings, or physical signs.",
    ],
    industries: ["Other"],
  },
];
