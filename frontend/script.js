let listings = [
    {
        id: 1,
        title: "iPhone 13 Pro",
        price: 899,
        description: "Excellent condition, comes with charger and original box",
        image: "https://via.placeholder.com/300x200?text=iPhone+13+Pro"
    },
    {
        id: 2,
        title: "Wooden Dining Table",
        price: 450,
        description: "Beautiful oak wood dining table, seats 6 people",
        image: "https://via.placeholder.com/300x200?text=Dining+Table"
    },
    {
        id: 3,
        title: "Honda Civic 2019",
        price: 15000,
        description: "Well maintained, low mileage, no accidents",
        image: "https://via.placeholder.com/300x200?text=Honda+Civic"
    },
    {
        id: 4,
        title: "Designer Handbag",
        price: 250,
        description: "Authentic designer bag, barely used",
        image: "https://via.placeholder.com/300x200?text=Handbag"
    },
    {
        id: 5,
        title: "The Great Gatsby",
        price: 15,
        description: "Classic literature, hardcover edition",
        image: "https://via.placeholder.com/300x200?text=Great+Gatsby"
    },
    {
        id: 6,
        title: "Mountain Bike",
        price: 600,
        description: "Trek brand mountain bike, perfect condition",
        image: "https://via.placeholder.com/300x200?text=Mountain+Bike"
    },
    {
        id: 7,
        title: "MacBook Pro 16\"",
        price: 1800,
        description: "2021 model, M1 Pro, 16GB RAM, 512GB SSD",
        image: "https://via.placeholder.com/300x200?text=MacBook+Pro"
    },
    {
        id: 8,
        title: "Office Chair",
        price: 180,
        description: "Ergonomic office chair with lumbar support",
        image: "https://via.placeholder.com/300x200?text=Office+Chair"
    }
];

// User listings (stored locally)
let userListings = [];

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    loadListings();
    setupEventListeners();
    loadUserListings();
});

// Setup event listeners
function setupEventListeners() {
    // Sell button
    document.getElementById('sellBtn').addEventListener('click', openSellModal);

    // Account button
    document.getElementById('accountBtn').addEventListener('click', openAccountModal);

    // Modal close buttons
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        const closeBtn = modal.querySelector('.close');
        if (closeBtn) {
            closeBtn.addEventListener('click', function() {
                modal.style.display = 'none';
            });
        }
    });

    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        modals.forEach(modal => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    });

    // Sell form submission
    const sellForm = document.getElementById('sellForm');
    if (sellForm) {
        sellForm.addEventListener('submit', handleSellFormSubmit);
    }

    // Price range input
    const priceRange = document.getElementById('priceRange');
    if (priceRange) {
        priceRange.addEventListener('input', function() {
            document.getElementById('priceValue').textContent = `$0 - $${this.value}`;
        });
    }

    // Search functionality
    const searchBtn = document.querySelector('.search-btn');
    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }

    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
}

// Load and display listings
function loadListings() {
    displayListings(listings);
}

// Display listings
function displayListings(itemsToDisplay) {
    const container = document.getElementById('listingsContainer');
    const noResults = document.getElementById('noResults');

    container.innerHTML = '';

    if (itemsToDisplay.length === 0) {
        noResults.style.display = 'block';
        return;
    }

    noResults.style.display = 'none';

    itemsToDisplay.forEach(item => {
        const card = createListingCard(item);
        container.appendChild(card);
    });
}

// Create listing card element
function createListingCard(item) {
    const card = document.createElement('div');
    card.className = 'listing-card';
    card.onclick = () => viewListingDetails(item);

    card.innerHTML = `
        <img src="${item.image}" alt="${item.title}" class="listing-image" onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'">
        <div class="listing-content">
            <h3 class="listing-title">${item.title}</h3>
            <p class="listing-description">${item.description}</p>
            <div class="listing-footer">
                <div class="listing-price">$${item.price}</div>
            </div>
        </div>
    `;

    return card;
}

// View listing details
function viewListingDetails(item) {
    alert(`
Item: ${item.title}
Price: $${item.price}
Description: ${item.description}
    `);
}

// Apply filters
function applyFilters() {
    const maxPrice = parseInt(document.getElementById('priceRange').value);

    const filtered = listings.filter(item => {
        const priceMatch = item.price <= maxPrice;
        return priceMatch;
    });

    displayListings(filtered);
}


// Reset filters
function resetFilters() {
    document.getElementById('priceRange').value = 100000;
    document.getElementById('priceValue').textContent = '$0 - $100000';
    document.getElementById('searchInput').value = '';
    displayListings(listings);
}

// Perform search
function performSearch() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const maxPrice = parseInt(document.getElementById('priceRange').value);

    if (searchTerm.trim() === '') {
        applyFilters();
        return;
    }

    const filtered = listings.filter(item => {
        const searchMatch = item.title.toLowerCase().includes(searchTerm) ||
                          item.description.toLowerCase().includes(searchTerm);
        const priceMatch = item.price <= maxPrice;

        return searchMatch && priceMatch;
    });

    displayListings(filtered);
}

// Open sell modal
function openSellModal() {
    document.getElementById('sellModal').style.display = 'block';
    document.getElementById('sellForm').reset();
}

// Open account modal
function openAccountModal() {
    document.getElementById('accountModal').style.display = 'block';
    displayUserListings();
}

// Handle sell form submission
function handleSellFormSubmit(e) {
    e.preventDefault();

    const newListing = {
        id: listings.length + userListings.length + 1,
        title: document.getElementById('itemTitle').value,
        price: parseInt(document.getElementById('itemPrice').value),
        description: document.getElementById('itemDescription').value,
        image: document.getElementById('itemImage').value || 'https://via.placeholder.com/300x200?text=No+Image'
    };

    // Add to user listings
    userListings.push(newListing);
    
    // Also add to main listings to show in feed
    listings.unshift(newListing);

    // Save to localStorage
    saveUserListings();

    // Close modal and reload
    document.getElementById('sellModal').style.display = 'none';
    document.getElementById('sellForm').reset();
    
    alert('Your listing has been posted successfully!');
    loadListings();
}

// Display user listings
function displayUserListings() {
    const container = document.getElementById('myListings');

    if (userListings.length === 0) {
        container.innerHTML = '<p>No listings yet. <a href="#" onclick="openSellModal(); return false;">Post your first item</a></p>';
        return;
    }

    container.innerHTML = '';

    userListings.forEach(item => {
        const card = createListingCard(item);
        container.appendChild(card);
    });
}

// Save user listings to localStorage
function saveUserListings() {
    localStorage.setItem('userListings', JSON.stringify(userListings));
}

// Load user listings from localStorage
function loadUserListings() {
    const saved = localStorage.getItem('userListings');
    if (saved) {
        userListings = JSON.parse(saved);
    }
}

