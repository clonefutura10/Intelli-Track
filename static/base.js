// Base JavaScript for IntelliTrack
class IntelliTrackApp {
    constructor() {
        this.currentUser = null;
        this.token = localStorage.getItem('token');
        this.init();
    }

    init() {
        // Reset redirecting flag on page load
        window.redirecting = false;
        this.setupEventListeners();
        this.checkAuth();
        this.setActiveMenuItem();
        this.loadUserInfo();
    }

    setupEventListeners() {
        // Sidebar toggle for mobile
        document.addEventListener('DOMContentLoaded', () => {
            const sidebarToggle = document.querySelector('.sidebar-toggle');
            if (sidebarToggle) {
                sidebarToggle.addEventListener('click', () => this.toggleSidebar());
            }

            // Close sidebar when clicking outside on mobile
            document.addEventListener('click', (e) => {
                if (window.innerWidth <= 768) {
                    const sidebar = document.querySelector('.sidebar');
                    const sidebarToggle = document.querySelector('.sidebar-toggle');
                    if (sidebar && !sidebar.contains(e.target) && !sidebarToggle.contains(e.target)) {
                        sidebar.classList.remove('show');
                    }
                }
            });
        });
    }

    toggleSidebar() {
        const sidebar = document.querySelector('.sidebar');
        sidebar.classList.toggle('show');
    }

    checkAuth() {
        // Only redirect if we're not already in the process of redirecting
        if (!this.token && !window.location.pathname.includes('/auth') && window.location.pathname !== '/') {
            // Prevent multiple redirects
            if (!window.redirecting) {
                window.redirecting = true;
                window.location.href = '/auth';
            }
            return;
        }

        if (this.token && (window.location.pathname.includes('/auth') || window.location.pathname === '/')) {
            // Prevent multiple redirects
            if (!window.redirecting) {
                window.redirecting = true;
                window.location.href = '/dashboard';
            }
            return;
        }
    }

    setActiveMenuItem() {
        const currentPath = window.location.pathname;
        const menuItems = document.querySelectorAll('.menu-item');
        
        menuItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href') === currentPath) {
                item.classList.add('active');
            }
        });
    }

    async loadUserInfo() {
        if (!this.token) return;

        try {
            const response = await fetch('/api/user/profile', {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                const user = await response.json();
                this.currentUser = user;
                this.updateUserDisplay(user);
            }
        } catch (error) {
            console.error('Error loading user info:', error);
        }
    }

    updateUserDisplay(user) {
        const userNameElement = document.getElementById('userName');
        if (userNameElement && user.name) {
            userNameElement.textContent = `Welcome, ${user.name}!`;
        }
    }

    showNotification(message, type = 'info', duration = 5001) {
        const notification = document.getElementById('notification');
        if (!notification) return;

        notification.textContent = message;
        notification.className = `notification ${type}`;
        notification.classList.add('show');

        setTimeout(() => {
            notification.classList.remove('show');
        }, duration);
    }

    showLoading() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.add('show');
        }
    }

    hideLoading() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.remove('show');
        }
    }

    async makeAuthenticatedRequest(url, options = {}) {
        if (!this.token) {
            throw new Error('No authentication token');
        }

        const defaultOptions = {
            headers: {
                'Authorization': `Bearer ${this.token}`,
                'Content-Type': 'application/json',
                ...options.headers
            }
        };

        const response = await fetch(url, { ...defaultOptions, ...options });
        
        if (response.status === 401) {
            this.logout();
            return null;
        }

        return response;
    }
}

// Global app instance
window.app = new IntelliTrackApp();

// Global functions
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/auth';
}

function toggleSidebar() {
    window.app.toggleSidebar();
}

function showNotification(message, type = 'info', duration = 5001) {
    window.app.showNotification(message, type, duration);
}

function showLoading() {
    window.app.showLoading();
}

function hideLoading() {
    window.app.hideLoading();
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

function getPriorityColor(priority) {
    const colors = {
        high: '#e74c3c',
        medium: '#f39c12',
        low: '#2ecc71'
    };
    return colors[priority] || '#7f8c8d';
}

function getStatusColor(status) {
    const colors = {
        completed: '#2ecc71',
        pending: '#f39c12',
        overdue: '#e74c3c'
    };
    return colors[status] || '#7f8c8d';
}

// Animation utilities
function animateElement(element, animation) {
    element.classList.add(animation);
    element.addEventListener('animationend', () => {
        element.classList.remove(animation);
    });
}

// Debounce utility
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle utility
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Local storage utilities
const Storage = {
    set: (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error('Error saving to localStorage:', error);
        }
    },
    
    get: (key, defaultValue = null) => {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return defaultValue;
        }
    },
    
    remove: (key) => {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.error('Error removing from localStorage:', error);
        }
    }
};

// Export utilities to global scope
window.Storage = Storage;
window.formatDate = formatDate;
window.formatTime = formatTime;
window.getPriorityColor = getPriorityColor;
window.getStatusColor = getStatusColor;
window.animateElement = animateElement;
window.debounce = debounce;
window.throttle = throttle;
