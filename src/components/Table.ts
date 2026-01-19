import { appState, setState } from '../app.state';
import * as appLogic from '../app.logic';
import * as dom from '../utils/dom';
import { RecordData } from '../types';
import { renderApp } from './App';
import { saveRecordsToStorage } from '../app.storage';

/**
 * Table Component
 * Renders the data table with records and action buttons
 */

export function Table(): HTMLElement {
  const container = dom.createElement('div', { className: 'table-panel' });

  const table = dom.createElement('table', {
    className: 'data-table',
    attributes: { id: 'main-table' },
  });

  // Create thead
  const thead = dom.createElement('thead');
  const headerRow = dom.createElement('tr');
  const headers = ['#', 'Order', 'Email', 'Purchase', 'Method', 'Actions'];
  headers.forEach((header) => {
    const th = dom.createElement('th', { text: header });
    headerRow.appendChild(th);
  });
  thead.appendChild(headerRow);
  table.appendChild(thead);

  // Create tbody
  const tbody = dom.createElement('tbody');
  appState.records.forEach((record, index) => {
    const tr = renderTableRow(record, index);
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);

  container.appendChild(table);
  return container;
}

function renderTableRow(record: RecordData, index: number): HTMLElement {
  const tr = dom.createElement('tr');

  const tdIndex = dom.createElement('td', { text: `${index + 1}.` });
  tr.appendChild(tdIndex);

  const tdOrder = dom.createElement('td', {
    text: record.orderNumber || '',
  });
  tr.appendChild(tdOrder);

  const tdEmail = dom.createElement('td', { text: record.email || '' });
  tr.appendChild(tdEmail);

  const tdDate = dom.createElement('td', {
    text: record.purchaseDate || '',
  });
  tr.appendChild(tdDate);

  const tdMethod = dom.createElement('td', {
    text: record.shoppingMethod || '',
  });
  tr.appendChild(tdMethod);

  const tdActions = dom.createElement('td');
  const actionsDiv = dom.createElement('div', { className: 'table-actions' });

  // View button
  const viewBtn = dom.createButton('👁', {
    className: 'view-btn',
    onClick: () => handleView(index),
  });
  actionsDiv.appendChild(viewBtn);

  // Edit button
  const editBtn = dom.createButton('✎', {
    className: 'edit-btn',
    onClick: () => handleEdit(index),
  });
  actionsDiv.appendChild(editBtn);

  // Delete button
  const deleteBtn = dom.createButton('🗑', {
    className: 'delete-btn',
    onClick: () => handleDelete(index),
  });
  actionsDiv.appendChild(deleteBtn);

  tdActions.appendChild(actionsDiv);
  tr.appendChild(tdActions);

  return tr;
}

function handleView(index: number): void {
  const record = appState.records[index];
  if (!record) return;

  showRatingsModal(record);
}

function handleEdit(index: number): void {
  const record = appState.records[index];
  if (!record) return;

  // Load record into form
  const formData = appLogic.populateFormDataFromRecord(record);
  const currentStep = appLogic.findFirstRatedStep(record);

  setState({
    editingIndex: index,
    formData,
    currentStep,
    ratingData: { ...record.ratings },
  });

  // Update button text and scroll to form
  const submitBtn = dom.queryId('submit');
  if (submitBtn) {
    dom.setText(submitBtn, 'Update');
  }

  dom.scrollTo(document.body, 'smooth');
  renderApp();
}

function handleDelete(index: number): void {
  setState({
    deletingIndex: index,
  });

  showDeleteModal(index);
}

function showRatingsModal(record: RecordData): void {
  const modal = dom.queryId('modal-overlay');
  const modalBody = modal?.querySelector('.modal-body');
  if (!modal || !modalBody) return;

  // Render ratings table
  const tableBody = dom.createElement('tbody');
  Object.entries(record.ratings).forEach(([category, rating]) => {
    const tr = dom.createElement('tr');

    const tdCategory = dom.createElement('td', {
      text: category.replace(/-/g, ' '),
    });
    tr.appendChild(tdCategory);

    const tdRating = dom.createElement('td', {
      text: rating === 0 ? 'N/A' : String(rating),
    });
    tr.appendChild(tdRating);

    tableBody.appendChild(tr);
  });

  const ratingsTable = dom.createElement('table', {
    className: 'ratings-table',
  });
  const thead = dom.createElement('thead');
  const headerRow = dom.createElement('tr');
  ['Category', 'Rating'].forEach((h) => {
    const th = dom.createElement('th', { text: h });
    headerRow.appendChild(th);
  });
  thead.appendChild(headerRow);
  ratingsTable.appendChild(thead);
  ratingsTable.appendChild(tableBody);

  // Find ratings table container and replace it
  const existingTable = modalBody.querySelector('table.ratings-table');
  if (existingTable) {
    existingTable.replaceWith(ratingsTable);
  } else {
    modalBody.appendChild(ratingsTable);
  }

  // Render optional text fields
  const optionalDiv = dom.createElement('div', { className: 'optional-text-modal' });

  if (record.whatDidYouLike) {
    const p1 = dom.createElement('p');
    const label1 = dom.createElement('strong', { text: 'What Did You Like:' });
    p1.appendChild(label1);
    p1.appendChild(document.createTextNode(` ${record.whatDidYouLike}`));
    optionalDiv.appendChild(p1);
  }

  if (record.whatToImprove) {
    const p2 = dom.createElement('p');
    const label2 = dom.createElement('strong', { text: 'What To Improve:' });
    p2.appendChild(label2);
    p2.appendChild(document.createTextNode(` ${record.whatToImprove}`));
    optionalDiv.appendChild(p2);
  }

  if (record.additionalComments) {
    const p3 = dom.createElement('p');
    const label3 = dom.createElement('strong', {
      text: 'Additional Comments:',
    });
    p3.appendChild(label3);
    p3.appendChild(document.createTextNode(` ${record.additionalComments}`));
    optionalDiv.appendChild(p3);
  }

  const existingOptional = modalBody.querySelector('.optional-text-modal');
  if (existingOptional) {
    existingOptional.replaceWith(optionalDiv);
  } else {
    modalBody.appendChild(optionalDiv);
  }

  // Show modal
  dom.removeClass(modal, 'hidden');

  // Setup close handler
  const closeBtn = modal.querySelector('.close-btn');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      dom.addClass(modal, 'hidden');
    });
  }
}

function showDeleteModal(index: number): void {
  const deleteModal = dom.queryId('delete-modal-overlay');
  if (!deleteModal) return;

  dom.removeClass(deleteModal, 'hidden');

  // Remove old event listeners by cloning and replacing buttons
  const confirmBtn = dom.queryId('delete-confirm');
  const cancelBtn = dom.queryId('delete-cancel');

  if (confirmBtn) {
    const newConfirmBtn = confirmBtn.cloneNode(true) as HTMLElement;
    confirmBtn.replaceWith(newConfirmBtn);
    newConfirmBtn.addEventListener('click', () => {
      const newRecords = appLogic.deleteRecordFromList(appState.records, index);
      setState({ records: newRecords, deletingIndex: null, validationErrors: {} });

      // Save to storage
      saveRecordsToStorage(newRecords);

      dom.addClass(deleteModal, 'hidden');
      renderApp();
    });
  }

  if (cancelBtn) {
    const newCancelBtn = cancelBtn.cloneNode(true) as HTMLElement;
    cancelBtn.replaceWith(newCancelBtn);
    newCancelBtn.addEventListener('click', () => {
      setState({ deletingIndex: null, validationErrors: {} });
      dom.addClass(deleteModal, 'hidden');
    });
  }
}
