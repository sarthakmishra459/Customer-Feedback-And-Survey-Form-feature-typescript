# Migration Guide: Old to New Architecture

## What Changed

### Before: Scattered State
```typescript
// Old: state all over the place
let records: RecordData[] = [];
let editIndex: number | null = null;
let deleteIndex: number | null = null;
const ratingData: RatingMap = {};
const stepperState = { currentStep: 0 };
```

### After: Centralized State
```typescript
// New: single app.state.ts
export const appState: AppState = {
  records: [],
  editingIndex: null,
  deletingIndex: null,
  ratingData: {},
  currentStep: 0,
  formData: {},
  validationErrors: {},
};
```

---

## File Mapping: Old → New

### Old Utilities → New Structure

#### `validation.ts` (old)
Split into:
- ✅ `app.logic.ts` - `isValidEmail()`, `isValidOrderNumber()`, `validateRatingsForStep()`
- ✅ `types.ts` - Type definitions

#### `ratings.ts` (old)
Refactored to:
- ✅ `app.logic.ts` - `updateRating()`, `getAverageRating()`
- ✅ `components/Form.ts` - Rating group rendering
- ✅ `utils/dom.ts` - DOM utilities

#### `tableRendering.ts` (old)
Replaced by:
- ✅ `components/Table.ts` - Full table component

#### `formManagement.ts` (old)
Replaced by:
- ✅ `app.logic.ts` - `populateFormDataFromRecord()`, `createRecordFromFormData()`
- ✅ `components/Form.ts` - Form rendering and events

#### `stepperNavigation.ts` (old)
Replaced by:
- ✅ `app.logic.ts` - `getNextStep()`, `getPreviousStep()`, `canGoToNextStep()`
- ✅ `components/Form.ts` - Stepper rendering

#### `storage.ts` (old)
Renamed to:
- ✅ `app.storage.ts` - `loadRecordsFromStorage()`, `saveRecordsToStorage()`

#### `modalHandling.ts` (old)
Integrated into:
- ✅ `components/Table.ts` - Modal functions

---

## Function Mapping Examples

### Creating a New Record

**Old:**
```typescript
// script.ts
function submitForm() {
  const record = new RecordData();
  record.orderNumber = form["product-name"].value;
  // ... manual field assignments
  records.push(record);
  storage.saveToLocalStorage(records);
  tableRendering.renderMainTable(records);
}
```

**New:**
```typescript
// components/Form.ts
function handleSubmit(e: Event): void {
  const record = appLogic.createRecordFromFormData(appState.formData, appState.ratingData);
  const newRecords = appLogic.addRecordToList(appState.records, record);
  
  setState({ records: newRecords });
  saveRecordsToStorage(newRecords);
  renderApp();  // Everything updates automatically
}
```

### Editing a Record

**Old:**
```typescript
// Multiple steps scattered across files
formManagement.populateForm(records[index], ratingData, form);
editIndex = index;
stepperNav.goToStep(findFirstRatedStep(records[index]));
tableRendering.renderMainTable(records);
```

**New:**
```typescript
// All in one place: components/Table.ts
function handleEdit(index: number): void {
  const record = appState.records[index];
  const formData = appLogic.populateFormDataFromRecord(record);
  const currentStep = appLogic.findFirstRatedStep(record);
  
  setState({
    editingIndex: index,
    formData,
    currentStep,
    ratingData: { ...record.ratings },
  });
  
  renderApp();  // Single call, everything updates
}
```

### Rating a Product

**Old:**
```typescript
// utils/ratings.ts - DOM manipulation everywhere
stars.forEach(star => {
  star.addEventListener("click", () => {
    ratings[category] = value;
    paint(value);
    group.classList.remove("invalid");
    // Direct DOM mutations
  });
});
```

**New:**
```typescript
// components/Form.ts - State-driven
star.addEventListener('click', () => {
  setState({
    ratingData: { ...appState.ratingData, [category]: i },
  });
  renderApp();  // Components automatically re-render with new rating
});
```

---

## Testing Differences

### Old: Hard to Test
```typescript
// test.ts - Can't test without DOM
setupStarRatings(ratings);  // Requires actual HTML elements
assert(ratings["product-quality"] === 5);
```

### New: Easy to Test
```typescript
// test.ts - Pure functions, no DOM needed
const updated = appLogic.updateRating(ratingData, "product-quality", 5);
assert(updated["product-quality"] === 5);

// Can test validation without DOM
assert(appLogic.isValidEmail("test@example.com") === true);
assert(appLogic.isValidOrderNumber("ORD-123456") === true);
```

---

## State Mutation Pattern

### Universal Pattern in New Architecture

Every feature follows this pattern:

```typescript
// 1. Event happens (click, input, submit)
element.addEventListener('click', () => {
  
  // 2. Call pure logic function
  const newValue = appLogic.someCalculation(appState, input);
  
  // 3. Mutate state
  setState({ someField: newValue });
  
  // 4. Persist if needed
  saveRecordsToStorage(newState.records);
  
  // 5. Full re-render
  renderApp();
});
```

This is **guaranteed** to:
- ✅ Update the UI
- ✅ Keep state in sync
- ✅ Persist changes
- ✅ Make it easy to debug

---

## Deleted Files

These old files are no longer needed:

```
❌ src/script.ts              (replaced by main.ts + components)
❌ src/utils/validation.ts    (logic moved to app.logic.ts)
❌ src/utils/ratings.ts       (logic moved to app.logic.ts)
❌ src/utils/conditional.ts   (logic moved to app.logic.ts)
❌ src/utils/formManagement.ts (logic split)
❌ src/utils/formValidation.ts (logic moved to app.logic.ts)
❌ src/utils/modalHandling.ts  (integrated into Table.ts)
❌ src/utils/stepperNavigation.ts (logic moved to app.logic.ts)
❌ src/utils/tableRendering.ts (replaced by Table.ts)
❌ src/utils/tableActions.ts  (integrated into Table.ts)
❌ src/types/ratings.ts       (merged into types.ts)
❌ src/types/record.ts        (merged into types.ts)
❌ src/types/stepper.ts       (merged into types.ts)
```

---

## Benefits of New Architecture

| Aspect | Old | New |
|--------|-----|-----|
| **State Location** | Scattered everywhere | Single `app.state.ts` |
| **Re-render Strategy** | Selective, partial | Full, deterministic |
| **Testing** | Hard (needs DOM) | Easy (pure functions) |
| **Debugging** | Multiple sources of truth | Single source of truth |
| **Adding Features** | Risk of breaking others | Isolated, safe |
| **Type Safety** | Partial | Full TypeScript coverage |
| **Code Location** | Confusing | Clear by file name |
| **Component Communication** | Direct, fragile | Via state, robust |

---

## Performance Notes

The full re-render approach might seem expensive, but:

1. **Virtual DOM**: Vite optimizes builds, modern browsers are fast
2. **Simplicity Wins**: Easier to optimize than to debug partial updates
3. **Reality**: Most re-renders are instant (< 1ms)
4. **If Needed**: Can add memoization or targeted updates later (but start simple)

The rule is: **correctness first, optimization second**.

---

## Next Steps

1. ✅ Understand the architecture (read ARCHITECTURE.md)
2. ✅ Run the app: `npm run dev`
3. ✅ Test all features work
4. ✅ Study the code flow in one feature
5. ✅ Add new features following the pattern
