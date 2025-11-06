// Supabase authentication functionality
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const supabaseUrl = 'https://obufsxenoybelsxtxsoo.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9idWZzeGVub3liZWxzeHR4c29vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE5NTA3ODEsImV4cCI6MjA3NzUyNjc4MX0.3uvKnuX11-iMiBoOpfhbwYnT682GoFPm1qEibea0laI';
const supabase = createClient(supabaseUrl, supabaseKey);

class AuthManager {
    constructor() {
        this.currentUser = null;
        this.supabase = supabase;
        this.init();
    }

    init() {
        this.checkLoggedIn();
        this.setupEventListeners();
        // Load profile if on profile page
        if (window.location.pathname.includes('profile.html')) {
            this.loadProfile();
        }
    }

    setupEventListeners() {
        // Signup form
        const signupForm = document.querySelector('#signup-form');
        if (signupForm) {
            signupForm.addEventListener('submit', (e) => this.handleSignup(e));
        }

        // Login form
        const loginForm = document.querySelector('#login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Reset password form
        const resetForm = document.querySelector('#reset-form');
        if (resetForm) {
            resetForm.addEventListener('submit', (e) => this.handlePasswordReset(e));
        }

        // Profile form
        const profileForm = document.querySelector('#profile-form');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => this.handleProfileUpdate(e));
        }

        // Logout button
        const logoutBtn = document.querySelector('#logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }
    }

    async handleSignup(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const userData = {
            username: formData.get('username'),
            email: formData.get('email'),
            password: formData.get('password'),
            phonenumber: formData.get('phonenumber')
        };

        // Basic validation
        if (!userData.username || !userData.email || !userData.password) {
            this.showMessage('Please fill in all required fields', 'error');
            return;
        }

        if (userData.password.length < 6) {
            this.showMessage('Password must be at least 6 characters', 'error');
            return;
        }

        try {
            this.showMessage('Creating account...', 'info');

            // Sign up with Supabase
            const { data, error } = await this.supabase.auth.signUp({
                email: userData.email,
                password: userData.password,
                options: {
                    data: {
                        username: userData.username,
                        phonenumber: userData.phonenumber
                    }
                }
            });

            if (error) {
                this.showMessage(error.message, 'error');
                return;
            }

            if (data.user) {
                // Store additional user data in profiles table
                const { error: profileError } = await this.supabase
                    .from('profiles')
                    .insert([
                        {
                            id: data.user.id,
                            username: userData.username,
                            email: userData.email,
                            phonenumber: userData.phonenumber,
                            created_at: new Date().toISOString()
                        }
                    ]);

                if (profileError) {
                    console.error('Profile creation error:', profileError);
                }

                this.showMessage('Account created successfully! Please check your email to confirm your account.', 'success');
                setTimeout(() => {
                    window.location.href = 'logs.html';
                }, 3000);
            }
        } catch (error) {
            console.error('Signup error:', error);
            this.showMessage('An error occurred during signup. Please try again.', 'error');
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const loginData = {
            email: formData.get('email'),
            password: formData.get('password')
        };

        try {
            this.showMessage('Logging in...', 'info');

            const { data, error } = await this.supabase.auth.signInWithPassword({
                email: loginData.email,
                password: loginData.password
            });

            if (error) {
                this.showMessage(error.message, 'error');
                return;
            }

            if (data.user) {
                this.currentUser = data.user;
                localStorage.setItem('damishades_current_user', JSON.stringify(data.user));
                this.showMessage('Login successful!', 'success');
                setTimeout(() => {
                    window.location.href = 'index2.html';
                }, 1500);
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showMessage('An error occurred during login. Please try again.', 'error');
        }
    }

    async handlePasswordReset(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const email = formData.get('email');

        if (!email) {
            this.showMessage('Please enter your email address', 'error');
            return;
        }

        try {
            this.showMessage('Sending reset link...', 'info');

            const { error } = await this.supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/reset-password.html`
            });

            if (error) {
                this.showMessage(error.message, 'error');
                return;
            }

            this.showMessage('Password reset link sent! Check your email.', 'success');
        } catch (error) {
            console.error('Password reset error:', error);
            this.showMessage('An error occurred. Please try again.', 'error');
        }
    }

    async handleProfileUpdate(e) {
        e.preventDefault();
        if (!this.currentUser) {
            this.showMessage('Please log in to update your profile', 'error');
            return;
        }

        const formData = new FormData(e.target);
        const profileData = {
            username: formData.get('username'),
            email: formData.get('email'),
            phonenumber: formData.get('phonenumber')
        };

        try {
            this.showMessage('Updating profile...', 'info');

            // Update auth metadata
            const { error: authError } = await this.supabase.auth.updateUser({
                email: profileData.email,
                data: {
                    username: profileData.username,
                    phonenumber: profileData.phonenumber
                }
            });

            if (authError) {
                this.showMessage(authError.message, 'error');
                return;
            }

            // Update profiles table
            const { error: profileError } = await this.supabase
                .from('profiles')
                .update({
                    username: profileData.username,
                    email: profileData.email,
                    phonenumber: profileData.phonenumber
                })
                .eq('id', this.currentUser.id);

            if (profileError) {
                console.error('Profile update error:', profileError);
                this.showMessage('Profile updated, but some data may not have saved.', 'warning');
                return;
            }

            this.showMessage('Profile updated successfully!', 'success');
        } catch (error) {
            console.error('Profile update error:', error);
            this.showMessage('An error occurred while updating your profile.', 'error');
        }
    }

    async loadProfile() {
        if (!this.currentUser) return;

        try {
            const { data, error } = await this.supabase
                .from('profiles')
                .select('*')
                .eq('id', this.currentUser.id)
                .single();

            if (error) {
                console.error('Load profile error:', error);
                return;
            }

            if (data) {
                document.getElementById('username').value = data.username || '';
                document.getElementById('mail').value = data.email || '';
                document.getElementById('number').value = data.phonenumber || '';
            }
        } catch (error) {
            console.error('Load profile error:', error);
        }
    }

    async logout() {
        try {
            const { error } = await this.supabase.auth.signOut();
            if (error) {
                console.error('Logout error:', error);
            }
        } catch (error) {
            console.error('Logout error:', error);
        }

        this.currentUser = null;
        localStorage.removeItem('damishades_current_user');
        window.location.href = 'index2.html';
    }

    async checkLoggedIn() {
        try {
            const { data: { user } } = await this.supabase.auth.getUser();
            if (user) {
                this.currentUser = user;
                localStorage.setItem('damishades_current_user', JSON.stringify(user));
                this.updateUIForLoggedInUser();
            }
        } catch (error) {
            console.error('Check logged in error:', error);
        }
    }

    updateUIForLoggedInUser() {
        // Update navigation to show logout and profile
        const navLinks = document.querySelector('.nav-links');
        if (navLinks && this.currentUser) {
            const loginLink = navLinks.querySelector('#login-link');
            const profileLink = navLinks.querySelector('#profile-link');
            if (loginLink) {
                loginLink.textContent = 'LOGOUT';
                loginLink.href = '#';
                loginLink.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.logout();
                });
            }
            if (profileLink) {
                profileLink.style.display = 'inline-block';
            }
        }
    }

    showMessage(message, type) {
        const messageDiv = document.getElementById('auth-message');
        if (messageDiv) {
            messageDiv.className = `auth-message ${type}`;
            messageDiv.textContent = message;
            messageDiv.style.display = 'block';

            setTimeout(() => {
                messageDiv.style.display = 'none';
            }, 5000);
        }
    }
}

// Initialize auth manager
const authManager = new AuthManager();

// Make auth manager globally available
window.AuthManager = AuthManager;
window.authManager = authManager;
