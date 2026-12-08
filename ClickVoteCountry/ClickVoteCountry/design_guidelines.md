# ClickVote Country - Design Guidelines

## Design Approach
**Gaming Dashboard Style** - Inspired by competitive gaming platforms like Discord, Steam leaderboards, and incremental games. Focus on clear data visualization, satisfying click interactions, and competitive elements. Use card-based layouts for stats and leaderboards with gaming-inspired aesthetics.

## Core Design Principles
1. **Instant Gratification**: Every click must feel rewarding with visual feedback
2. **Clear Progression**: XP bars, level indicators, and stats must be immediately visible
3. **Competitive Energy**: Leaderboards and rankings should be prominent and exciting
4. **Data Clarity**: 250+ countries and multiple stat views require excellent information hierarchy

---

## Typography System

**Primary Font**: Inter or Rubik (Google Fonts) - modern, gaming-friendly
**Accent Font**: Space Grotesk for numbers/stats - gives competitive edge

**Hierarchy**:
- H1: text-4xl md:text-5xl font-bold (main game title, country names)
- H2: text-2xl md:text-3xl font-semibold (section headers, player names)
- H3: text-xl font-semibold (card titles, stat labels)
- Body: text-base (descriptions, secondary info)
- Stats/Numbers: text-lg md:text-2xl font-bold tracking-tight (XP, points, levels)
- Small: text-sm (metadata, timestamps)

---

## Layout System

**Spacing Units**: Use Tailwind units of 2, 4, 6, and 8 for consistency
- Card padding: p-6
- Section spacing: space-y-6 or gap-6
- Container margins: mx-4 md:mx-8
- Component gaps: gap-4

**Grid System**:
- Main game interface: Single-column focus on mobile, 2-column split on desktop (game area + stats sidebar)
- Leaderboards: Single column lists with responsive card layouts
- Country grid: grid-cols-2 md:grid-cols-3 lg:grid-cols-4 for country selection

**Max Widths**:
- Game container: max-w-7xl
- Content sections: max-w-6xl
- Text content: max-w-4xl

---

## Component Library

### Navigation Bar
- Sticky top navigation with game logo/title left-aligned
- User profile (username, level badge) right-aligned
- Session timer indicator (countdown showing time until re-login required)
- Quick links: Dashboard | Leaderboards | Profile

### Main Game Interface (Dashboard)
**Left Panel (Game Area - Primary Focus)**:
- Large country selector with search/filter bar
- Selected country display card with current total points
- Prominent "VOTE" button (large, centered, satisfying click state)
- Live click counter showing points added this session

**Right Sidebar (Stats Panel)**:
- Player XP progress bar with current/next level
- Level badge with current level number
- Points per click multiplier indicator
- Total clicks counter
- Rebirth status/availability indicator

### Country Selection Modal/Grid
- Grid layout with country flags (emoji or small icons)
- Country name + current total points
- Search bar at top with instant filtering
- Alphabetical sorting or points-based sorting toggle

### Leaderboard Components
**Country Leaderboard**:
- Ranked list cards with position number, flag, country name, total points
- Top 3 highlighted with special styling (gold/silver/bronze treatment)
- Tabs for: All Time | Daily | Weekly | Monthly gains
- Search bar to jump to specific countries

**Player Leaderboard**:
- Ranked list with position, username, level, total contributions
- Highlight current user's position
- Search functionality to find specific players
- Show level badges next to usernames

### Stats Dashboard Cards
- Individual stat cards in grid layout
- Each card shows: Stat label, large number display, trend indicator
- Cards for: Total Points Contributed, Current Level, Total Clicks, Rebirth Count, XP to Next Level
- Time-filtered views: Toggle between daily/weekly/monthly stats

### Rebirth System Interface
- Unlock indicator when level threshold reached
- Modal/card explaining rebirth benefits
- Shows current XP multiplier vs. post-rebirth multiplier
- Confirmation flow with clear "Reset Level" and "Gain Bonus" messaging
- Visual celebration on rebirth completion

### Progress Indicators
- XP progress bar: Gradient fill with percentage indicator
- Level-up animations: Subtle glow/scale effect
- Click feedback: Ripple effect on vote button, number counter incrementing

### Authentication
- Login page: Centered card with Replit Auth integration
- Username/avatar display in navigation
- Session timeout warning modal (appears 5 minutes before 30-min mark)
- Terms acceptance checkbox on registration with clear security warning

---

## Interaction Patterns

### Click/Vote Mechanics
- Single large vote button on dashboard
- Click animations: Scale transform (scale-95 active state)
- Point counter increments with smooth number transitions
- Haptic-style visual pulse on each click

### Navigation Flow
- Dashboard (default landing after login) → Leaderboards → Profile
- Quick country switching without leaving main game view
- Modal overlays for: Country selection, Rebirth confirmation, Session warnings

### Responsive Behavior
- Mobile: Stacked single column, collapsible stats panel
- Tablet: 2-column layout with sidebar
- Desktop: Full 2-column dashboard with expanded country grid

---

## Images

**No large hero image** - This is a game interface focused on functionality.

**Small Graphics/Icons**:
- Country flags: Use emoji flags or small flag icons (16x16 to 24x24)
- Level badges: Simple geometric badges/shields with level number
- Achievement icons: If rebirth milestones are visualized
- Empty states: Simple illustrations for "No data yet" states in leaderboards

---

## Special Considerations

**Anti-Bot Measures Visual Feedback**:
- Cooldown timer visible on vote button if rate-limited
- Session timer always visible in navigation
- Warning states for suspicious activity

**Gamification Elements**:
- Level badges with distinct styling per tier (1-10, 11-25, 26-50, etc.)
- Progress bars with gradient fills
- Subtle animations on level-up (confetti particle effect)
- Rebirth indicator glow effect when available

**Accessibility**:
- High contrast ratios for all text
- Keyboard navigation for country selection and voting
- Screen reader labels for all interactive elements
- Focus states clearly visible