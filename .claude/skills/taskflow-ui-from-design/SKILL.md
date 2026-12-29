---
name: taskflow-ui-from-design
description: How to build or restyle a TaskFlow screen so it matches an attached screenshot or design. Use whenever a task includes a picture or says "match the screenshot".
---

# Matching a design

If a picture is attached to the task, open it with the Read tool first and treat it as the target. Then:

1. **List what you see** before coding: layout and alignment, every piece of text (copy it exactly), buttons and their styles, spacing, colours, any illustration, and the states shown (empty, error, hover).
2. **Reuse, don't reinvent.** Use `components/ui/button.tsx` and `picker.tsx`, the auth layout components, and `lucide-react` icons. Never use a native `<select>`.
3. **Colours** already in the app: primary blue `#1868DB`, text `#172B4D` / `#292A2E`, muted `#44546F` / `#5E6C84` / `#626F86`, border `#DCDFE4`. Pick the closest of these before adding a new hex value, and use Tailwind classes, not inline styles.
4. **Illustrations** that are not available as files: draw a simple inline SVG in the same palette. Do not add image files or new packages.
5. **Position and size matter**: if the picture shows a dialog near the top, a fixed width, or a button pair, reproduce that; do not centre or stretch by default.
6. **Keep behaviour.** Restyle without changing validation, submit logic, routes or other pages unless the task says so.
7. **Check yourself**: compare your result to the list in step 1 line by line, then run lint and build. Mention in your summary anything you could not match.
