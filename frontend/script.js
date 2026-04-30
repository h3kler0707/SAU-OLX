const API_BASE = "http://127.0.0.1:8000";
const CURRENT_USER_ID = 2; // ⚠️ temporary until login is implemented

let listings = [];

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    fetchListings();
    setupEventListeners();
});

// ---------------- FETCH LISTINGS ---------------- //

async function fetchListings() {
    try {
        const res = await fetch(`${API_BASE}/listings`);
        listings = await res.json();
        displayListings(listings);
    } catch (err) {
        console.error("Error fetching listings:", err);
    }
}

// ---------------- EVENT LISTENERS ---------------- //

function setupEventListeners() {
    document.getElementById('sellBtn').addEventListener('click', openSellModal);
    document.getElementById('accountBtn').addEventListener('click', openAccountModal);

    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        const closeBtn = modal.querySelector('.close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => modal.style.display = 'none');
        }
    });

    window.addEventListener('click', function(e) {
        modals.forEach(modal => {
            if (e.target === modal) modal.style.display = 'none';
        });
    });

    document.getElementById('sellForm').addEventListener('submit', handleSellFormSubmit);

    const priceRange = document.getElementById('priceRange');
    priceRange.addEventListener('input', function() {
        document.getElementById('priceValue').textContent = `$0 - $${this.value}`;
    });

    document.querySelector('.search-btn').addEventListener('click', performSearch);

    document.getElementById('searchInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') performSearch();
    });
}

// ---------------- DISPLAY MAIN LISTINGS ---------------- //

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

function createListingCard(item) {
    const card = document.createElement('div');
    card.className = 'listing-card';
    card.onclick = () => viewListingDetails(item);

    card.innerHTML = `
    <img src="${item.image_url || 'https://via.placeholder.com/300x200?text=No+Image'}" class="listing-image">
    <div class="listing-content">
        <h3 class="listing-title">${item.title}</h3>
        <p class="listing-description">${item.description}</p>

        <p class="listing-email">
            ${item.user_email || 'No email'}
        </p>

        <div class="listing-footer">
            <div class="listing-price">$${item.price}</div>
        </div>
    </div>
`;

    return card;
}

function viewListingDetails(item) {
    alert(`
Item: ${item.title}
Price: $${item.price}
Description: ${item.description}
    `);
}

// ---------------- FILTERS ---------------- //

function applyFilters() {
    const maxPrice = parseInt(document.getElementById('priceRange').value);
    const filtered = listings.filter(item => item.price <= maxPrice);
    displayListings(filtered);
}

function resetFilters() {
    document.getElementById('priceRange').value = 100000;
    document.getElementById('priceValue').textContent = '$0 - $100000';
    document.getElementById('searchInput').value = '';
    displayListings(listings);
}

function performSearch() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const maxPrice = parseInt(document.getElementById('priceRange').value);

    const filtered = listings.filter(item => {
        const searchMatch =
            item.title.toLowerCase().includes(searchTerm) ||
            item.description.toLowerCase().includes(searchTerm);

        return searchMatch && item.price <= maxPrice;
    });

    displayListings(filtered);
}

// ---------------- MODALS ---------------- //

function openSellModal() {
    document.getElementById('sellModal').style.display = 'block';
    document.getElementById('sellForm').reset();
}

function openAccountModal() {
    document.getElementById('accountModal').style.display = 'block';
    displayUserListings(); // 🔥 important
}

// ---------------- MY LISTINGS ---------------- //

async function displayUserListings() {
    const container = document.getElementById('myListings');

    try {
        const res = await fetch(`${API_BASE}/my-listings/${CURRENT_USER_ID}`);
        const data = await res.json();

        if (data.length === 0) {
            container.innerHTML = '<p>No listings yet.</p>';
            return;
        }

        container.innerHTML = '';

        data.forEach(item => {
            const card = document.createElement('div');
            card.className = 'listing-card';

            card.innerHTML = `
                <img src="${item.image_url || 'https://via.placeholder.com/300x200'}">
                <h3>${item.title}</h3>
                <p>${item.description}</p>
                <strong>$${item.price}</strong>
                <button class="delete-btn" onclick="deleteListing(${item.listing_id})">
                    Unlist Item
                </button>
            `;

            container.appendChild(card);
        });

    } catch (err) {
        console.error("Error loading user listings:", err);
    }
}

// ---------------- DELETE LISTING ---------------- //

async function deleteListing(id) {
    if (!confirm("Are you sure you want to remove this item?")) return;

    try {
        const res = await fetch(`${API_BASE}/listings/${id}`, {
            method: "DELETE"
        });

        if (!res.ok) {
            throw new Error("Delete failed");
        }

        alert("Item removed");

        displayUserListings();
        fetchListings();

    } catch (err) {
        console.error("Error deleting:", err);
        alert("Error deleting item");
    }
}

// ---------------- POST LISTING ---------------- //

async function handleSellFormSubmit(e) {
    e.preventDefault();

    const newListing = {
        title: document.getElementById('itemTitle').value,
        price: parseFloat(document.getElementById('itemPrice').value),
        description: document.getElementById('itemDescription').value,
        image_url: document.getElementById('itemImage').value
    };

    try {
        const res = await fetch(`${API_BASE}/listings`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(newListing)
        });

        if (!res.ok) {
            throw new Error("Failed to create listing");
        }

        alert("Listing posted successfully!");

        document.getElementById('sellModal').style.display = 'none';

        fetchListings();

    } catch (err) {
        console.error(err);
        alert("Error posting listing");
    }
}