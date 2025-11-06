// Form validation utilities
class FormValidator {
    constructor(formElement) {
        this.form = formElement;
        this.errors = {};
        this.init();
    }

    init() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        const inputs = this.form.querySelectorAll('input');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearFieldError(input));
        });
    }

    validateField(field) {
        const value = field.value.trim();
        const fieldName = field.name;
        let error = null;

        switch (field.type) {
            case 'email':
                if (!value) {
                    error = 'Email is required';
                } else if (!this.isValidEmail(value)) {
                    error = 'Please enter a valid email address';
                }
                break;

            case 'tel':
                if (!value) {
                    error = 'Phone number is required';
                } else if (!this.isValidPhone(value)) {
                    error = 'Please enter a valid phone number';
                }
                break;

            case 'password':
                if (!value) {
                    error = 'Password is required';
                } else if (value.length < 6) {
                    error = 'Password must be at least 6 characters long';
                }
                break;

            case 'text':
                if (field.name === 'full-name' && !value) {
                    error = 'Full name is required';
                } else if (field.name === 'username' && !value) {
                    error = 'Username is required';
                } else if (field.name === 'username' && value.length < 3) {
                    error = 'Username must be at least 3 characters long';
                }
                break;
        }

        if (error) {
            this.errors[fieldName] = error;
            this.showFieldError(field, error);
            return false;
        } else {
            delete this.errors[fieldName];
            this.clearFieldError(field);
            return true;
        }
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    isValidPhone(phone) {
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        return phoneRegex.test(phone.replace(/\s/g, ''));
    }

    showFieldError(field, error) {
        this.clearFieldError(field);
        field.classList.add('error');
        const errorElement = document.createElement('div');
        errorElement.className = 'field-error';
        errorElement.textContent = error;
        field.parentNode.insertBefore(errorElement, field.nextSibling);
    }

    clearFieldError(field) {
        field.classList.remove('error');
        const errorElement = field.parentNode.querySelector('.field-error');
        if (errorElement) {
            errorElement.remove();
        }
    }

    handleSubmit(e) {
        e.preventDefault();
        const inputs = this.form.querySelectorAll('input');
        let isValid = true;

        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isValid = false;
            }
        });

        if (isValid) {
            this.showSuccess();
            // In a real app, you would submit the form data here
            console.log('Form submitted successfully');
        }
    }

    showSuccess() {
        const successMessage = document.createElement('div');
        successMessage.className = 'success-message';
        successMessage.textContent = 'Form submitted successfully!';
        this.form.appendChild(successMessage);

        setTimeout(() => {
            successMessage.remove();
            this.form.reset();
        }, 3000);
    }
}

// Initialize form validation for contact forms
document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.querySelector('.contact-us form');
    if (contactForm) {
        new FormValidator(contactForm);
    }

    const signupForm = document.querySelector('form');
    if (signupForm && signupForm.querySelector('input[type="email"]') && signupForm.querySelector('input[type="password"]')) {
        new FormValidator(signupForm);
    }
});
