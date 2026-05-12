/**
 * Form validation.
 *
 * Usage:
 *   ValidateForm('[data-validate]')
 *
 * HTML:
 *   <form data-validate>
 *     <div class="c-form__field">
 *       <input class="c-form__control" name="email" type="email" required>
 *     </div>
 *   </form>
 *
 * @param {string} [selector='[data-validate]']
 */
export default function ValidateForm(selector = '[data-validate]') {
  const forms = document.querySelectorAll(selector);
  if (!forms.length) return;
  
  const PATTERNS = {
    email: {
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      error: 'Invalid email format'
    },
    tel: {
      pattern: /^\+?\d{7,15}$/,
      error: 'Invalid phone number'
    },
    full_name: {
      pattern: /^.{2,}$/,
      error: 'Minimum 2 characters required'
    },
    url: {
      pattern: /^https?:\/\/.+/,
      error: 'Enter a valid URL (https://...)'
    },
    year: {
      pattern: /^\d{4}$/,
      error: 'Enter a valid 4-digit year'
    }
  };
  
  function getWrapper(field) {
    return field.closest('.c-form__field');
  }
  
  function showError(wrapper, message) {
    wrapper.classList.add('is-error');
    wrapper.classList.remove('is-success');
    
    let msg = wrapper.querySelector('.c-form__message');
    if (!msg) {
      msg = document.createElement('span');
      msg.className = 'c-form__message';
      wrapper.append(msg);
    }
    msg.textContent = message;
  }
  
  function showSuccess(wrapper) {
    wrapper.classList.remove('is-error');
    wrapper.classList.add('is-success');
    wrapper.querySelector('.c-form__message')?.remove();
  }
  
  function validateField(field) {
    const wrapper = getWrapper(field);
    if (!wrapper) return true;
    
    const value = field.value.trim();
    const type = field.dataset.validateType || field.type || field.name;
    const required = field.required || field.dataset.required !== undefined;
    
    if (required && !value) {
      showError(wrapper, 'This field is required');
      return false;
    }
    
    if (value && PATTERNS[type] && !PATTERNS[type].pattern.test(value)) {
      showError(wrapper, PATTERNS[type].error);
      return false;
    }
    
    showSuccess(wrapper);
    return true;
  }
  
  function validateRadioGroup(group) {
    const wrapper = getWrapper(group.querySelector('input[type="radio"]'));
    if (!wrapper) return true;
    
    const isChecked = [...group.querySelectorAll('input[type="radio"]')].some((r) => r.checked);
    if (!isChecked) {
      showError(wrapper, 'Please select an option');
      return false;
    }
    showSuccess(wrapper);
    return true;
  }
  
  for (const form of forms) {
    const fields = form.querySelectorAll('.c-form__control');
    const radioGroups = form.querySelectorAll('.c-form__field--radio');
    
    for (const field of fields) {
      field.addEventListener('input', () => validateField(field));
      field.addEventListener('blur', () => validateField(field));
    }
    
    for (const group of radioGroups) {
      group.addEventListener('change', () => validateRadioGroup(group));
    }
    
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const valid = [
        ...[...fields].map(validateField),
        ...[...radioGroups].map(validateRadioGroup)
      ].every(Boolean);
      
      if (valid) {
        form.dispatchEvent(new CustomEvent('form:success', { bubbles: true }));
      }
    });
  }
}