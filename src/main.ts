import { appState, setState } from './app.state';
import { loadRecordsFromStorage } from './app.storage';
import { renderApp } from './components/App';

/**
 * main.ts - Bootstrap Entry Point
 * Only responsibilities:
 * 1. Load from storage
 * 2. Render app
 */

function initializeApp(): void {
  // Load records from localStorage
  const records = loadRecordsFromStorage();
  setState({ records });

  // Initial render
  renderApp();
}

// Start the application
initializeApp();
