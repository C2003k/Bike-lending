// Dashboard functionality
class Dashboard {
    constructor() {
        this.rentalTimer = null;
        this.rentalStartTime = null;
        this.init();
    }

    init() {
        this.startRentalTimer();
        this.setupEventListeners();
        this.loadUserData();
    }

    startRentalTimer() {
        const timerElement = document.getElementById('rentalTimer');
        if (!timerElement) return;

        // Simulate ongoing rental - in real app, get from backend
        this.rentalStartTime = new Date(Date.now() - 15 * 60 * 1000); // 15 minutes ago
        
        this.rentalTimer = setInterval(() => {
            const now = new Date();
            const diff = now - this.rentalStartTime;
            const hours = Math.floor(diff / 3600000);
            const minutes = Math.floor((diff % 3600000) / 60000);
            const seconds = Math.floor((diff % 60000) / 1000);
            
            timerElement.textContent = 
                `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }

    setupEventListeners() {
        // End ride button
        const endRideBtn = document.querySelector('.rental-actions .btn-primary');
        if (endRideBtn) {
            endRideBtn.addEventListener('click', this.endRide.bind(this));
        }

        // Reserve bike buttons
        const reserveBtns = document.querySelectorAll('.location-card .btn');
        reserveBtns.forEach(btn => {
            btn.addEventListener('click', this.reserveBike.bind(this));
        });

        // User dropdown
        const userMenu = document.querySelector('.user-menu');
        if (userMenu) {
            userMenu.addEventListener('click', this.toggleUserDropdown.bind(this));
        }
    }

    endRide() {
        if (confirm('Are you sure you want to end this ride?')) {
            clearInterval(this.rentalTimer);
            
            // Show success message
            this.showNotification('Ride ended successfully!', 'success');
            
            // Update UI
            const rentalCard = document.querySelector('.active-rental');
            if (rentalCard) {
                rentalCard.innerHTML = `
                    <div class="no-active-rental">
                        <i class="fas fa-bicycle"></i>
                        <h3>No Active Rental</h3>
                        <p>Ready for your next adventure?</p>
                        <a href="bikes.html" class="btn btn-primary">Find a Bike</a>
                    </div>
                `;
            }
        }
    }

    reserveBike(e) {
        const stationName = e.target.closest('.location-card').querySelector('h3').textContent;
        this.showNotification(`Bike reserved at ${stationName}!`, 'success');
        
        // Update button state
        e.target.textContent = 'Reserved';
        e.target.disabled = true;
        e.target.classList.remove('btn-outline');
        e.target.classList.add('btn-secondary');
    }

    toggleUserDropdown(e) {
        e.stopPropagation();
        const dropdown = document.querySelector('.user-dropdown');
        dropdown.classList.toggle('active');
    }

    loadUserData() {
        // In a real app, this would fetch user data from an API
        const userData = {
            name: "John Doe",
            email: "john.doe@example.com",
            memberSince: "2024-01-15",
            plan: "Monthly Pro"
        };

        // Update user info in the dashboard
        const userNameElements = document.querySelectorAll('.user-name, .dashboard-welcome h1');
        userNameElements.forEach(el => {
            if (el.classList.contains('user-name')) {
                el.textContent = userData.name;
            } else {
                el.textContent = `Welcome back, ${userData.name.split(' ')[0]}!`;
            }
        });
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close">
                <i class="fas fa-times"></i>
            </button>
        `;

        // Add to page
        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => notification.classList.add('show'), 100);

        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 5000);

        // Close button
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        });
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new Dashboard();
});

// Close user dropdown when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.user-menu')) {
        const dropdown = document.querySelector('.user-dropdown');
        if (dropdown) {
            dropdown.classList.remove('active');
        }
    }
});