// Authentication functionality for CycleShare
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        this.checkAuthState();
        this.setupEventListeners();
        this.setupFormValidation();
        this.setupPasswordStrength();
    }

    // Check if user is already logged in
    checkAuthState() {
        const savedUser = localStorage.getItem('cycleshare_user');
        const authToken = localStorage.getItem('cycleshare_token');
        
        if (savedUser && authToken) {
            this.currentUser = JSON.parse(savedUser);
            this.updateUIForLoggedInUser();
        }
    }

    setupEventListeners() {
        // Login form submission
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', this.handleLogin.bind(this));
        }

        // Signup form submission
        const signupForm = document.getElementById('signupForm');
        if (signupForm) {
            signupForm.addEventListener('submit', this.handleSignup.bind(this));
        }

        // Social login buttons
        const socialButtons = document.querySelectorAll('.btn-social');
        socialButtons.forEach(button => {
            button.addEventListener('click', this.handleSocialLogin.bind(this));
        });

        // Password visibility toggle
        const togglePasswordBtns = document.querySelectorAll('.toggle-password');
        togglePasswordBtns.forEach(btn => {
            btn.addEventListener('click', this.togglePasswordVisibility.bind(this));
        });

        // Real-time form validation
        const formInputs = document.querySelectorAll('input[required]');
        formInputs.forEach(input => {
            input.addEventListener('blur', this.validateField.bind(this));
            input.addEventListener('input', this.clearFieldError.bind(this));
        });

        // Plan selection effects
        const planSelect = document.getElementById('plan');
        if (planSelect) {
            planSelect.addEventListener('change', this.handlePlanChange.bind(this));
        }
    }

    setupFormValidation() {
        // Add real-time email validation
        const emailInputs = document.querySelectorAll('input[type="email"]');
        emailInputs.forEach(input => {
            input.addEventListener('input', this.validateEmail.bind(this));
        });

        // Add password confirmation validation
        const passwordInput = document.getElementById('password');
        const confirmPasswordInput = document.getElementById('confirmPassword');
        
        if (passwordInput && confirmPasswordInput) {
            confirmPasswordInput.addEventListener('input', () => {
                this.validatePasswordMatch(passwordInput, confirmPasswordInput);
            });
        }
    }

    setupPasswordStrength() {
        const passwordInput = document.getElementById('password');
        if (passwordInput) {
            passwordInput.addEventListener('input', this.updatePasswordStrength.bind(this));
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const email = formData.get('email');
        const password = formData.get('password');
        const rememberMe = formData.get('remember') === 'on';

        // Validate form
        if (!this.validateLoginForm(email, password)) {
            return;
        }

        // Show loading state
        this.showLoading('Signing in...');

        try {
            // Simulate API call - in real app, this would be a fetch request
            await this.simulateLoginAPI(email, password);
            
            // Create user object
            const user = {
                id: this.generateId(),
                email: email,
                name: email.split('@')[0],
                firstName: 'User',
                lastName: 'Demo',
                plan: 'payg',
                joinDate: new Date().toISOString(),
                avatar: 'images/avatars/default-avatar.jpg'
            };

            // Save to localStorage
            localStorage.setItem('cycleshare_user', JSON.stringify(user));
            localStorage.setItem('cycleshare_token', this.generateToken());
            if (rememberMe) {
                localStorage.setItem('cycleshare_remember', 'true');
            }

            this.currentUser = user;
            
            // Show success message
            this.showNotification('Login successful! Redirecting...', 'success');
            
            // Redirect to dashboard after delay
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);

        } catch (error) {
            this.hideLoading();
            this.showNotification(error.message, 'error');
        }
    }

    async handleSignup(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const userData = {
            firstName: formData.get('firstName'),
            lastName: formData.get('lastName'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            password: formData.get('password'),
            confirmPassword: formData.get('confirmPassword'),
            plan: formData.get('plan'),
            acceptTerms: formData.get('terms') === 'on',
            newsletter: formData.get('newsletter') === 'on'
        };

        // Validate form
        if (!this.validateSignupForm(userData)) {
            return;
        }

        // Show loading state
        this.showLoading('Creating your account...');

        try {
            // Simulate API call
            await this.simulateSignupAPI(userData);
            
            // Create user object
            const user = {
                id: this.generateId(),
                email: userData.email,
                name: `${userData.firstName} ${userData.lastName}`,
                firstName: userData.firstName,
                lastName: userData.lastName,
                phone: userData.phone,
                plan: userData.plan,
                joinDate: new Date().toISOString(),
                avatar: 'images/avatars/default-avatar.jpg',
                preferences: {
                    newsletter: userData.newsletter
                }
            };

            // Save to localStorage
            localStorage.setItem('cycleshare_user', JSON.stringify(user));
            localStorage.setItem('cycleshare_token', this.generateToken());
            this.currentUser = user;
            
            // Show success message
            this.showNotification('Account created successfully! Welcome to CycleShare!', 'success');
            
            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 2000);

        } catch (error) {
            this.hideLoading();
            this.showNotification(error.message, 'error');
        }
    }

    async handleSocialLogin(e) {
        e.preventDefault();
        const provider = e.currentTarget.classList.contains('btn-google') ? 'google' :
                        e.currentTarget.classList.contains('btn-apple') ? 'apple' : 'facebook';

        this.showLoading(`Connecting with ${provider}...`);

        // Simulate social login - in real app, this would use OAuth
        try {
            await this.simulateSocialLogin(provider);
            
            const user = {
                id: this.generateId(),
                email: `user_${this.generateId()}@example.com`,
                name: `${provider.charAt(0).toUpperCase() + provider.slice(1)} User`,
                firstName: 'Social',
                lastName: 'User',
                plan: 'payg',
                joinDate: new Date().toISOString(),
                avatar: `images/avatars/${provider}-user.jpg`,
                socialLogin: true,
                provider: provider
            };

            localStorage.setItem('cycleshare_user', JSON.stringify(user));
            localStorage.setItem('cycleshare_token', this.generateToken());
            this.currentUser = user;

            this.showNotification(`Signed in with ${provider}!`, 'success');
            
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);

        } catch (error) {
            this.hideLoading();
            this.showNotification(`Failed to sign in with ${provider}`, 'error');
        }
    }

    // Form validation methods
    validateLoginForm(email, password) {
        if (!email || !password) {
            this.showNotification('Please fill in all required fields', 'error');
            return false;
        }

        if (!this.isValidEmail(email)) {
            this.showNotification('Please enter a valid email address', 'error');
            return false;
        }

        return true;
    }

    validateSignupForm(userData) {
        // Check required fields
        if (!userData.firstName || !userData.lastName || !userData.email || !userData.password) {
            this.showNotification('Please fill in all required fields', 'error');
            return false;
        }

        // Validate email
        if (!this.isValidEmail(userData.email)) {
            this.showNotification('Please enter a valid email address', 'error');
            return false;
        }

        // Validate password strength
        if (!this.isStrongPassword(userData.password)) {
            this.showNotification('Password must be at least 8 characters with uppercase, lowercase, and numbers', 'error');
            return false;
        }

        // Check password match
        if (userData.password !== userData.confirmPassword) {
            this.showNotification('Passwords do not match', 'error');
            return false;
        }

        // Check terms acceptance
        if (!userData.acceptTerms) {
            this.showNotification('Please accept the terms and conditions', 'error');
            return false;
        }

        return true;
    }

    validateField(e) {
        const field = e.target;
        const value = field.value.trim();
        
        if (field.hasAttribute('required') && !value) {
            this.showFieldError(field, 'This field is required');
            return false;
        }

        if (field.type === 'email' && value && !this.isValidEmail(value)) {
            this.showFieldError(field, 'Please enter a valid email address');
            return false;
        }

        this.clearFieldError(field);
        return true;
    }

    validateEmail(e) {
        const field = e.target;
        const value = field.value.trim();
        
        if (value && !this.isValidEmail(value)) {
            this.showFieldError(field, 'Please enter a valid email address');
        } else {
            this.clearFieldError(field);
        }
    }

    validatePasswordMatch(passwordInput, confirmInput) {
        if (confirmInput.value && passwordInput.value !== confirmInput.value) {
            this.showFieldError(confirmInput, 'Passwords do not match');
        } else {
            this.clearFieldError(confirmInput);
        }
    }

    updatePasswordStrength(e) {
        const password = e.target.value;
        const strengthBar = document.querySelector('.strength-bar');
        const strengthText = document.querySelector('.strength-text');
        
        if (!strengthBar || !strengthText) return;

        const strength = this.calculatePasswordStrength(password);
        
        // Update visual indicator
        strengthBar.style.width = `${strength.percentage}%`;
        strengthBar.style.background = strength.color;
        strengthText.textContent = strength.text;
        strengthText.style.color = strength.color;
    }

    // Utility methods
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    isStrongPassword(password) {
        const minLength = 8;
        const hasUpperCase = /[A-Z]/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasNumbers = /\d/.test(password);
        
        return password.length >= minLength && hasUpperCase && hasLowerCase && hasNumbers;
    }

    calculatePasswordStrength(password) {
        let score = 0;
        
        if (password.length >= 8) score += 25;
        if (password.length >= 12) score += 15;
        if (/[A-Z]/.test(password)) score += 20;
        if (/[a-z]/.test(password)) score += 20;
        if (/\d/.test(password)) score += 20;
        if (/[^A-Za-z0-9]/.test(password)) score += 20;

        if (score >= 80) {
            return { percentage: 100, color: '#00b894', text: 'Strong password' };
        } else if (score >= 60) {
            return { percentage: 75, color: '#fdcb6e', text: 'Good password' };
        } else if (score >= 40) {
            return { percentage: 50, color: '#e17055', text: 'Fair password' };
        } else {
            return { percentage: 25, color: '#e74c3c', text: 'Weak password' };
        }
    }

    togglePasswordVisibility(e) {
        const button = e.currentTarget;
        const input = button.previousElementSibling;
        const icon = button.querySelector('i');
        
        if (input.type === 'password') {
            input.type = 'text';
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        } else {
            input.type = 'password';
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    }

    handlePlanChange(e) {
        const selectedPlan = e.target.value;
        const planCards = document.querySelectorAll('.plan-card');
        
        // Remove highlight from all cards
        planCards.forEach(card => {
            card.classList.remove('selected');
        });
        
        // Highlight corresponding card if exists
        const correspondingCard = document.querySelector(`[data-plan="${selectedPlan}"]`);
        if (correspondingCard) {
            correspondingCard.classList.add('selected');
        }
    }

    // UI helper methods
    showLoading(message = 'Processing...') {
        // Remove existing loader if any
        this.hideLoading();
        
        const overlay = document.createElement('div');
        overlay.className = 'loading-overlay';
        overlay.innerHTML = `
            <div class="loading-spinner">
                <div class="spinner"></div>
                <p>${message}</p>
            </div>
        `;
        document.body.appendChild(overlay);
        
        // Prevent body scroll
        document.body.style.overflow = 'hidden';
    }

    hideLoading() {
        const overlay = document.querySelector('.loading-overlay');
        if (overlay) {
            overlay.remove();
        }
        document.body.style.overflow = '';
    }

    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            info: 'fa-info-circle',
            warning: 'fa-exclamation-triangle'
        };

        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas ${icons[type] || icons.info}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close">
                <i class="fas fa-times"></i>
            </button>
        `;

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => notification.classList.add('show'), 100);

        // Auto remove after 5 seconds
        const autoRemove = setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 5000);

        // Close button
        notification.querySelector('.notification-close').addEventListener('click', () => {
            clearTimeout(autoRemove);
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        });
    }

    showFieldError(field, message) {
        this.clearFieldError(field);
        
        field.classList.add('error');
        
        const errorElement = document.createElement('div');
        errorElement.className = 'field-error';
        errorElement.textContent = message;
        
        field.parentNode.appendChild(errorElement);
    }

    clearFieldError(field) {
        field.classList.remove('error');
        const existingError = field.parentNode.querySelector('.field-error');
        if (existingError) {
            existingError.remove();
        }
    }

    updateUIForLoggedInUser() {
        // Update navigation
        const navLinks = document.querySelector('.nav-menu');
        if (navLinks && this.currentUser) {
            const loginLink = navLinks.querySelector('a[href="login.html"]');
            const signupLink = navLinks.querySelector('a.nav-btn');
            
            if (loginLink && signupLink) {
                loginLink.textContent = 'Dashboard';
                loginLink.href = 'dashboard.html';
                signupLink.textContent = `Hi, ${this.currentUser.firstName}`;
                signupLink.href = 'dashboard.html';
                signupLink.classList.remove('nav-btn');
                signupLink.classList.add('nav-link');
            }
        }
    }

    // Logout functionality
    logout() {
        localStorage.removeItem('cycleshare_user');
        localStorage.removeItem('cycleshare_token');
        this.currentUser = null;
        
        this.showNotification('Logged out successfully', 'success');
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    }

    // Mock API methods (replace with real API calls)
    simulateLoginAPI(email, password) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Mock validation - in real app, this would be server-side
                const testUsers = [
                    { email: 'demo@cycleshare.com', password: 'Demo123!' },
                    { email: 'test@example.com', password: 'Test123!' }
                ];

                const validUser = testUsers.find(user => 
                    user.email === email && user.password === password
                );

                if (validUser) {
                    resolve({ success: true, user: validUser });
                } else {
                    reject(new Error('Invalid email or password'));
                }
            }, 1500);
        });
    }

    simulateSignupAPI(userData) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Check if email already exists (mock)
                const existingUsers = JSON.parse(localStorage.getItem('cycleshare_users') || '[]');
                const emailExists = existingUsers.some(user => user.email === userData.email);
                
                if (emailExists) {
                    reject(new Error('Email already registered'));
                } else {
                    // Save to mock database
                    existingUsers.push({
                        id: this.generateId(),
                        ...userData,
                        createdAt: new Date().toISOString()
                    });
                    localStorage.setItem('cycleshare_users', JSON.stringify(existingUsers));
                    
                    resolve({ success: true, user: userData });
                }
            }, 2000);
        });
    }

    simulateSocialLogin(provider) {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({ success: true, provider });
            }, 2000);
        });
    }

    generateId() {
        return 'user_' + Math.random().toString(36).substr(2, 9);
    }

    generateToken() {
        return 'token_' + Math.random().toString(36).substr(2) + Math.random().toString(36).substr(2);
    }
}

// Initialize auth manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.authManager = new AuthManager();
    
    // Add logout functionality if on dashboard
    const logoutButtons = document.querySelectorAll('.logout');
    logoutButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            window.authManager.logout();
        });
    });
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthManager;
}