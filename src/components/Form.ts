import { appState, setState, resetForm } from '../app.state';
import * as appLogic from '../app.logic';
import * as dom from '../utils/dom';
import { renderApp } from './App';
import { saveRecordsToStorage } from '../app.storage';
import { RecordData } from '../types';


/**
 * Form Component
 * Renders the survey form with all fields and validations
 */

export function Form(): HTMLElement {
  const container = dom.createElement('div', { className: 'left-panel glass' });

  const form = dom.createElement('form', {
    attributes: { id: 'form-container' },
  });

  // Basic details section
  const basicDetails = renderBasicDetails();
  form.appendChild(basicDetails);

  // Stepper
  const stepper = renderStepper();
  form.appendChild(stepper);

  // Rating sections
  const ratingSections = renderRatingSections();
  form.appendChild(ratingSections);

  // Navigation buttons
  const nav = renderNavigation();
  form.appendChild(nav);

  // Submit button
  const submitBtn = dom.createButton(appState.editingIndex !== null ? 'Update' : 'Submit', {
    className: 'submit-btn',
    attributes: { id: 'submit', type: 'submit' },
    onClick: (e) => handleSubmit(e),
  });
  form.appendChild(submitBtn);

  // Attach form submit listener
  form.addEventListener('submit', (e) => handleSubmit(e));

  container.appendChild(form);
  return container;
}

function renderBasicDetails(): HTMLElement {
  const section = dom.createElement('div', { attributes: { id: 'product-details' } });

  // Personal details
  const personalDetails = dom.createElement('div', { className: 'personal-details' });

  // Order number
  const orderDiv = dom.createElement('div', { className: 'order-details' });
  if (appState.validationErrors['orderNumber']) {
    orderDiv.classList.add('error-field');
  }
  orderDiv.appendChild(
    dom.createElement('label', {
      className: 'text-label',
      children: [
        'Order Number:',
        dom.createElement('span', { className: 'required', text: '*' }),
      ],
    }),
  );
  const orderInput = dom.createInput('text', {
    id: 'product-name',
    name: 'product-name',
    placeholder: 'e.g. ORD-123456',
    value: appState.formData.orderNumber || '',
    onChange: (e) => {
      const input = e.target as HTMLInputElement;
      setState({
        formData: { ...appState.formData, orderNumber: input.value },
        validationErrors: { ...appState.validationErrors, orderNumber: undefined },
      });
    },
  });
  orderDiv.appendChild(orderInput);
  orderDiv.appendChild(
    dom.createElement('small', { 
      className: appState.validationErrors['orderNumber'] ? 'error show' : 'error',
      text: 'Enter in ORD-XXXXXX format' 
    }),
  );
  personalDetails.appendChild(orderDiv);

  // Email
  const emailDiv = dom.createElement('div', { className: 'order-details' });
  if (appState.validationErrors['email']) {
    emailDiv.classList.add('error-field');
  }
  emailDiv.appendChild(
    dom.createElement('label', {
      className: 'text-label',
      children: [
        'Email:',
        dom.createElement('span', { className: 'required', text: '*' }),
      ],
    }),
  );
  const emailInput = dom.createInput('email', {
    id: 'email',
    name: 'email',
    placeholder: 'your@email.com',
    value: appState.formData.email || '',
    onChange: (e) => {
      const input = e.target as HTMLInputElement;
      setState({
        formData: { ...appState.formData, email: input.value },
        validationErrors: { ...appState.validationErrors, email: undefined },
      });
    },
  });
  emailDiv.appendChild(emailInput);
  emailDiv.appendChild(
    dom.createElement('small', { 
      className: appState.validationErrors['email'] ? 'error show' : 'error',
      text: 'Enter a valid email id' 
    }),
  );
  personalDetails.appendChild(emailDiv);

  section.appendChild(personalDetails);

  // Purchase date
  const dateDiv = dom.createElement('div', { className: 'date-details' });
  if (appState.validationErrors['purchaseDate']) {
    dateDiv.classList.add('error-field');
  }
  dateDiv.appendChild(
    dom.createElement('label', {
      className: 'text-label',
      children: [
        'Purchase Date:',
        dom.createElement('span', { className: 'required', text: '*' }),
      ],
    }),
  );
  const dateInput = dom.createInput('date', {
    id: 'purchase-date',
    name: 'purchase-date',
    value: appState.formData.purchaseDate || '',
    attributes: { max: new Date().toISOString().split('T')[0] },
    onChange: (e) => {
      const input = e.target as HTMLInputElement;
      setState({
        formData: { ...appState.formData, purchaseDate: input.value },
        validationErrors: { ...appState.validationErrors, purchaseDate: undefined },
      });
    },
  });
  dateDiv.appendChild(dateInput);
  dateDiv.appendChild(
    dom.createElement('small', { 
      className: appState.validationErrors['purchaseDate'] ? 'error show' : 'error',
      text: 'This is a required field' 
    }),
  );
  section.appendChild(dateDiv);

  // Shopping method radio
  const methodDiv = dom.createElement('div', {
    className: 'radio-container',
    attributes: { 'data-radio': 'method', id: 'main-radio-container' },
  });
  
  if (appState.validationErrors['method']) {
    methodDiv.classList.add('error-field');
  }

  methodDiv.appendChild(
    dom.createElement('label', {
      className: 'main-radio-label',
      children: [
        'Shopping Method',
        dom.createElement('span', { className: 'required', text: '*' }),
      ],
    }),
  );

  const radioContent = dom.createElement('div', { className: 'radio-content' });
  ['online', 'offline'].forEach((method) => {
    const radioRow = dom.createElement('div', { className: 'radio-row' });
    const radio = dom.createInput('radio', {
      name: 'method',
      id: method,
      value: method === 'online' ? 'Online' : 'Offline',
      checked: appState.formData.shoppingMethod === (method === 'online' ? 'Online' : 'Offline'),
      onChange: (e) => {
        const input = e.target as HTMLInputElement;
        setState({
          formData: { ...appState.formData, shoppingMethod: input.value },
          validationErrors: { ...appState.validationErrors, method: undefined },
        });
        renderApp();
      },
    });
    radioRow.appendChild(radio);
    const label = dom.createElement('label', {
      text: method === 'online' ? 'Online (Website)' : 'Offline (Stores)',
      attributes: { for: method },
    });
    radioRow.appendChild(label);
    radioContent.appendChild(radioRow);
  });

  methodDiv.appendChild(radioContent);
  
  const methodError = dom.createElement('small', { 
    className: appState.validationErrors['method'] ? 'error show' : 'error',
    text: 'This is a required field' 
  });
  methodDiv.appendChild(methodError);
  section.appendChild(methodDiv);

  return section;
}

function renderStepper(): HTMLElement {
  const stepper = dom.createElement('div', { className: 'rating-stepper' });

  const steps = [
    { icon: '📦', label: 'Product' },
    { icon: '🛒', label: 'Website' },
    { icon: '🚚', label: 'Delivery' },
    { icon: 'ℹ️', label: 'Support' },
  ];

  steps.forEach((step, index) => {
    const stepEl = dom.createElement('div', {
      className: appState.currentStep === index ? ['step', 'active'] : ['step'],
      attributes: { 'data-step': String(index) },
    });
    stepEl.appendChild(
      dom.createElement('div', {
        text: step.icon,
        className: 'step-icon',
      }),
    );
    stepEl.appendChild(dom.createElement('small', { text: step.label }));
    stepEl.addEventListener('click', () => {
      setState({ currentStep: index });
      renderApp();
    });
    stepper.appendChild(stepEl);
  });

  return stepper;
}

function renderRatingSections(): HTMLElement {
  const container = dom.createElement('div');

  const sections = [
    {
      ratings: [
        { category: 'product-quality', label: 'How was the Product Quality?' },
        { category: 'matches-description', label: 'To what extent did the product align with specified description?' },
        { category: 'durability', label: 'How was the product durability?' },
        { category: 'value-for-money', label: "How would you describe the products value for money?" },
      ],
    },
    {
      ratings: [
        { category: 'websites-ease-of-use', label: 'How would you describe the products website experience?' },
        { category: 'product-search', label: 'What was your experience while searching products?' },
        { category: 'checkout-process', label: 'How was the websites checkout process?' },
        { category: 'payment-options', label: 'What was your experience with the Payment Gateway?' },
      ],
    },
    {
      ratings: [
        { category: 'delivery-experience', label: 'How was your delivery experience?' },
        { category: 'delivery-speed', label: 'How was your delivery speed?' },
        { category: 'packaging-quality', label: 'How was the Packaging Quality?' },
      ],
      radio: {
        name: 'package-content-experience',
        label: 'Did the product delivered match with its image in the website?',
        options: [
          { id: 'yes-correct', value: 'yes, everything correct', label: 'Yes, Everything Correct' },
          { id: 'missing-items', value: 'Missing Items', label: 'Missing Items' },
          { id: 'wrong-items', value: 'Wrong Items', label: 'Wrong Items' },
          { id: 'damaged-items', value: 'Damaged Items', label: 'Damaged Items' },
        ],
      },
    },
    {
      radio: {
        name: 'support-contacted',
        label: 'Did you Contact Support?',
        options: [
          { id: 'support-yes', value: 'yes', label: 'Yes' },
          { id: 'support-no', value: 'no', label: 'No' },
        ],
      },
      conditionalRatings: [
        { category: 'support-responsiveness', label: 'If yes how was the Support Responsiveness?' },
        { category: 'support-helpfulness', label: 'If yes how was the Support Helpfulness?' },
      ],
      radios: [
        {
          name: 'recommendation-experience',
          label: 'Would you recommend product to friends?',
          options: [
            { id: 'definitely-yes', value: 'Definitely Yes', label: 'Definitely Yes' },
            { id: 'probably-yes', value: 'Probably Yes', label: 'Probably Yes' },
            { id: 'unsure', value: 'Unsure', label: 'Unsure' },
            { id: 'probably-no', value: 'Probably No', label: 'Probably No' },
            { id: 'definitely-no', value: 'Definitely No', label: 'Definitely No' },
          ],
        },
      ],
      textareas: [
        { name: 'what-did-you-like', label: 'What Did You Like' },
        { name: 'what-to-improve', label: 'What To Improve?' },
        { name: 'additional-comments', label: 'Additional Comments', maxlength: 200 },
      ],
      checkbox: {
        name: 'review',
        label: 'Participate In Monthly Review',
      },
    },
  ];

  sections.forEach((section, index) => {
    const sectionEl = dom.createElement('div', {
      className:
        appState.currentStep === index ? ['rating-section', 'active'] : ['rating-section'],
      attributes: { 'data-section': String(index) },
    });

    // Render ratings
    section.ratings?.forEach(({ category, label }) => {
      const ratingGroup = renderRatingGroup(category, label);
      sectionEl.appendChild(ratingGroup);
    });

    // Render radio
    if (section.radio) {
      const radioGroup = renderRadioGroup(section.radio.name, section.radio.label, section.radio.options);
      sectionEl.appendChild(radioGroup);
    }

    // Render conditional ratings
    section.conditionalRatings?.forEach(({ category, label }) => {
      const ratingGroup = renderRatingGroup(category, label);
      const supported = appState.formData.supportContacted === 'yes';
      if (!supported) {
        dom.addClass(ratingGroup, 'hidden-conditional');
      }
      sectionEl.appendChild(ratingGroup);
    });

    // Render additional radios
    section.radios?.forEach((radio) => {
      const radioGroup = renderRadioGroup(radio.name, radio.label, radio.options);
      sectionEl.appendChild(radioGroup);
    });

    // Render textareas
    if (section.textareas) {
      const optionalDiv = dom.createElement('div', { className: 'optional-text' });
      section.textareas.forEach(({ name, label, maxlength = 300 }) => {
        // Convert kebab-case to camelCase
        const formDataKey = name.replace(/-([a-z])/g, (g) => g[1].toUpperCase()) as keyof typeof appState.formData;
        
        optionalDiv.appendChild(dom.createElement('label', { className: 'textarea-label', text: label }));
        const textarea = dom.createElement('textarea', {
          attributes: {
            name,
            placeholder: 'Enter your text here..',
            maxlength: String(maxlength),
          },
          className: 'textarea',
        }) as HTMLTextAreaElement;
        textarea.value = (appState.formData[formDataKey] as string) || '';
        textarea.addEventListener('input', (e) => {
          const ta = e.target as HTMLTextAreaElement;
          setState({
            formData: { ...appState.formData, [formDataKey]: ta.value },
          });
        });
        optionalDiv.appendChild(textarea);
      });

      if (section.checkbox) {
        const checkboxDiv = dom.createElement('div', { className: 'checkbox-container' });
        checkboxDiv.appendChild(
          dom.createElement('label', {
            className: 'textarea-label',
            text: section.checkbox.label,
          }),
        );
        const checkbox = dom.createInput('checkbox', {
          name: section.checkbox.name,
          id: 'participate-in-monthly-review',
          value: 'Yes',
          onChange: (e) => {
            const input = e.target as HTMLInputElement;
            setState({
              formData: {
                ...appState.formData,
                participateInMonthlyReview: input.checked ? 'yes' : 'no',
              },
            });
          },
        });
        checkboxDiv.appendChild(checkbox);
        optionalDiv.appendChild(checkboxDiv);
      }

      sectionEl.appendChild(optionalDiv);
    }

    container.appendChild(sectionEl);
  });

  return container;
}

function renderRatingGroup(
  category: string,
  label: string,
): HTMLElement {
  const group = dom.createElement('div', {
    className: 'rating-group',
    attributes: { 'data-category': category },
  });

  if (appState.validationErrors[category]) {
    group.classList.add('error-field');
  }

  group.appendChild(dom.createElement('p', { text: label }));

  const starRating = dom.createElement('div', { className: 'star-rating' });
  for (let i = 1; i <= 5; i++) {
    const starItem = dom.createElement('div', { className: 'star-item' });
    const star = dom.createElement('div', {
      className: (appState.ratingData[category] || 0) >= i ? ['star', 'active'] : ['star'],
      text: '★',
      attributes: { 'data-value': String(i) },
    });
    star.addEventListener('click', () => {
      setState({
        ratingData: { ...appState.ratingData, [category]: i as any },
        validationErrors: { ...appState.validationErrors, [category]: undefined },
      });
      renderApp();
    });
    starItem.appendChild(star);
    starItem.appendChild(
      dom.createElement('div', { className: 'point-hint', text: getRatingHint(i) }),
    );
    starRating.appendChild(starItem);
  }

  group.appendChild(starRating);
  
  const errorMsg = dom.createElement('small', { 
    className: appState.validationErrors[category] ? 'error show' : 'error',
    text: 'This is a required field' 
  });
  group.appendChild(errorMsg);

  return group;
}

function renderRadioGroup(
  name: string,
  label: string,
  options: Array<{ id: string; value: string; label: string }>,
): HTMLElement {
  const group = dom.createElement('div', {
    className: 'radio-container',
    attributes: { 'data-radio': name },
  });

  if (appState.validationErrors[name]) {
    group.classList.add('error-field');
  }

  group.appendChild(
    dom.createElement('label', {
      className: 'radio-label',
      children: [
        label,
        dom.createElement('span', { className: 'required', text: '*' }),
      ],
    }),
  );

  const radioContent = dom.createElement('div', { className: 'radio-content' });
  options.forEach(({ id, value, label: optionLabel }) => {
    const span = dom.createElement('span');
    const fieldName = name === 'package-content-experience' ? 'packageContentMatch' :
                     name === 'support-contacted' ? 'supportContacted' :
                     name === 'recommendation-experience' ? 'recommendToFriends' : name;
    
    const isChecked = appState.formData[fieldName as keyof typeof appState.formData] === value;
    
    const radio = dom.createInput('radio', {
      id,
      name,
      value,
      checked: isChecked,
      onChange: (e) => {
        const input = e.target as HTMLInputElement;
        setState({
          formData: { ...appState.formData, [fieldName]: input.value },
          validationErrors: { ...appState.validationErrors, [name]: undefined },
        });
        renderApp();
      },
    });
    span.appendChild(radio);
    span.appendChild(dom.createElement('label', { text: optionLabel, attributes: { for: id } }));
    radioContent.appendChild(span);
  });

  group.appendChild(radioContent);
  
  const errorMsg = dom.createElement('small', { 
    className: appState.validationErrors[name] ? 'error show' : 'error',
    text: 'This is a required field' 
  });
  group.appendChild(errorMsg);

  return group;
}

function renderNavigation(): HTMLElement {
  const nav = dom.createElement('div', { className: 'rating-nav' });

  const prevBtn = dom.createButton('Previous', {
    attributes: { id: 'prevBtn', type: 'button' },
    onClick: () => {
      const prev = Math.max(appState.currentStep - 1, 0);
      setState({ currentStep: prev });
      renderApp();
    },
  });

  const nextBtn = dom.createButton('Next', {
    attributes: { id: 'nextBtn', type: 'button' },
    onClick: () => {
      // Validate current step before moving forward
      const { valid, errors } = appLogic.validateCurrentStep(
        appState.currentStep,
        appState.formData,
        appState.ratingData,
      );

      if (!valid) {
        setState({ validationErrors: errors });
        renderApp();
        return;
      }

      const next = Math.min(appState.currentStep + 1, 3);
      setState({ currentStep: next, validationErrors: {} });
      renderApp();
    },
  });

  nav.appendChild(prevBtn);
  nav.appendChild(nextBtn);

  return nav;
}

function getRatingHint(value: number): string {
  const hints = ['', 'Very Poor', 'Poor', 'Average', 'Good', 'Excellent'];
  return hints[value] || '';
}

function handleSubmit(e: Event): void {
  e.preventDefault();

  const { valid, errors } = appLogic.validateFormForSubmission(
    appState.formData,
    appState.ratingData,
    appState.records,
    appState.editingIndex,
  );

  if (!valid) {
    // Mark errors visually
    setState({ validationErrors: errors });
    renderApp();
    return;
  }

  let newRecords = appState.records;

  if (appState.editingIndex !== null) {
    const record = appLogic.createRecordFromFormData(
      appState.formData,
      appState.ratingData,
    );
    newRecords = appLogic.updateRecordInList(
      appState.records,
      appState.editingIndex,
      record,
    );
  } else {
    const record = appLogic.createRecordFromFormData(
      appState.formData,
      appState.ratingData,
    );
    newRecords = appLogic.addRecordToList(appState.records, record);
  }

  setState({ records: newRecords });
  saveRecordsToStorage(newRecords);

  // Show success modal
  showSuccessModal();

  // Reset form
  resetForm();
  resetNotebookState();
  renderApp();
}

function showSuccessModal(): void {
  const modal = dom.queryId('success-modal-overlay');
  if (!modal) return;

  const message = dom.queryId('success-message');
  if (message) {
    dom.setText(
      message,
      appState.editingIndex !== null ? 'Form updated successfully' : 'Form submitted successfully',
    );
  }

  dom.removeClass(modal, 'hidden');

  const okBtn = dom.queryId('success-ok');
  if (okBtn) {
    okBtn.onclick = () => {
      dom.addClass(modal, 'hidden');
    };
  }
}

function resetNotebookState(): void {
  setState({
    editingIndex: null,
    currentStep: 0,
    formData: {
      orderNumber: null,
      email: null,
      purchaseDate: null,
      shoppingMethod: null,
      packageContentMatch: null,
      supportContacted: null,
      recommendToFriends: null,
      whatDidYouLike: null,
      whatToImprove: null,
      additionalComments: null,
      participateInMonthlyReview: 'no',
      ratings: appState.ratingData,
    },
  });

  const submitBtn = dom.queryId('submit');
  if (submitBtn) {
    dom.setText(submitBtn, 'Submit');
  }
}
