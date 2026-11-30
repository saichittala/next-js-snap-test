# Design System & Apple-Inspired UI Engineering Rules

> **Purpose:** Keep the product visually consistent, accessible,
> maintainable, and production-ready by using the established design
> system as the single source of truth. Use Apple-inspired layout
> principles across the product without copying Apple's proprietary
> interface or branding.

## 1. Non-negotiable rules

1.  **Use the existing design system only.** Before creating or changing
    UI, inspect the repository's tokens, theme, component library,
    typography, spacing, icons, and interaction patterns.
2.  **Do not introduce inline styling.** Never add `style={{...}}`, HTML
    `style` attributes, one-off style objects, or runtime-generated CSS
    for presentation.
3.  **Do not hardcode visual values.** Avoid raw colors, font sizes,
    font families, spacing, radii, shadows, borders, and z-index values
    in feature components. Use existing design tokens or approved
    semantic variants.
4.  **Reuse before creating.** Search for an existing shared component
    before building a new one. Extend the shared component or its
    variants when appropriate.
5.  **No parallel design systems.** Do not add a new styling library,
    token set, component primitive, or visual convention without
    explicit approval.
6.  **Preserve behavior.** A visual refactor must not break existing
    workflows, validation, keyboard behavior, responsive layouts,
    permissions, or data handling.
7.  **Prefer simple, clear interfaces.** Remove unnecessary decoration,
    duplicated controls, visual noise, and redundant information.

If a required token or component does not exist, do not silently invent
a value. Identify the gap and propose the smallest reusable addition to
the design system.

## 2. Styling implementation

### Prohibited

-   Inline styles in JSX/TSX or HTML.
-   Arbitrary utility values when an approved token or utility exists.
-   Hardcoded hex, RGB, HSL, OKLCH, or named colors in product
    components.
-   Hardcoded pixel/rem values for spacing, typography, dimensions,
    radii, or shadows.
-   Per-page CSS overrides that duplicate shared component styling.
-   `!important` as a shortcut for resolving style conflicts.
-   Dynamically injecting style tags or generating CSS strings at
    runtime.
-   Duplicating CSS declarations across components.
-   Using emoji as a substitute for product icons.

### Required

-   Use the project's existing styling approach and conventions.
-   Reference semantic design tokens for color, typography, spacing,
    borders, elevation, and motion.
-   Use shared layout primitives and component variants.
-   Keep styles in the approved shared stylesheet, CSS module, theme, or
    styling layer used by the repository.
-   Use semantic class names that describe purpose, not appearance.
-   Keep component styles scoped and avoid leaking styles into unrelated
    screens.
-   Use the existing icon library and approved icon sizing.

Example principle (adapt names to the repository's actual tokens):

``` tsx
// Avoid
<div style={{ color: "#222", padding: "16px", borderRadius: "12px" }} />

// Prefer
<div className="surface-card">
  ...
</div>
```

The `surface-card` class must resolve to existing design-system tokens.
Do not create it as a one-off if an equivalent shared component or class
already exists.

## 3. Design-system-first workflow

Before implementation:

1.  Inspect the project structure and identify the framework and styling
    architecture.
2.  Locate the source of truth for design tokens and themes.
3.  Inspect shared components, variants, layout primitives, and icon
    conventions.
4.  Review nearby screens to understand established patterns.
5.  Identify reusable components that already solve the requirement.
6.  Record any missing token or component as a design-system gap before
    implementation.

During implementation:

-   Compose screens from shared components.
-   Prefer semantic variants such as `primary`, `secondary`, `tertiary`,
    `danger`, `quiet`, `compact`, and `disabled` only where those
    variants already exist.
-   Keep component APIs consistent across the product.
-   Extract repeated patterns into shared components when reuse is real
    and meaningful.
-   Avoid over-abstraction: do not create a generic component for a
    one-off element without a clear reuse case.

After implementation:

-   Search the changed files for inline styles and hardcoded visual
    values.
-   Check that no duplicate components or competing patterns were
    introduced.
-   Verify all states, breakpoints, and interactions.
-   Run the repository's lint, type-check, test, and build commands when
    available.

## 4. Apple-inspired layout principles

Apply the following principles consistently across the product. These
are layout and usability principles, not instructions to imitate Apple's
exact UI.

### Clarity

-   Make the primary purpose of each screen immediately understandable.
-   Use concise labels and plain language.
-   Establish a clear hierarchy between page title, section title,
    supporting text, and actions.
-   Keep one obvious primary action per decision area.
-   Avoid unnecessary borders, cards, dividers, and decorative elements.

### Content first

-   Let the user's content and task drive the layout.
-   Avoid adding containers around every element.
-   Use whitespace and alignment to establish grouping.
-   Keep supporting information visually secondary.
-   Prefer meaningful section groupings over excessive nested cards.

### Calm visual hierarchy

-   Use the existing type scale and weights.
-   Keep typography restrained and consistent.
-   Use color to communicate meaning or state, not as decoration.
-   Use elevation sparingly and only where it clarifies hierarchy.
-   Maintain consistent alignment and predictable spacing.

### Focused navigation

-   Keep navigation labels short and recognizable.
-   Preserve a consistent navigation model across related screens.
-   Make the current location and available next steps clear.
-   Avoid duplicate navigation controls or competing action bars.

### Purposeful interaction

-   Make controls look and behave like their semantic purpose.
-   Provide clear hover, focus, pressed, selected, loading, disabled,
    success, and error states.
-   Use confirmation dialogs only for destructive or consequential
    actions.
-   Prefer inline feedback for routine outcomes.
-   Avoid surprising transitions or hidden functionality.

### Responsive composition

-   Design for the smallest supported viewport first, then enhance for
    larger screens.
-   Preserve readable content widths and comfortable touch targets.
-   Reflow layouts rather than shrinking desktop interfaces
    indiscriminately.
-   Keep important actions reachable and visible.
-   Respect device safe areas where applicable.

## 5. Layout patterns

Choose the simplest pattern that fits the task and existing product
conventions.

-   **Page header:** concise title, optional supporting description, and
    a clearly prioritized action area.
-   **Content sections:** meaningful headings, consistent spacing, and
    related content grouped together.
-   **Forms:** logical field order, clear labels, concise help text,
    visible validation, and grouped related fields.
-   **Tables and data views:** clear column hierarchy, readable density,
    aligned values, useful empty states, and predictable row actions.
-   **Dialogs and sheets:** focused task, concise title, clear
    consequence, and explicit actions.
-   **Settings:** grouped preferences with clear labels and immediate
    explanation of impact.
-   **Dashboards:** prioritize the decisions users need to make; avoid
    decorative KPI cards and redundant summaries.
-   **Empty states:** explain what is missing and provide one relevant
    next action.
-   **Loading states:** use the existing skeleton or progress
    components; avoid layout shifts.
-   **Error states:** explain what happened in plain language and
    provide a useful recovery path.

Do not force every screen into cards, sidebars, sheets, or a specific
Apple product layout. Choose based on the task, information
architecture, platform, and established product patterns.

## 6. Typography, color, and spacing

-   Use only the approved font families and typography tokens.
-   Follow the existing type scale; do not create arbitrary sizes.
-   Use semantic color tokens for text, surfaces, borders, actions, and
    statuses.
-   Ensure semantic status colors remain consistent across light and
    dark themes.
-   Use the existing spacing scale and layout primitives.
-   Use approved radius, border, and elevation tokens.
-   Maintain sufficient contrast and do not rely on color alone to
    communicate status.
-   Do not introduce letter spacing, all-caps labels, gradients, or
    shadows as decoration unless the design system explicitly supports
    the pattern.

### 6.1 Shadows, Hover Effects & Motion

-   No translate-Y hover effects. Never use transform: translateY(), vertical lifting, or floating animations when hovering over buttons, cards, rows, tiles, or other interactive elements.
-   No unnecessary hover shadows. Hovering must not introduce additional box shadows, glows, or artificial elevation.
-   Avoid unnecessary default shadows. Do not add box shadows to cards, buttons, inputs, dropdowns, containers, or other components unless the existing design system explicitly defines them.
-   No decorative elevation. Prefer clean surfaces, subtle borders, background changes, and visual contrast to communicate component hierarchy.
-   Keep hover interactions subtle. Use existing design-system hover tokens, such as subtle background, border, or foreground changes.
-   Maintain consistent interaction behavior. Similar components must share the same hover, focus, active, and pressed behavior across the product.
-   No arbitrary transitions. Use existing motion tokens and approved interaction patterns. Avoid excessive animations, bouncing, scaling, or movement.
-   Preserve accessibility. Hover effects must never be the only indicator of interactivity. Maintain clear keyboard focus and pressed states.

Prohibited examples:

``` css
/* No vertical movement */
:hover {
  transform: translateY(-4px);
}

/* No unnecessary hover elevation */
:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

/* No unnecessary default elevation */
.card {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}
```

Preferred behavior:

-   Static positioning without hover movement.
-   No unnecessary box shadows in default or hover states.
-   Subtle background or border transitions using existing tokens.
-   Consistent, restrained interactions throughout the product.

Additional priority: Clean, stable surfaces and predictable interactions take precedence over decorative effects.

## 7. Components and code quality

-   Reuse shared buttons, inputs, selects, menus, tabs, dialogs,
    tooltips, badges, tables, cards, and navigation components.
-   Do not create a custom button when the shared button component can
    support the use case.
-   Use the correct semantic button variant; secondary actions must not
    visually compete with the primary action.
-   Keep component APIs small, typed, and predictable.
-   Consolidate duplicated logic and repeated UI.
-   Keep business logic separate from presentation where the
    architecture supports it.
-   Avoid unnecessary dependencies and avoid replacing established
    project conventions.
-   Do not change global tokens to solve a local layout problem.
-   Ensure shared component changes are checked across all affected
    screens.

## 8. Accessibility and usability

-   Use semantic HTML and accessible names.
-   Support keyboard navigation and visible focus indicators.
-   Associate form labels and error messages with their controls.
-   Provide accessible names for icon-only actions.
-   Respect reduced-motion preferences.
-   Maintain readable contrast in all supported themes.
-   Do not use color, position, or iconography as the only source of
    meaning.
-   Ensure touch targets meet the product's accessibility requirements.
-   Keep focus management correct in dialogs, menus, and popovers.

## 9. Responsive and theme support

-   Use the product's existing breakpoints and responsive utilities.
-   Avoid fixed widths that cause overflow on smaller screens.
-   Check long labels, localization, empty states, and dense data.
-   Support all themes already provided by the product.
-   Use semantic tokens so light and dark themes resolve correctly.
-   Never hardcode a color that bypasses theme behavior.

## 10. Required quality checks

Before considering a UI task complete, verify:

-   [ ] No inline styles or HTML `style` attributes were introduced.
-   [ ] No hardcoded visual values were introduced in feature
    components.
-   [ ] Existing design tokens and shared components were reused.
-   [ ] No duplicate or competing component patterns were created.
-   [ ] Layout follows clarity, content-first hierarchy, and restrained
    visual design.
-   [ ] Primary and secondary actions have the correct visual priority.
-   [ ] Responsive behavior works at supported breakpoints.
-   [ ] Light and dark themes work where supported.
-   [ ] Hover, focus, pressed, selected, disabled, loading, empty,
    success, and error states are handled where relevant.
-   [ ] Keyboard and screen-reader accessibility are preserved.
-   [ ] Existing functionality and data behavior remain intact.
-   [ ] Lint, type-check, tests, and build pass where available.
-   [x] No translateY() or vertical movement on hover.
-   [x] No unnecessary hover shadows, glows, or elevation effects.
-   [x] No unnecessary default box shadows on components.
-   [x] Hover and interaction states use existing design-system tokens.
-   [x] No decorative movement, scaling, bouncing, or excessive animations.

Additional priority: Clean, stable surfaces and predictable interactions take precedence over decorative effects.

## 11. Instructions for AI coding agents

When asked to build, modify, or refactor any screen or component:

1.  Read this document first.
2.  Inspect the existing design system and repository conventions before
    editing.
3.  Reuse existing tokens, components, and patterns; do not assume token
    or component names.
4.  Do not use inline styles under any circumstances.
5.  Do not add hardcoded visual values or one-off CSS.
6.  Apply Apple-inspired principles of clarity, focus, hierarchy,
    restraint, and content-first layouts.
7.  Do not blindly copy Apple's UI or force an Apple-specific pattern
    where it does not fit the product.
8.  Refactor duplicated UI into shared components when appropriate,
    while preserving existing behavior.
9.  Check the entire affected flow, not just the isolated component.
10. Report any design-system gaps instead of inventing undocumented
    styles.

**Priority order:** existing product design system → existing shared
components and patterns → approved reusable design-system extension →
implementation. Never reverse this order.

------------------------------------------------------------------------

## Definition of done

The result should feel like one coherent, carefully designed product:
consistent, calm, intuitive, accessible, responsive, and maintainable.
Every visual decision must come from the established design system, and
every layout must make the user's task easier.
