# Itus AI Design Guidelines

## Design Approach
**System**: Linear + shadcn/ui patterns  
**Rationale**: Utility-focused productivity platform requiring trust, clarity, and information hierarchy. Linear's calm precision combined with shadcn's accessible components creates the executive-grade polish this workplace tool demands.

## Typography
- **Primary**: Inter (Google Fonts)
- **Headings**: 600 weight, tight letter-spacing (-0.02em)
- **Body**: 400 weight, 15px base size for readability
- **Data/Metrics**: 500 weight, tabular numbers
- **Hierarchy**: H1 (36px), H2 (24px), H3 (18px), Body (15px), Small (13px)

## Layout System
**Spacing primitives**: Tailwind units of 2, 4, 6, 8, 12, 16, 24  
- Page padding: p-6 (mobile), p-8 (desktop)
- Section gaps: space-y-8 to space-y-12
- Card padding: p-6
- Component gaps: gap-4 for lists, gap-6 for sections

## Core Components

**Navigation**
- Employee: Simple top bar with Chat | Insights | Tasks
- Admin: Persistent sidebar (240px) with icons + labels, collapsible on mobile
- Privacy mode indicator: Prominent badge when active

**Chat Interface**
- Full-height layout with fixed input at bottom
- Message bubbles: max-w-2xl, rounded-2xl
- User messages: aligned right, smaller width (max-w-lg)
- Assistant: aligned left, fuller width
- Auto-extracted themes: Pill badges below assistant messages
- Action items: Checkbox cards inline after relevant messages

**Cards & Containers**
- Primary cards: rounded-xl, subtle border, p-6
- Stat cards: Grid layout (2-4 columns), larger numbers (text-3xl), labels below
- Insight cards: Left border accent (4px), structured content sections

**Data Visualization**
- Trend charts: Line graphs for metrics over time (use Chart.js)
- Progress bars: For goal tracking, show percentage and context
- Distribution: Simple bar charts for theme frequency
- Keep visualizations minimal - no chartjunk

**Forms & Inputs**
- Input height: h-10
- Border radius: rounded-lg
- Focus states: ring-2 with offset
- Role badges: Rounded pill style with icon prefix

**Privacy Indicators**
- Banner: Top of admin views when privacy mode ON
- Tooltip explanations on aggregated data
- "Viewing aggregated data" subtext on sensitive sections

**Tasks/Action Items**
- Checkbox + title + metadata layout
- Status badges: Open (gray), In Progress (blue), Done (green)
- Due dates: Small text with calendar icon
- Inline edit mode on click

## Page Structures

**Landing Page** (5 sections)
1. Hero: Bold headline + subheadline + CTA, split layout with product screenshot
2. Problem/Solution: 2-column feature grid
3. Trust Section: Privacy-first messaging with security icons
4. For Teams/Leaders: Separate benefit blocks
5. CTA + Footer: Simple email signup, navigation links

**Employee Dashboard**
- Single column, max-w-4xl centered
- Recent conversations preview (3-5 items)
- Weekly insights summary card
- Open tasks section (max 5 visible)

**Admin Dashboard**
- 2-column grid for stat cards (4-6 metrics)
- Goals section: Progress bars + status
- Recent activity feed (right sidebar or below)
- Top themes: Horizontal bar chart
- Privacy mode toggle: Prominent in header

**Chat View**
- Full-screen on mobile, max-w-5xl on desktop
- Conversation history: scrollable, newest at bottom
- Input: Fixed bottom, h-12, rounded-full
- Send icon: Inside input (right side)

**Insights Page**
- Weekly summary: Hero card with key stats
- Themes section: Tag cloud or list with counts
- Trend visualization: Week-over-week comparison
- Action items breakdown: By status

## Images
**Hero Section**: Screenshot of clean chat interface with sample workplace conversation (show assistant extracting action items). Position right side of split layout, subtle shadow, slight perspective tilt.

**Trust Section**: Abstract geometric shapes suggesting privacy/security (not stock photos). Use as decorative elements, not primary focus.

## Animations
**Minimal approach**:
- Message send: Gentle slide-up fade-in
- Task completion: Checkbox bounce
- NO scroll animations, NO page transitions

**Key Principle**: Information clarity over visual flair. Every element earns its space through utility and trust-building.