# Employee Insights Dashboard

A 4-screen employee management dashboard built with React + Vite + Tailwind CSS.

## Tech Stack
- React 18, Vite, React Router DOM
- Raw Tailwind CSS (zero UI libraries)
- HTML5 Canvas API, MediaDevices Camera API
- Custom Virtualization (no react-window)

## Features
- Secure login with Context API + localStorage persistence
- Custom virtualized employee list (57+ records)
- Camera capture + canvas signature overlay
- Blob merge of photo + signature into single PNG
- Salary distribution chart (raw SVG)
- City geospatial map (raw SVG, manual lat/lng projection)
- Search, city filter, dark mode, CSV export, stats cards

## Screens
1. `/` — Login
2. `/list` — Virtualized Employee Directory
3. `/details/:id` — Camera + Signature Verification
4. `/result` — Audit Image + Analytics

## Credentials
- Username: `testuser`
- Password: `Test123`

---

## Intentional Bug

**Location:** `src/pages/EmployeeList.jsx` — `handleScroll` function (line ~67)

**What it is:** A stale closure caused by a missing dependency in `useCallback`.
```js
// intentional bug: 'data' missing from deps array
const handleScroll = useCallback(() => {
  if (containerRef.current) {
    setScrollTop(containerRef.current.scrollTop)
  }
}, []) // <-- 'data' should be here if scroll behavior depended on data length
```

**Why it's a bug:** `useCallback` with an empty dependency array creates a closure over the initial render's scope. If `data` were used inside `handleScroll` directly (e.g., for boundary checks), it would always reference the stale empty array from mount time — never the updated 57-record dataset. This is a classic React stale closure anti-pattern.

**Why I chose this:** It's subtle — the app appears to work correctly because `scrollTop` state update triggers re-render anyway. But in a more complex scroll handler that reads `data.length` for boundary logic, this would silently produce wrong calculations that are very hard to debug.

---

## Virtualization Math

Custom virtualization renders only visible rows + a small buffer:
```
startIndex = max(0, floor(scrollTop / ROW_HEIGHT) - BUFFER)
visibleCount = ceil(containerHeight / ROW_HEIGHT) + BUFFER * 2
endIndex = min(data.length, startIndex + visibleCount)
offsetY = startIndex * ROW_HEIGHT
```

- `ROW_HEIGHT = 60px` — fixed height per row
- `BUFFER = 5` — extra rows above/below viewport to prevent flash on fast scroll
- Total container height = `data.length * ROW_HEIGHT` — maintains correct scrollbar size
- Visible rows are translated via `transform: translateY(offsetY)` instead of absolute positioning for GPU compositing

This renders ~15-20 rows at any time regardless of total dataset size.

---

## Image Merge Logic

1. User captures photo via `getUserMedia` → drawn onto hidden `<canvas>`
2. Canvas exported as base64 PNG → stored in state
3. Signature canvas initialized with photo as background image
4. User draws signature directly over photo using mouse/touch events
5. Final `canvas.toDataURL('image/png')` exports merged blob
6. Passed via React Router `state` to Result page for display/download