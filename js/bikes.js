// Bike catalog functionality
class BikeCatalog {
    constructor() {
        this.bikes = [];
        this.filteredBikes = [];
        this.currentPage = 1;
        this.bikesPerPage = 6;
        this.init();
    }

    init() {
        this.loadBikes();
        this.setupEventListeners();
        this.renderBikes();
    }

    loadBikes() {
        // Mock bike data - in a real app, this would come from an API
        this.bikes = [
            {
                id: 1,
                name: "Electric Pro",
                type: "electric",
                price: 4.99,
                image: "images/bikes/electric-pro.jpg",
                features: ["45 km range", "25 km/h", "Fast charging"],
                battery: 85,
                available: true
            },
            {
                id: 2,
                name: "Classic Comfort",
                type: "classic",
                price: 2.99,
                image: "images/bikes/classic-comfort.jpg",
                features: ["7-speed", "Lightweight", "Comfort saddle"],
                available: true
            },
            {
                id: 3,
                name: "Mountain Explorer",
                type: "mountain",
                price: 3.99,
                image: "images/bikes/mountain-explorer.jpg",
                features: ["21-speed", "Shock absorption", "All-terrain"],
                available: true
            },
            {
                id: 4,
                name: "Electric Lite",
                type: "electric",
                price: 3.99,
                image: "images/bikes/electric-lite.jpg",
                features: ["35 km range", "20 km/h", "Eco mode"],
                battery: 90,
                available: true
            },
            {
                id: 5,
                name: "Urban Cruiser",
                type: "classic",
                price: 2.49,
                image: "images/bikes/urban-cruiser.jpg",
                features: ["3-speed", "Basket included", "Upright position"],
                available: false
            },
            {
                id: 6,
                name: "Trail Blazer",
                type: "mountain",
                price: 4.49,
                image: "images/bikes/trail-blazer.jpg",
                features: ["27.5\" wheels", "Disc brakes", "Suspension fork"],
                available: true
            }
        ];
        this.filteredBikes = [...this.bikes];
    }

    setupEventListeners() {
        // Search functionality
        const searchInput = document.querySelector('.search-box input');
        if (searchInput) {
            searchInput.addEventListener('input', this.handleSearch.bind(this));
        }

        // Filter functionality
        const filterSelects = document.querySelectorAll('.filter-select');
        filterSelects.forEach(select => {
            select.addEventListener('change', this.handleFilter.bind(this));
        });

        // Load more button
        const loadMoreBtn = document.getElementById('loadMore');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', this.loadMore.bind(this));
        }
    }

    handleSearch(e) {
        const searchTerm = e.target.value.toLowerCase();
        this.filterBikes(searchTerm);
    }

    handleFilter() {
        this.filterBikes();
    }

    filterBikes(searchTerm = '') {
        const categoryFilter = document.querySelector('.filter-select:nth-child(1)').value;
        const locationFilter = document.querySelector('.filter-select:nth-child(2)').value;
        const sortFilter = document.querySelector('.filter-select:nth-child(3)').value;

        this.filteredBikes = this.bikes.filter(bike => {
            const matchesSearch = bike.name.toLowerCase().includes(searchTerm) ||
                                bike.features.some(feature => feature.toLowerCase().includes(searchTerm));
            
            const matchesCategory = !categoryFilter || bike.type === categoryFilter;
            const matchesLocation = !locationFilter; // In real app, check bike location
            
            return matchesSearch && matchesCategory && matchesLocation;
        });

        // Sort bikes
        if (sortFilter === 'price') {
            this.filteredBikes.sort((a, b) => a.price - b.price);
        } else if (sortFilter === 'rating') {
            // In real app, sort by actual ratings
            this.filteredBikes.sort(() => Math.random() - 0.5);
        } else if (sortFilter === 'popular') {
            // In real app, sort by popularity
            this.filteredBikes.sort(() => Math.random() - 0.5);
        }

        this.currentPage = 1;
        this.renderBikes();
    }

    renderBikes() {
        const bikeGrid = document.getElementById('bikeGrid');
        if (!bikeGrid) return;

        const startIndex = (this.currentPage - 1) * this.bikesPerPage;
        const endIndex = startIndex + this.bikesPerPage;
        const bikesToShow = this.filteredBikes.slice(0, endIndex);

        bikeGrid.innerHTML = bikesToShow.map(bike => this.createBikeCard(bike)).join('');

        // Show/hide load more button
        const loadMoreBtn = document.getElementById('loadMore');
        if (loadMoreBtn) {
            loadMoreBtn.style.display = endIndex >= this.filteredBikes.length ? 'none' : 'block';
        }
    }

    createBikeCard(bike) {
        return `
            <div class="bike-card" data-bike-id="${bike.id}">
                <img src="${bike.image}" alt="${bike.name}" class="bike-image">
                <div class="bike-info">
                    <div class="bike-header">
                        <h3 class="bike-name">${bike.name}</h3>
                        <div class="bike-price">$${bike.price}<small>/hour</small></div>
                    </div>
                    <span class="bike-type ${bike.type}">${bike.type.charAt(0).toUpperCase() + bike.type.slice(1)}</span>
                    <div class="bike-features">
                        ${bike.features.map(feature => `
                            <div class="bike-feature">
                                <i class="fas fa-check"></i>
                                <span>${feature}</span>
                            </div>
                        `).join('')}
                    </div>
                    ${bike.battery ? `
                        <div class="bike-battery">
                            <div class="battery-level">
                                <div class="battery-fill" style="width: ${bike.battery}%"></div>
                            </div>
                            <span>${bike.battery}% charged</span>
                        </div>
                    ` : ''}
                    <div class="bike-actions">
                        <button class="btn btn-primary btn-small" ${!bike.available ? 'disabled' : ''}>
                            <i class="fas fa-lock-open"></i>
                            ${bike.available ? 'Rent Now' : 'Unavailable'}
                        </button>
                        <button class="btn btn-outline btn-small">
                            <i class="fas fa-heart"></i>
                            Save
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    loadMore() {
        this.currentPage++;
        this.renderBikes();
    }
}

// Initialize bike catalog when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new BikeCatalog();
});