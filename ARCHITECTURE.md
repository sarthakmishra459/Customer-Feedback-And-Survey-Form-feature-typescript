# Customer Feedback Survey Form - Refactored Architecture

## Overview

This project has been refactored from a spaghetti-code HTML/JS project into a strict, state-driven, modular TypeScript architecture using Vite and Vanilla TypeScript.

## Architecture Principles

### 1. **State-Driven Rendering**
- **Single Source of Truth**: All state lives in `app.state.ts`
- **Immutable Updates**: State changes always trigger a full re-render
- **Unidirectional Data Flow**:
  ```
  User Event → Event Handler → State Mutation → renderApp() → All Components Re-read State → UI Updates
  ```

### 2. **Separation of Concerns**

```
src/
├── main.ts                 # Bootstrap only: load storage, render app
├── app.state.ts           # Global mutable state - SINGLE SOURCE OF TRUTH
├── app.logic.ts           # Pure functions: validation, calculations, transformations
├── app.storage.ts         # Persistence: load/save to localStorage
├── types.ts               # All TypeScript interfaces
├── components/
│   ├── App.ts            # Root component, orchestrates all renders
│   ├── Form.ts           # Survey form with all fields
│   └── Table.ts          # Records table with actions
└── utils/
    ├── dom.ts            # DOM manipulation primitives
    └── id.ts             # ID generation utilities
```

## File Responsibilities

### `main.ts`
**Only Bootstrap**
- Loads records from localStorage
- Calls `renderApp()`
- No DOM creation, no business logic

### `app.state.ts`
**Global Mutable State**
- Exports `appState` object - the only mutable state
- Provides mutation functions: `setState()`, `resetForm()`
- No functions, no DOM, no logic

### `app.logic.ts`
**Pure Functions Only**
- Validation functions (email, order number, dates, ratings)
- Record operations (create, update, delete, duplicate check)
- Step/stepper logic
- Rating calculations
- Conditional visibility logic
- Form data transformations

**All functions are pure**: input → output, no side effects

### `app.storage.ts`
**Persistence Layer**
- `loadRecordsFromStorage()` - Load from localStorage
- `saveRecordsToStorage()` - Save to localStorage
- No UI, no business logic

### `types.ts`
**Central Type Definitions**
- `AppState` - global app state shape
- `RecordData` - survey record structure
- `RatingMap` - rating categories and values
- `ValidationErrors` - error tracking
- `StepConfig` - step configuration

### `components/App.ts`
**Root Component**
- Renders the full application
- Reads from `appState`
- Calls `renderApp()` for full re-renders
- Orchestrates Form and Table components

### `components/Form.ts`
**Form Component**
- Renders all survey form fields
- Attaches event listeners
- Mutates state on user input
- Calls `renderApp()` after mutations
- Calls business logic functions for validation

### `components/Table.ts`
**Table Component**
- Renders records table
- Handles View/Edit/Delete actions
- Manages modals for viewing details and confirming deletes
- Mutates state and calls `renderApp()`

### `utils/dom.ts`
**DOM Primitives**
- `createElement()` - create elements with attributes/children
- `createButton()`, `createInput()`, `createLabel()`
- `appendChild()`, `clearElement()`, `addClass()`, `removeClass()`
- `show()`, `hide()`, `scrollTo()`
- Query helpers: `queryId()`, `querySelector()`

**Rule**: Only uses `createElement`, `appendChild`, `textContent`, `setAttribute`

### `utils/id.ts`
**ID Generation**
- Generates unique IDs for elements
- `generateTableRowId()`, `generateModalId()`, etc.

## Design Tokens

All styling comes from CSS custom properties in `style.css`:

```css
:root {
  --bg-page: #f6faf7;
  --primary-500: #4f9b7a;
  --text-primary: #1f2933;
  --shadow-soft: 0 10px 30px rgba(0, 0, 0, 0.08);
  /* ... more tokens ... */
}
```

**Rule**: No hardcoded colors, no inline styles, no CSS-in-JS

## Data Flow Example

### Submitting a Form

1. **User clicks Submit button**
   ```typescript
   // Event handler in Form.ts
   handleSubmit(e) {
     const { valid, errors } = appLogic.validateFormForSubmission(...);
     if (!valid) return;
     
     const record = appLogic.createRecordFromFormData(...);
     const newRecords = appLogic.addRecordToList(...);
     
     setState({ records: newRecords });  // Mutate state
     saveRecordsToStorage(newRecords);   // Persist
     renderApp();                         // Full re-render
   }
   ```

2. **`renderApp()` is called**
   ```typescript
   // Clears root element, renders entire app
   export function renderApp(): void {
     const app = App();  // All components re-read state
     root.appendChild(app);
   }
   ```

3. **All components receive updated state**
   ```typescript
   // Components read from appState
   export function Table(): HTMLElement {
     const records = appState.records;  // Gets fresh data
     // Renders all rows...
   }
   ```

4. **UI updates deterministically**
   - Same state → same UI every time
   - No partial updates, no cached DOM

## Validation & Compliance

✅ **Architecture Rules**
- All state in `app.state.ts`
- No component has local state
- No component talks to another directly
- All DOM is created fresh on each render
- Event handlers mutate state and call `renderApp()`
- Pure functions in `app.logic.ts`
- Storage isolated in `app.storage.ts`
- All styling from CSS tokens

✅ **Component Rules**
- Each component is a function returning HTMLElement
- Components read from global state
- Event listeners attached in components
- State mutations trigger `renderApp()`

✅ **No Forbidden Patterns**
- ❌ No inline event handlers
- ❌ No DOM used as state
- ❌ No partial DOM updates
- ❌ No component-to-component communication
- ❌ No CSS-in-JS or inline styles
- ❌ No HTML in strings

## Running the Application

```bash
# Development
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Key Differences from Old Code

| Old Code | New Architecture |
|----------|------------------|
| Mixed JS/HTML | Modular TypeScript |
| State scattered everywhere | Single `app.state.ts` |
| Direct DOM manipulation | Component functions |
| Partial updates | Full re-renders |
| Coupled functions | Pure, isolated functions |
| Inline styles | CSS tokens |
| Hard to test | Pure functions easy to test |

## Why This Architecture?

1. **Predictability**: Same state always produces same UI
2. **Maintainability**: Clear separation of concerns
3. **Testability**: Pure functions, no side effects
4. **Scalability**: Easy to add features without breaking others
5. **Debugging**: Single source of truth, clear data flow
6. **Type Safety**: Full TypeScript coverage
