# ShopMind — Architecture Document

> MVP architecture reference. Approved before any code is written.
> Last updated: 2026-04-29

---

## 1. Project Overview

### What ShopMind Is

ShopMind is an AI-powered storefront co-pilot for independent ecommerce sellers operating on platforms like Shopify, Etsy, Amazon, and TikTok Shop. It replaces the fragmented stack of 6+ SaaS tools a solo seller currently needs by unifying content creation, customer service automation, product intelligence, marketing, pricing, and operations into a single conversational interface. The core interaction model is natural language — a seller types what they need done, ShopMind does it — rather than navigating dashboards and settings panels.

### MVP Scope

**In scope:**
- Conversational chat interface (the primary interaction layer across all modules)
- **Content Engine** — bulk product description generation, social media captions, and ad copy, with brand-voice awareness and trend signal injection
- **AI Customer Service** — confidence-gated inbox: auto-reply (high confidence), one-click approve draft (medium), flagged for review (low)
- Mock Shopify product catalog (20 products, pre-seeded) to simulate a real store connection
- Mock customer message inbox (15 messages across confidence tiers)
- Mobile-responsive UI

**Explicitly out of scope for MVP:**
- Real OAuth integrations (Shopify, Etsy, Amazon, TikTok Shop)
- Pricing Intelligence module
- Product Intelligence / trend scraping
- Marketing Autopilot (scheduling, paid ad management)
- Operations Dashboard / Store Health Score
- AI image editing / background removal
- Email campaign generation
- Real competitor pricing data
- User authentication / multi-tenant accounts

---

## 2. Tech Stack Decisions

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 15 (App Router)** | Built-in API routes eliminate a separate backend; App Router enables streaming responses natively; RSC reduces client bundle for data-heavy views |
| Language | **TypeScript** | Catches prompt/response shape mismatches at compile time — critical when Claude output gets parsed into structured types |
| AI | **Anthropic SDK + Claude Sonnet 4.6** | Best latency/quality balance for conversational use; streaming support via `stream()` method; Sonnet handles long product catalog context well |
| Styling | **Tailwind CSS** | Utility-first keeps component files self-contained; no context-switching to stylesheet files during fast iteration |
| Components | **shadcn/ui** | Unstyled primitives that own no opinions — easy to restyle for brand; ships as source files (not a dependency), so no upgrade lock-in |
| Global State | **Zustand** | Lightweight; no boilerplate; the store is small (selected product, inbox state, chat history) — Redux would be overkill |
| Mock Data | **Static TypeScript modules** (`lib/mock/`) | Typed at the source, no network calls, zero config — swappable with real API calls by changing a single import in each route handler |
| Package Manager | **pnpm** | Faster installs, strict dependency resolution, disk-efficient in monorepo-adjacent setups |

---

## 3. File & Folder Structure

```
shopmind/
│
├── app/                                   # Next.js App Router root
│   ├── layout.tsx                         # Root layout: fonts, global providers, sidebar shell
│   ├── page.tsx                           # Home: redirects to /chat on load
│   │
│   ├── chat/
│   │   └── page.tsx                       # Main conversational interface page
│   │
│   ├── content/
│   │   └── page.tsx                       # Content Engine standalone view
│   │
│   ├── customer-service/
│   │   └── page.tsx                       # Customer Service inbox view
│   │
│   └── api/
│       ├── chat/
│       │   └── route.ts                   # POST — main conversational AI endpoint (streaming)
│       ├── content/
│       │   ├── generate/
│       │   │   └── route.ts               # POST — bulk product listing generation
│       │   └── social/
│       │       └── route.ts               # POST — social caption + ad copy generation
│       └── customer-service/
│           ├── analyze/
│           │   └── route.ts               # POST — classify message confidence tier
│           └── reply/
│               └── route.ts               # POST — generate reply draft for a message
│
├── components/
│   ├── chat/
│   │   ├── ChatInterface.tsx              # Full chat panel: message list + input bar
│   │   ├── MessageBubble.tsx              # Single message: user or AI, with action buttons
│   │   ├── TypingIndicator.tsx            # Animated dots shown while Claude streams
│   │   └── SuggestionChips.tsx           # Quick-action buttons below the input bar
│   │
│   ├── content/
│   │   ├── BulkGenerateForm.tsx           # Product selector + platform checkboxes
│   │   ├── ProductListingCard.tsx         # Generated listing display with copy/edit actions
│   │   └── TrendBadge.tsx                # Inline badge: "Matches trending: Y2K aesthetic"
│   │
│   ├── customer-service/
│   │   ├── InboxView.tsx                  # Sortable list of customer messages by tier
│   │   ├── ConfidenceGate.tsx            # Color-coded tier display with reasoning
│   │   └── ReplyComposer.tsx             # Editable reply area with approve/discard actions
│   │
│   ├── layout/
│   │   ├── Sidebar.tsx                    # Left nav: module links + store name/avatar
│   │   ├── Header.tsx                     # Top bar: breadcrumb, notifications, mobile menu toggle
│   │   └── MobileNav.tsx                  # Bottom tab bar for mobile viewports
│   │
│   └── ui/                                # shadcn/ui primitives (button, card, badge, etc.)
│       └── [generated by shadcn CLI]
│
├── lib/
│   ├── anthropic.ts                       # Singleton Anthropic client; exports `anthropic`
│   │
│   ├── prompts/
│   │   ├── chat.ts                        # System prompt for the main conversational agent
│   │   ├── content.ts                     # Prompt templates for listing + social generation
│   │   └── customer-service.ts           # Prompt templates for confidence analysis + reply drafts
│   │
│   ├── mock/
│   │   ├── products.ts                    # 20 mock products with full schema
│   │   ├── messages.ts                    # 15 mock customer messages across confidence tiers
│   │   └── store.ts                       # Mock store metadata (name, brand voice, platforms)
│   │
│   └── types/
│       ├── product.ts                     # Product, GeneratedListing types
│       ├── message.ts                     # CustomerMessage, ConfidenceTier, ReplyDraft types
│       ├── content.ts                     # ContentRequest, ContentResult types
│       └── chat.ts                        # ChatMessage, Role types
│
├── hooks/
│   ├── useChat.ts                         # Chat history state, send message, stream handler
│   ├── useContentGeneration.ts           # Generation state, results, loading, error
│   └── useCustomerService.ts             # Inbox state, approve/discard actions
│
├── store/
│   └── shopStore.ts                       # Zustand store: active module, selected products, inbox
│
├── public/
│   └── mock-products/                     # 20 placeholder product images (WebP)
│
├── ARCHITECTURE.md                        # This file
├── .env.local.example                     # Template: ANTHROPIC_API_KEY=
├── next.config.ts                         # Next.js config (no special flags needed for MVP)
├── tailwind.config.ts                     # Tailwind config: content paths, custom colors
├── tsconfig.json                          # TypeScript config: strict mode on
├── components.json                        # shadcn/ui config
└── package.json
```

---

## 4. Module Breakdown

### Module A: Content Engine

**What it does**
Takes one or more products from the mock catalog and generates platform-specific listings (Etsy, Shopify, TikTok) plus social captions and ad copy — with trend signals injected into titles and tags. Supports bulk generation (all 20 products at once) and single-product generation from chat.

**Input → Output**

```
Input:
  - Product(s): { name, category, baseDescription, tags, costPrice }
  - Platforms: ['etsy', 'shopify', 'tiktok']  (one or more)
  - Store brand voice: { tone, keywords, audience }  (from mock/store.ts)

Output (per product per platform):
  - title: string
  - description: string          (Etsy: 2000 chars max, Shopify: 500 chars, TikTok: 150 chars)
  - tags: string[]               (Etsy: up to 13)
  - socialCaption?: string
  - trendMatches: string[]       (e.g. ["Y2K aesthetic", "cottagecore"])
```

**Files involved**
- `app/api/content/generate/route.ts` — receives product array + platforms, calls Claude, returns array of `GeneratedListing`
- `app/api/content/social/route.ts` — separate endpoint for social-only generation
- `lib/prompts/content.ts` — prompt templates with platform-specific character limits and SEO instructions
- `lib/mock/products.ts` — source data
- `components/content/BulkGenerateForm.tsx` — user selects products and platforms
- `components/content/ProductListingCard.tsx` — displays result, allows copy/edit
- `components/content/TrendBadge.tsx` — highlights trend-matched content

**API calls made**

```
POST /api/content/generate
  → anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2048,
      system: CONTENT_SYSTEM_PROMPT,       // from lib/prompts/content.ts
      messages: [{
        role: "user",
        content: buildContentPrompt(products, platforms, brandVoice)
      }]
    })
  ← JSON: GeneratedListing[]
```

Mock trend signals are hardcoded in `lib/prompts/content.ts` for the demo (e.g. "Y2K aesthetic +34% this week on Etsy"). In production these would be fetched from a trends API.

---

### Module B: AI Customer Service

**What it does**
Analyzes each incoming customer message and assigns it to one of three confidence tiers:
- **High (≥85%)** — auto-reply sent immediately, no seller action needed
- **Medium (60–84%)** — reply draft shown, seller clicks Approve or edits
- **Low (<60%)** — message flagged with context and a suggested response for the seller to write manually

The tier logic is determined entirely by Claude's assessment of message ambiguity, order data availability, and policy clarity.

**Input → Output**

```
Input (analyze endpoint):
  - message: CustomerMessage { id, customerName, body, orderId?, timestamp }
  - orderContext?: Order { status, trackingNumber, deliveredDate, items }
  - storePolicy: StorePolicy { returnWindow, shippingEstimate, supportEmail }

Output:
  - confidence: 'high' | 'medium' | 'low'
  - confidenceScore: number          (0–100)
  - reasoning: string                (shown to seller in the UI)
  - suggestedReply: string
  - autoSend: boolean                (true only if confidence === 'high')
```

```
Input (reply endpoint):
  - messageId: string
  - draft?: string                   (seller's partial edit, if any)

Output:
  - refinedReply: string
```

**Files involved**
- `app/api/customer-service/analyze/route.ts` — main classification endpoint
- `app/api/customer-service/reply/route.ts` — reply generation/refinement
- `lib/prompts/customer-service.ts` — structured output prompt enforcing JSON schema response
- `lib/mock/messages.ts` — 15 pre-seeded messages (5 per tier)
- `components/customer-service/InboxView.tsx` — message list with tier color coding
- `components/customer-service/ConfidenceGate.tsx` — displays tier + reasoning
- `components/customer-service/ReplyComposer.tsx` — editable reply with approve/discard

**API calls made**

```
POST /api/customer-service/analyze
  → anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 512,
      system: CS_SYSTEM_PROMPT,
      messages: [{
        role: "user",
        content: buildAnalysisPrompt(message, orderContext, storePolicy)
      }]
    })
  ← JSON: ConfidenceAnalysis (Claude is instructed to respond ONLY in JSON)

POST /api/customer-service/reply
  → anthropic.messages.create({ ... })
  ← JSON: { refinedReply: string }
```

---

### Module C: Conversational Chat Interface

**What it does**
The primary interaction layer that routes natural language requests to the appropriate module. A seller can say "Write listings for all my nail wrap designs" and the chat agent detects intent, calls the content generation module, and returns results inline. Also handles freeform Q&A about the seller's store.

**Input → Output**

```
Input:
  - messages: ChatMessage[]        (full conversation history)
  - storeContext: StoreContext     (injected into system prompt on every turn)

Output:
  - Streamed text response
  - Optional: structured action (e.g. { action: "generate_listings", productIds: [...] })
```

**Files involved**
- `app/api/chat/route.ts` — streaming endpoint using `anthropic.messages.stream()`
- `lib/prompts/chat.ts` — system prompt that includes store context and module routing instructions
- `hooks/useChat.ts` — manages message history and stream handling on the client
- `components/chat/ChatInterface.tsx`, `MessageBubble.tsx`, `TypingIndicator.tsx`, `SuggestionChips.tsx`

**API calls made**

```
POST /api/chat
  → anthropic.messages.stream({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system: buildChatSystemPrompt(storeContext),
      messages: conversationHistory
    })
  ← Server-Sent Events stream → rendered token by token in UI
```

---

## 5. Data Flow Diagram

### Conversational Chat Flow

```
[Seller types message]
        │
        ▼
[ChatInterface.tsx]
  - Appends message to local history
  - Calls useChat.sendMessage()
        │
        ▼
POST /api/chat/route.ts
  - Loads storeContext from lib/mock/store.ts
  - Builds system prompt via lib/prompts/chat.ts
  - Calls anthropic.messages.stream()
        │
        ▼
[Anthropic API — Claude Sonnet 4.6]
  - Processes message with full store context
  - Detects intent (freeform reply vs. module action)
  - Streams response tokens
        │
        ▼
[route.ts streams back via ReadableStream]
        │
        ▼
[useChat.ts onStream handler]
  - Appends tokens to in-progress AI message
  - Triggers re-render on each chunk
        │
        ▼
[MessageBubble.tsx]
  - Renders streaming text in real time
  - On stream end: shows action buttons if applicable
```

### Content Generation Flow (from chat or direct UI)

```
[User: "Write listings for all 50 nail wraps"]
        │
        ▼
[Chat agent detects intent → action: generate_listings]
  OR
[User clicks "Generate All" in /content view]
        │
        ▼
POST /api/content/generate
  { productIds: [...], platforms: ['etsy','shopify','tiktok'] }
        │
        ▼
[route.ts]
  - Fetches products from lib/mock/products.ts
  - Builds prompt via lib/prompts/content.ts
  - Calls anthropic.messages.create() (non-streaming, awaits full JSON)
        │
        ▼
[Claude returns JSON array: GeneratedListing[]]
        │
        ▼
[route.ts validates + returns JSON response]
        │
        ▼
[useContentGeneration.ts stores results]
        │
        ▼
[ProductListingCard.tsx renders each listing]
  - Copy button per field
  - TrendBadge if trendMatches.length > 0
  - Edit inline before export
```

### Customer Service Confidence Gate Flow

```
[Mock inbox loads from lib/mock/messages.ts]
        │
        ▼
[InboxView.tsx renders 15 messages, tier unknown]
        │
        ▼
[useCustomerService.ts calls analyzeMessage() for each]
        │
        ▼
POST /api/customer-service/analyze
  { message, orderContext, storePolicy }
        │
        ▼
[Claude returns JSON: { confidence, score, reasoning, suggestedReply }]
        │
        ▼
[Messages sorted into tiers: HIGH / MEDIUM / LOW]
        │
        ▼
HIGH tier:
  → Auto-reply displayed as "Sent automatically"
  → Seller sees summary: "47 messages auto-handled"

MEDIUM tier:
  → ConfidenceGate shows reasoning + draft
  → ReplyComposer: [Approve] [Edit] [Discard]

LOW tier:
  → ConfidenceGate shows reasoning + context
  → ReplyComposer: blank, seller writes manually
```

---

## 6. Mock Data Schema

### `Product` (`lib/types/product.ts`)

```typescript
type Platform = 'shopify' | 'etsy' | 'amazon' | 'tiktok';

interface Product {
  id: string;                        // e.g. "prod_001"
  name: string;                      // e.g. "Y2K Butterfly Nail Wraps"
  category: string;                  // e.g. "nail-art"
  baseDescription: string;           // Raw seller notes, not polished
  costPrice: number;                 // In USD
  sellingPrice: number;
  stockCount: number;
  images: string[];                  // Paths under /public/mock-products/
  tags: string[];                    // Seller's existing tags
  platform: Platform[];             // Platforms this product is listed on
  createdAt: string;                 // ISO date string
}
```

20 products will be pre-seeded in `lib/mock/products.ts` across categories: nail art, candles, handmade jewelry, and digital downloads — chosen to represent the typical Etsy/Shopify seller.

### `CustomerMessage` (`lib/types/message.ts`)

```typescript
type ConfidenceTier = 'high' | 'medium' | 'low';

interface CustomerMessage {
  id: string;
  customerName: string;
  body: string;                      // The raw customer message
  orderId?: string;                  // Present for order-related inquiries
  timestamp: string;                 // ISO date string
  status: 'pending' | 'auto-replied' | 'needs-review' | 'flagged' | 'resolved';
  // Set after analysis:
  confidence?: ConfidenceTier;
  confidenceScore?: number;          // 0–100
  reasoning?: string;               // Claude's explanation
  suggestedReply?: string;
}

interface Order {
  id: string;
  status: 'processing' | 'shipped' | 'delivered' | 'cancelled';
  trackingNumber?: string;
  shippedAt?: string;
  deliveredAt?: string;
  items: { name: string; quantity: number; price: number }[];
}

interface StorePolicy {
  returnWindowDays: number;
  shippingEstimateDays: string;      // e.g. "3–5 business days"
  supportEmail: string;
  customPolicies: string[];          // Free-text policy notes
}
```

15 messages will be pre-seeded (5 per tier). Examples:
- **High**: "What's the tracking number for my order?" (order data available, standard response)
- **Medium**: "I received my order but one item looks different from the photo" (needs context, policy-dependent)
- **Low**: "I want to wholesale 500 units, what's your trade price?" (novel inquiry, no policy coverage)

### `StoreMetadata` (`lib/mock/store.ts`)

```typescript
interface StoreMetadata {
  name: string;                      // e.g. "Luna Nails Studio"
  ownerName: string;
  platforms: Platform[];
  brandVoice: {
    tone: string;                    // e.g. "playful, trendy, Gen Z"
    audience: string;                // e.g. "women 18–34, nail art enthusiasts"
    avoidWords: string[];            // e.g. ["luxury", "premium", "artisan"]
    signatureKeywords: string[];     // e.g. ["express yourself", "salon-quality"]
  };
  monthlyRevenue: number;
  topCategories: string[];
}
```

### `GeneratedListing` (`lib/types/product.ts`)

```typescript
interface GeneratedListing {
  productId: string;
  platform: Platform;
  title: string;
  description: string;
  tags: string[];
  socialCaption?: string;
  adHeadline?: string;
  trendMatches: string[];            // Trend signals injected into this listing
  generatedAt: string;
}
```

---

## 7. Future Integration Points

Each section below describes exactly where a real API would replace mock data, with no other structural changes needed.

### Shopify

| Mock today | Real integration |
|---|---|
| `lib/mock/products.ts` | Shopify Admin REST API `GET /admin/api/products.json` after OAuth |
| `lib/mock/store.ts` | Shopify `GET /admin/api/shop.json` + custom metafields |
| Static order data in messages | Shopify `GET /admin/api/orders/{id}.json` |

OAuth entry point: `app/api/auth/shopify/route.ts` (not built in MVP). Token stored in a DB (e.g. Supabase), retrieved per-request in route handlers.

### Etsy

| Mock today | Real integration |
|---|---|
| Platform type in `Product` | Etsy Open API v3 `GET /v3/application/listings` |
| Listing push (manual copy today) | `POST /v3/application/shops/{shopId}/listings` |

### Trend Signals

| Mock today | Real integration |
|---|---|
| Hardcoded strings in `lib/prompts/content.ts` | DataForSEO Keyword Trends API or Google Trends via `pytrends` / unofficial API wrapper |

Abstraction point: `lib/trends.ts` (not built in MVP) — exports `getTrendingKeywords(category: string): Promise<TrendSignal[]>`. The content route handler calls this; mock returns static data.

### Social Scheduling

| Mock today | Real integration |
|---|---|
| "Schedule TikTok" is chat response only | TikTok Content Posting API, Instagram Graph API, Buffer API |

Abstraction point: `lib/social.ts` — exports `schedulePost(platform, content, publishAt)`.

### Email / Klaviyo

| Mock today | Real integration |
|---|---|
| Not in MVP | Klaviyo REST API `POST /api/campaigns` |

### Pricing Intelligence

Not in MVP. Integration point: `app/api/pricing/route.ts`. Data sources: Keepa (Amazon), Etsy search scrape, or a third-party competitive intelligence API.

---

## 8. Key Decisions Log

### Decision 1: Single conversational interface as the primary entry point

**Choice**: All modules are accessible via natural language chat. Module-specific views (`/content`, `/customer-service`) exist as secondary surfaces for power users, but every action is also doable through `/chat`.

**Reasoning**: Per the research insight — "sellers want outcomes, not tools." Starting sellers at a chat prompt ("What do you need done?") matches their mental model better than presenting a dashboard of features they have to learn. The chat agent can also dynamically route across modules, which a siloed dashboard can't.

**Trade-off**: Harder to onboard users to advanced features they don't know to ask for. Mitigation: `SuggestionChips.tsx` surfaces proactive prompts based on store state.

---

### Decision 2: Mock data layer behind shared interfaces

**Choice**: Mock data lives in `lib/mock/` and is imported directly into route handlers. Real API calls will replace these imports behind the same TypeScript interfaces.

**Reasoning**: This means zero refactoring cost when real integrations are added. The route handlers and prompt templates don't change — only the data source changes. This is the single most important architectural decision for post-MVP velocity.

**Trade-off**: Requires discipline to keep mock schemas in sync with real API shapes. Mitigation: mock schemas are modeled on actual Shopify/Etsy API response shapes from day one.

---

### Decision 3: Claude responds in JSON for structured modules

**Choice**: For Customer Service (analyze) and Content Engine (generate), Claude is instructed to respond exclusively in valid JSON matching a defined schema. For chat, Claude responds in natural language with optional structured action blocks.

**Reasoning**: Structured modules need reliable machine-readable output. Natural language parsing for things like "confidence: 87%" is brittle. JSON responses are validated with Zod before returning to the client, and malformed responses trigger a retry.

**Trade-off**: JSON prompts are slightly more expensive (longer system prompts) and occasionally fail on complex inputs. Mitigation: `max_tokens` is sized conservatively, and a fallback error message is shown if parsing fails.

---

### Decision 4: Streaming for chat, non-streaming for generation

**Choice**: `/api/chat` uses `anthropic.messages.stream()` for real-time token rendering. `/api/content/generate` and `/api/customer-service/analyze` use `anthropic.messages.create()` (non-streaming).

**Reasoning**: Chat needs streaming for perceived responsiveness — a 3-second wait with no feedback feels broken. Content generation returns structured JSON that must be fully received and parsed before anything is rendered — partial JSON is useless.

---

### Decision 5: Confidence gating logic lives in Claude, not in code

**Choice**: The threshold for high/medium/low is not a hardcoded score cutoff in the route handler. Claude is prompted to reason about ambiguity and return a tier + score. The UI uses the tier label directly.

**Reasoning**: Hard thresholds (e.g. score ≥ 85 = high) are fragile — they don't account for message type, order context availability, or policy coverage. Claude's assessment of "how confident should I be in this reply" is more accurate than a numeric heuristic. The score is exposed to give sellers transparency, but the tier is the decision.

**Trade-off**: Less deterministic than a rule-based system — similar messages may occasionally be tiered differently. Acceptable for MVP; can be tuned with few-shot examples in the prompt later.

---

### Decision 6: No authentication in MVP

**Choice**: No login, no multi-tenant, no session management. The app boots into a single mock store.

**Reasoning**: Auth is plumbing that slows down product validation. The goal of the MVP is to prove the core AI interactions are valuable — a single hardcoded store is sufficient for that. Adding auth later (Clerk + Supabase) is a well-understood integration that won't require rearchitecting anything built in MVP.

**Trade-off**: Cannot be used by multiple real sellers simultaneously. Acceptable — MVP is for demo and user testing, not production traffic.

---

*End of ARCHITECTURE.md*
