---
name: sass-css-mixins
description: Write styles with the sass-css-mixins library (css3-mixins.scss). Use when a project depends on sass-css-mixins or contains css3-mixins.scss, or when the user asks for this library or its plain CSS recipes, and the task involves Sass layout, fluid type, shadows, gradients, glass effects, light and dark colors, focus styles, container queries, scroll animations or popover animations.
---

# Sass CSS Mixins

If the project does not use Sass, take the compiled CSS from [reference.md](reference.md) and adapt it. Otherwise:

1. Find how the project loads the library. Look for `sass-css-mixins` in `package.json` and for a `css3-mixins.scss` file. Follow the loading style already in use.
2. If the project still has version 0.x, which has no `auto-grid` mixin in `css3-mixins.scss`, the reference does not apply. Tell the user instead of upgrading unasked, because 1.0 has breaking changes.
3. Read [reference.md](reference.md) before writing any include. It has the setup, the rules, and every signature with its exact output. Search it for `### name` to jump to one mixin.
4. Check for project defaults: a `@use ... with (...)` that sets `$default-radius` and others. Leave those arguments out so the defaults apply.
5. Do not add deprecated mixins. The reference gives the plain CSS for each.
6. Compile the Sass afterwards and check there are no errors or warnings.

## Picking a mixin

| Goal | Mixin |
| --- | --- |
| Card grid without breakpoints | `auto-grid` |
| Centered page content | `wrapper`, with `full-bleed` for children that break out |
| Space between stacked elements | `stack` |
| Text or spacing that scales with the window | `fluid-type`, or the `fluid` function |
| Component that adapts to its own width | `query-container` on the parent, `container-up` inside |
| Elevation | `smooth-shadow` |
| Gradients | `vivid-gradient`, `gradient-text`, `gradient-border` |
| Frosted panel | `glass` |
| Dark mode colors | `light-dark` |
| Icon button label, skip link | `visually-hidden` |
| Keyboard focus | `focus-ring` |
| Small controls on touch screens | `tap-target` |
| Any custom animation | wrap it in `motion-safe` |
| Reveal on scroll | `scroll-reveal` |
| Hint that an area scrolls | `scroll-fade` |
| Accordion, on a details element | `accordion-transition` |
| Text cut after a few lines | `line-clamp` |
| Popover or dialog opening and closing | `popover-transition` |
