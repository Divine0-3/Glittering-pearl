// Global remove functions
function removeImage() {
    document.getElementById('image-upload').value = '';
    document.getElementById('image').value = '';
    document.getElementById('image-preview').innerHTML = '';
}

function removeOfferImage() {
    document.getElementById('offer-image-upload').value = '';
    document.getElementById('offerImage').value = '';
    document.getElementById('offer-image-preview').innerHTML = '';
}

function removeOccasionImage() {
    document.getElementById('occasion-image-upload').value = '';
    document.getElementById('occasionImage').value = '';
    document.getElementById('occasion-image-preview').innerHTML = '';
}

// Global editing state for occasions (null when creating a new occasion)
var editingOccasionId = null;
var editingProductId = null;
var editingOfferId = null;
var editingCategoryId = null;

document.addEventListener('DOMContentLoaded', () => {
    const addProductForm = document.getElementById('addProductForm');
    const addCategoryForm = document.getElementById('addCategoryForm');
    const addOfferForm = document.getElementById('addOfferForm');
    const addOccasionForm = document.getElementById('addOccasionForm');
    const productsList = document.getElementById('productsList');
    const categoriesList = document.getElementById('categoriesList');
    const offersList = document.getElementById('offersList');
    const occasionsList = document.getElementById('occasionsList');
    const hasDiscountCheckbox = document.getElementById('hasDiscount');
    const discountInput = document.getElementById('discountInput');

    // Load initial data
    loadProducts();
    loadCategories();
    loadOffers();
    loadOccasions();

    // Toggle discount input visibility
    hasDiscountCheckbox.addEventListener('change', () => {
        discountInput.style.display = hasDiscountCheckbox.checked ? 'block' : 'none';
        const discountPercentageInput = document.getElementById('discountPercentage');
        discountPercentageInput.required = hasDiscountCheckbox.checked;
    });

    // Handle product image selection
    const imageUpload = document.getElementById('image-upload');
    if (imageUpload) {
        imageUpload.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (!file) return;

            // Create a preview using FileReader
            const reader = new FileReader();
            reader.onload = function(e) {
                const preview = document.getElementById('image-preview');
                preview.innerHTML = `
                    <div class="preview-container">
                        <img src="${e.target.result}" alt="Preview" class="preview-image">
                        <button type="button" class="remove-image" onclick="removeImage()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                `;
            };
            reader.readAsDataURL(file);
        });
    }

    // Handle offer image selection
    const offerImageUpload = document.getElementById('offer-image-upload');
    if (offerImageUpload) {
        offerImageUpload.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (!file) return;

            // Create a preview using FileReader
            const reader = new FileReader();
            reader.onload = function(e) {
                const preview = document.getElementById('offer-image-preview');
                preview.innerHTML = `
                    <div class="preview-container">
                        <img src="${e.target.result}" alt="Preview" class="preview-image">
                        <button type="button" class="remove-image" onclick="removeOfferImage()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                `;
            };
            reader.readAsDataURL(file);
        });
    }

    // Handle occasion image selection
    const occasionImageUpload = document.getElementById('occasion-image-upload');
    if (occasionImageUpload) {
        occasionImageUpload.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (!file) return;

            // Create a preview using FileReader
            const reader = new FileReader();
            reader.onload = function(e) {
                const preview = document.getElementById('occasion-image-preview');
                preview.innerHTML = `
                    <div class="preview-container">
                        <img src="${e.target.result}" alt="Preview" class="preview-image">
                        <button type="button" class="remove-image" onclick="removeOccasionImage()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                `;
            };
            reader.readAsDataURL(file);
        });
    }

    // Handle product form submission
    addProductForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Validate image: allow either a newly selected file or an existing image URL (when editing)
        const imageFile = document.getElementById('image-upload').files[0];
        const existingImageUrl = document.getElementById('image').value;
        if (!imageFile && !existingImageUrl) {
            showMessage('Please select an image for the product (or keep the existing one)', 'error');
            return;
        }
        
        const submitButton = addProductForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        submitButton.textContent = 'Adding Product...';

        try {
            const formData = new FormData(addProductForm);
            
            // Round the price to nearest whole number
            const price = formData.get('price');
            if (price) {
                formData.set('price', Math.round(parseFloat(price)));
            }
            
            // Handle image upload if a file was selected
            if (imageFile) {
                const imageFormData = new FormData();
                imageFormData.append('file', imageFile);
                
                const uploadResponse = await fetch('/upload-image', {
                    method: 'POST',
                    body: imageFormData
                });
                
                if (!uploadResponse.ok) throw new Error('Image upload failed');
                
                const uploadData = await uploadResponse.json();
                formData.set('image', uploadData.url);
            }

            // Only include discount percentage if checkbox is checked
            if (!hasDiscountCheckbox.checked) {
                formData.delete('discountPercentage');
            }

            let response;
            if (editingProductId) {
                response = await fetch(`/api/products/${editingProductId}`, {
                    method: 'PUT',
                    body: formData
                });
            } else {
                response = await fetch('/api/products', {
                    method: 'POST',
                    body: formData
                });
            }

            const data = await response.json();

            if (response.ok) {
                // Clear the form
                addProductForm.reset();
                
                // Clear the image preview and input
                document.getElementById('image-upload').value = '';
                document.getElementById('image').value = '';
                document.getElementById('image-preview').innerHTML = '';
                
                // Hide discount input if it was shown
                discountInput.style.display = 'none';
                hasDiscountCheckbox.checked = false;
                
                // Show success message
                showMessage('Product added successfully!', 'success');
                
                // Reset editing state if we were editing
                editingProductId = null;
                const prodSubmit = addProductForm.querySelector('button[type="submit"]');
                prodSubmit.textContent = 'Add Product';
                // Refresh the products list
                await loadProducts();
            } else {
                throw new Error(data.error || 'Failed to add product');
            }
        } catch (error) {
            console.error('Error:', error);
            showMessage(error.message, 'error');
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = 'Add Product';
        }
    });

    // Handle category form submission
    addCategoryForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const submitButton = addCategoryForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        submitButton.textContent = 'Adding Category...';

        try {
            const formData = new FormData(addCategoryForm);
            let response;
            if (editingCategoryId) {
                response = await fetch(`/api/categories/${editingCategoryId}`, {
                    method: 'PUT',
                    body: formData
                });
            } else {
                response = await fetch('/api/categories', {
                    method: 'POST',
                    body: formData
                });
            }

            const result = await response.json();
            if (!response.ok) {
                throw new Error(result.error || 'Failed to add category');
            }

            addCategoryForm.reset();
            editingCategoryId = null;
            const submitBtn = addCategoryForm.querySelector('button[type="submit"]');
            submitBtn.textContent = 'Add Category';
            await loadCategories();
            showMessage(editingCategoryId ? 'Category updated successfully!' : 'Category added successfully!', 'success');
        } catch (error) {
            showMessage(error.message, 'error');
            console.error('Error:', error);
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = 'Add Category';
        }
    });

    // Handle discount checkbox for offers
    const offerHasDiscountCheckbox = document.getElementById('offerHasDiscount');
    const offerDiscountInput = document.getElementById('offerDiscountInput');
    const offerDiscountPercentageInput = document.getElementById('offerDiscountPercentage');

    offerHasDiscountCheckbox.addEventListener('change', () => {
        offerDiscountInput.style.display = offerHasDiscountCheckbox.checked ? 'block' : 'none';
        offerDiscountPercentageInput.required = offerHasDiscountCheckbox.checked;
    });

    // Handle offer form submission
    addOfferForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const submitButton = addOfferForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        submitButton.textContent = 'Adding Offer...';

        try {
            const formData = new FormData(addOfferForm);
            
            // Handle image upload if a file was selected
            const imageFile = document.getElementById('offer-image-upload').files[0];
            if (imageFile) {
                const imageFormData = new FormData();
                imageFormData.append('file', imageFile);
                
                const uploadResponse = await fetch('/upload-image', {
                    method: 'POST',
                    body: imageFormData
                });
                
                if (!uploadResponse.ok) throw new Error('Image upload failed');
                
                const uploadData = await uploadResponse.json();
                formData.set('image', uploadData.url);
            }
            
            // Add selected products to form data
            if (selectedProductsList.size > 0) {
                formData.append('products', JSON.stringify(Array.from(selectedProductsList)));
            }

            let response;
            if (editingOfferId) {
                response = await fetch(`/api/offers/${editingOfferId}`, {
                    method: 'PUT',
                    body: formData
                });
            } else {
                response = await fetch('/api/offers', {
                    method: 'POST',
                    body: formData
                });
            }

            if (response.ok) {
                const result = await response.json();
                showMessage(editingOfferId ? 'Offer updated successfully!' : 'Offer added successfully!', 'success');
                e.target.reset();
                selectedProducts.innerHTML = '';
                selectedProductsList.clear();
                document.getElementById('offer-image-preview').innerHTML = '';
                offerDiscountInput.style.display = 'none';
                editingOfferId = null;
                const submitBtn = addOfferForm.querySelector('button[type="submit"]');
                submitBtn.textContent = 'Add Offer';
                await loadOffers();
            } else {
                const error = await response.json();
                throw new Error(error.error || 'Failed to add offer');
            }
        } catch (error) {
            showMessage(error.message, 'error');
            console.error('Error:', error);
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = 'Add Offer';
        }
    });

    // Handle occasion form submission
    addOccasionForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const submitButton = addOccasionForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        submitButton.textContent = 'Adding Occasion...';

        try {
            const formData = new FormData(addOccasionForm);
            
            // Handle image upload if a file was selected
            const imageFile = document.getElementById('occasion-image-upload').files[0];
            if (imageFile) {
                const imageFormData = new FormData();
                imageFormData.append('file', imageFile);
                
                const uploadResponse = await fetch('/upload-image', {
                    method: 'POST',
                    body: imageFormData
                });
                
                if (!uploadResponse.ok) throw new Error('Image upload failed');
                
                const uploadData = await uploadResponse.json();
                formData.set('image', uploadData.url);
            }

            // Add selected products to form data
            if (occasionSelectedProductsList.size > 0) {
                formData.append('products', JSON.stringify(Array.from(occasionSelectedProductsList)));
            }

            let response;
            if (editingOccasionId) {
                // Update existing occasion
                response = await fetch(`/api/occasions/${editingOccasionId}`, {
                    method: 'PUT',
                    body: formData
                });
            } else {
                // Create new occasion
                response = await fetch('/api/occasions', {
                    method: 'POST',
                    body: formData
                });
            }

            if (response.ok) {
                const result = await response.json();
                showMessage(editingOccasionId ? 'Occasion updated successfully!' : 'Occasion added successfully!', 'success');
                // Reset form and editing state
                e.target.reset();
                occasionSelectedProducts.innerHTML = '';
                occasionSelectedProductsList.clear();
                document.getElementById('occasion-image-preview').innerHTML = '';
                editingOccasionId = null;
                const submitBtn = addOccasionForm.querySelector('button[type="submit"]');
                submitBtn.textContent = 'Add Occasion';
                await loadOccasions();
            } else {
                const error = await response.json();
                throw new Error(error.error || 'Failed to add occasion');
            }
        } catch (error) {
            showMessage(error.message, 'error');
            console.error('Error:', error);
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = 'Add Occasion';
        }
    });

    // Function to load products
    async function loadProducts() {
        try {
            const response = await fetch('/api/products');
            const products = await response.json();

            productsList.innerHTML = products.map(product => `
                <div class="product-card" data-id="${product.id}">
                    <div class="product-image">
                        <img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/300x300?text=No+Image'">
                    </div>
                    <div class="product-details">
                        <h3>${product.name}</h3>
                        <p class="price">$${product.price.toFixed(2)}</p>
                        ${product.discountPercentage ? `<p class="discount">${product.discountPercentage}% OFF</p>` : ''}
                        <p class="category">${product.category}</p>
                        <p class="description">${product.description}</p>
                        <div class="product-actions">
                            <button class="edit-button action-button" onclick="editProduct(${product.id})">Edit</button>
                            <button class="delete-button action-button" onclick="deleteProduct(${product.id})">Delete</button>
                        </div>
                    </div>
                </div>
            `).join('');
        } catch (error) {
            showMessage('Failed to load products', 'error');
            console.error('Error:', error);
        }
    }

    // Function to start editing a product
    async function editProduct(id) {
        try {
            const response = await fetch('/api/products');
            if (!response.ok) throw new Error('Failed to load products');
            const products = await response.json();
            const product = products.find(p => p.id === id);
            if (!product) {
                showMessage('Product not found', 'error');
                return;
            }

            // Activate products tab
            const tabBtn = document.querySelector('.tab-btn[data-tab="products"]');
            if (tabBtn) tabBtn.click();

            // Prefill product form
            document.getElementById('name').value = product.name || '';
            document.getElementById('price').value = product.price || '';
            document.getElementById('category').value = product.category || '';
            document.getElementById('description').value = product.description || '';
            // If precious_set was stored, try to map back to option value
            const preciousMapReverse = {
                'Freshwater White Pearls': 'white',
                'Freshwater Black Pearls': 'black',
                'Rarest Pearls': 'rare',
                'Precious Gemstones': 'gemstones',
                'South Pacific Shell Pearls': 'south-pacific'
            };
            const colorVal = preciousMapReverse[product.precious_set] || '';
            document.getElementById('productColor').value = colorVal;

            // Show image preview
            const preview = document.getElementById('image-preview');
            preview.innerHTML = '';
            if (product.image) {
                preview.innerHTML = `
                    <div class="preview-container">
                        <img src="${product.image}" alt="Preview" class="preview-image">
                        <button type="button" class="remove-image" onclick="removeImage()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                `;
                document.getElementById('image').value = product.image;
            }

            // Discount
            if (product.discountPercentage) {
                document.getElementById('hasDiscount').checked = true;
                document.getElementById('discountInput').style.display = 'block';
                document.getElementById('discountPercentage').value = product.discountPercentage;
            } else {
                document.getElementById('hasDiscount').checked = false;
                document.getElementById('discountInput').style.display = 'none';
                document.getElementById('discountPercentage').value = '';
            }

            editingProductId = id;
            const submitBtn = addProductForm.querySelector('button[type="submit"]');
            submitBtn.textContent = 'Update Product';
            showMessage('Editing product — make changes and click Update', 'success');
        } catch (err) {
            console.error(err);
            showMessage(err.message || 'Failed to start editing product', 'error');
        }
    }

    window.editProduct = editProduct;

    // Function to load categories
    async function loadCategories() {
        try {
            const response = await fetch('/api/categories');
            const categories = await response.json();

            categoriesList.innerHTML = categories.map(category => `
                <div class="category-card" data-id="${category.id}">
                    <h3>${category.name}</h3>
                    <div class="category-actions">
                        <button class="edit-button action-button" onclick="editCategory(${category.id})">Edit</button>
                        <button class="delete-button action-button" onclick="deleteCategory(${category.id})">Delete</button>
                    </div>
                </div>
            `).join('');

            // Update category dropdown in product form
            const categorySelect = document.getElementById('category');
            categorySelect.innerHTML = '<option value="">Select a category</option>' +
                categories.map(category => 
                    `<option value="${category.name}">${category.name}</option>`
                ).join('');
        } catch (error) {
            showMessage('Failed to load categories', 'error');
            console.error('Error:', error);
        }
    }

        // Edit category
        async function editCategory(id) {
            try {
                const response = await fetch('/api/categories');
                if (!response.ok) throw new Error('Failed to load categories');
                const categories = await response.json();
                const category = categories.find(c => c.id === id);
                if (!category) {
                    showMessage('Category not found', 'error');
                    return;
                }

                // Activate categories tab
                const tabBtn = document.querySelector('.tab-btn[data-tab="categories"]');
                if (tabBtn) tabBtn.click();

                document.getElementById('categoryName').value = category.name || '';
                editingCategoryId = id;
                const submitBtn = addCategoryForm.querySelector('button[type="submit"]');
                submitBtn.textContent = 'Update Category';
                showMessage('Editing category — make changes and click Update', 'success');
            } catch (err) {
                console.error(err);
                showMessage(err.message || 'Failed to start editing category', 'error');
            }
        }

        window.editCategory = editCategory;

    // Function to load offers
    async function loadOffers() {
        try {
            const response = await fetch('/api/offers');
            const offers = await response.json();

            offersList.innerHTML = offers.map(offer => `
                <div class="offer-card" data-id="${offer.id}">
                    <div class="offer-image">
                        <img src="${offer.image}" alt="${offer.title}" onerror="this.src='https://via.placeholder.com/300x300?text=No+Image'">
                    </div>
                    <div class="offer-details">
                        <h3>${offer.title}</h3>
                        <p class="tagline">${offer.tagline}</p>
                        ${offer.tag ? `<span class="offer-tag">${offer.tag}</span>` : ''}
                        ${offer.discountPercentage ? `<p class="discount">${offer.discountPercentage}% OFF</p>` : ''}
                        <div class="offer-actions">
                            <button class="edit-button action-button" onclick="editOffer(${offer.id})">Edit</button>
                            <button class="delete-button action-button" onclick="deleteOffer(${offer.id})">Delete</button>
                        </div>
                    </div>
                </div>
            `).join('');
        } catch (error) {
            showMessage('Failed to load offers', 'error');
            console.error('Error:', error);
        }
    }

    // Function to start editing an offer
    async function editOffer(id) {
        try {
            // Load offers and products (for selected products)
            const [offersRes, productsRes] = await Promise.all([
                fetch('/api/offers'),
                fetch('/api/products')
            ]);
            if (!offersRes.ok) throw new Error('Failed to load offers');
            if (!productsRes.ok) throw new Error('Failed to load products');

            const offers = await offersRes.json();
            const allProducts = await productsRes.json();
            const offer = offers.find(o => o.id === id);
            if (!offer) {
                showMessage('Offer not found', 'error');
                return;
            }

            // Activate offers tab
            const tabBtn = document.querySelector('.tab-btn[data-tab="offers"]');
            if (tabBtn) tabBtn.click();

            // Prefill form fields
            document.getElementById('offerTitle').value = offer.title || '';
            document.getElementById('offerTagline').value = offer.tagline || '';
            document.getElementById('offerTag').value = offer.tag || '';
            document.getElementById('offerImage').value = offer.image || '';

            // Show image preview
            const preview = document.getElementById('offer-image-preview');
            preview.innerHTML = '';
            if (offer.image) {
                preview.innerHTML = `
                    <div class="preview-container">
                        <img src="${offer.image}" alt="Preview" class="preview-image">
                        <button type="button" class="remove-image" onclick="removeOfferImage()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                `;
            }

            // Populate selected products
            selectedProducts.innerHTML = '';
            selectedProductsList.clear();
            if (Array.isArray(offer.products) && offer.products.length > 0) {
                for (const pid of offer.products) {
                    const product = allProducts.find(p => p.id === pid);
                    if (product) {
                        // reuse addSelectedProduct UI
                        selectedProductsList.add(product.id);
                        const selectedProduct = document.createElement('div');
                        selectedProduct.className = 'selected-product';
                        selectedProduct.dataset.productId = product.id;
                        selectedProduct.innerHTML = `
                            <div class="product-info">
                                <div class="product-name">${product.name}</div>
                                <div class="product-price">₹${product.price}</div>
                            </div>
                            <span class="remove-product">×</span>
                        `;
                        selectedProduct.querySelector('.remove-product').addEventListener('click', () => {
                            selectedProductsList.delete(product.id);
                            selectedProduct.remove();
                        });
                        selectedProducts.appendChild(selectedProduct);
                    }
                }
            }

            // Discount
            if (offer.discountPercentage) {
                document.getElementById('offerHasDiscount').checked = true;
                offerDiscountInput.style.display = 'block';
                document.getElementById('offerDiscountPercentage').value = offer.discountPercentage;
            } else {
                document.getElementById('offerHasDiscount').checked = false;
                offerDiscountInput.style.display = 'none';
                document.getElementById('offerDiscountPercentage').value = '';
            }

            editingOfferId = id;
            const submitBtn = addOfferForm.querySelector('button[type="submit"]');
            submitBtn.textContent = 'Update Offer';
            showMessage('Editing offer — make changes and click Update', 'success');
        } catch (err) {
            console.error(err);
            showMessage(err.message || 'Failed to start editing offer', 'error');
        }
    }

    window.editOffer = editOffer;

    // Function to load occasions
    async function loadOccasions() {
        try {
            const response = await fetch('/api/occasions');
            const occasions = await response.json();

            occasionsList.innerHTML = occasions.map(occasion => `
                <div class="occasion-card" data-id="${occasion.id}">
                    <div class="occasion-image">
                        <img src="${occasion.image}" alt="${occasion.name}" onerror="this.src='https://via.placeholder.com/300x300?text=No+Image'">
                    </div>
                    <div class="occasion-details">
                        <h3>${occasion.name}</h3>
                        ${occasion.tagline ? `<p class="tagline">${occasion.tagline}</p>` : ''}
                    </div>
                    <div class="occasion-actions">
                        <button class="edit-button action-button" onclick="editOccasion(${occasion.id})">Edit</button>
                        <button class="delete-button action-button" onclick="deleteOccasion(${occasion.id})">Delete</button>
                    </div>
                </div>
            `).join('');
        } catch (error) {
            showMessage('Failed to load occasions', 'error');
            console.error('Error:', error);
        }
    }

    // Function to show messages
    function showMessage(message, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        messageDiv.textContent = message;
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            border-radius: 4px;
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
            box-shadow: 0 2px 5px rgba(0,0,0,0.2);
        `;
        
        document.body.appendChild(messageDiv);

        setTimeout(() => {
            messageDiv.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                messageDiv.remove();
            }, 300);
        }, 3000);
    }

    // Make functions available globally
    window.deleteProduct = deleteProduct;
    window.deleteCategory = deleteCategory;
    window.deleteOffer = deleteOffer;
    window.loadProducts = loadProducts;
    window.loadCategories = loadCategories;
    window.loadOffers = loadOffers;
    window.loadOccasions = loadOccasions;

    // Product search functionality
    const productSearch = document.getElementById('productSearch');
    const searchResults = document.getElementById('searchResults');
    const selectedProducts = document.getElementById('selectedProducts');
    let selectedProductsList = new Set();

    // Debounce function to limit API calls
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

    // Search products
    const searchProducts = debounce(async (query) => {
        if (!query) {
            searchResults.style.display = 'none';
            return;
        }

        try {
            const response = await fetch('/api/products');
            const products = await response.json();
            
            const filteredProducts = products.filter(product => 
                product.name.toLowerCase().includes(query.toLowerCase())
            );

            displaySearchResults(filteredProducts);
        } catch (error) {
            console.error('Error searching products:', error);
        }
    }, 300);

    // Display search results
    function displaySearchResults(products) {
        searchResults.innerHTML = '';
        
        if (products.length === 0) {
            searchResults.style.display = 'none';
            return;
        }

        products.forEach(product => {
            if (!selectedProductsList.has(product.id)) {
                const resultItem = document.createElement('div');
                resultItem.className = 'search-result-item';
                resultItem.innerHTML = `
                    <div class="product-info">
                        <div class="product-name">${product.name}</div>
                        <div class="product-price">₹${product.price}</div>
                    </div>
                `;
                resultItem.addEventListener('click', () => addSelectedProduct(product));
                searchResults.appendChild(resultItem);
            }
        });

        searchResults.style.display = 'block';
    }

    // Add selected product
    function addSelectedProduct(product) {
        if (selectedProductsList.has(product.id)) return;

        selectedProductsList.add(product.id);
        const selectedProduct = document.createElement('div');
        selectedProduct.className = 'selected-product';
        selectedProduct.dataset.productId = product.id;
        selectedProduct.innerHTML = `
            <div class="product-info">
                <div class="product-name">${product.name}</div>
                <div class="product-price">₹${product.price}</div>
            </div>
            <span class="remove-product">×</span>
        `;

        selectedProduct.querySelector('.remove-product').addEventListener('click', () => {
            selectedProductsList.delete(product.id);
            selectedProduct.remove();
        });

        selectedProducts.appendChild(selectedProduct);
        productSearch.value = '';
        searchResults.style.display = 'none';
    }

    // Event listeners for product search
    productSearch.addEventListener('input', (e) => {
        searchProducts(e.target.value);
    });

    document.addEventListener('click', (e) => {
        if (!searchResults.contains(e.target) && e.target !== productSearch) {
            searchResults.style.display = 'none';
        }
    });

    // Occasion product search functionality
    const occasionProductSearch = document.getElementById('occasionProductSearch');
    const occasionSearchResults = document.getElementById('occasionSearchResults');
    const occasionSelectedProducts = document.getElementById('occasionSelectedProducts');
    let occasionSelectedProductsList = new Set();

    // Search products for occasion
    const searchOccasionProducts = debounce(async (query) => {
        if (!query) {
            occasionSearchResults.style.display = 'none';
            return;
        }

        try {
            const response = await fetch('/api/products');
            const products = await response.json();
            
            const filteredProducts = products.filter(product => 
                product.name.toLowerCase().includes(query.toLowerCase())
            );

            displayOccasionSearchResults(filteredProducts);
        } catch (error) {
            console.error('Error searching products:', error);
        }
    }, 300);

    // Display search results for occasion
    function displayOccasionSearchResults(products) {
        occasionSearchResults.innerHTML = '';
        
        if (products.length === 0) {
            occasionSearchResults.style.display = 'none';
            return;
        }

        products.forEach(product => {
            if (!occasionSelectedProductsList.has(product.id)) {
                const resultItem = document.createElement('div');
                resultItem.className = 'search-result-item';
                resultItem.innerHTML = `
                    <div class="product-info">
                        <div class="product-name">${product.name}</div>
                        <div class="product-price">₹${product.price}</div>
                    </div>
                `;
                resultItem.addEventListener('click', () => addOccasionSelectedProduct(product));
                occasionSearchResults.appendChild(resultItem);
            }
        });

        occasionSearchResults.style.display = 'block';
    }

    // Add selected product to occasion
    function addOccasionSelectedProduct(product) {
        if (occasionSelectedProductsList.has(product.id)) return;

        occasionSelectedProductsList.add(product.id);
        const selectedProduct = document.createElement('div');
        selectedProduct.className = 'selected-product';
        selectedProduct.dataset.productId = product.id;
        selectedProduct.innerHTML = `
            <div class="product-info">
                <div class="product-name">${product.name}</div>
                <div class="product-price">₹${product.price}</div>
            </div>
            <span class="remove-product">×</span>
        `;

        selectedProduct.querySelector('.remove-product').addEventListener('click', () => {
            occasionSelectedProductsList.delete(product.id);
            selectedProduct.remove();
        });

        occasionSelectedProducts.appendChild(selectedProduct);
        occasionProductSearch.value = '';
        occasionSearchResults.style.display = 'none';
    }

    // Event listeners for occasion product search
    occasionProductSearch.addEventListener('input', (e) => {
        searchOccasionProducts(e.target.value);
    });

    document.addEventListener('click', (e) => {
        if (!occasionSearchResults.contains(e.target) && e.target !== occasionProductSearch) {
            occasionSearchResults.style.display = 'none';
        }
    });

    // Function to start editing an occasion (scoped inside DOMContentLoaded so it can use helpers)
    async function editOccasion(id) {
        try {
            // Ensure we have the occasions list and product details
            const [occasionsRes, productsRes] = await Promise.all([
                fetch('/api/occasions'),
                fetch('/api/products')
            ]);

            if (!occasionsRes.ok) throw new Error('Failed to load occasions');
            if (!productsRes.ok) throw new Error('Failed to load products');

            const occasions = await occasionsRes.json();
            const allProducts = await productsRes.json();

            const occasion = occasions.find(o => o.id === id);
            if (!occasion) {
                showMessage('Occasion not found', 'error');
                return;
            }

            // Activate occasions tab so the form is visible
            const tabBtn = document.querySelector('.tab-btn[data-tab="occasions"]');
            if (tabBtn) tabBtn.click();

            // Prefill form fields
            document.getElementById('occasionName').value = occasion.name || '';
            document.getElementById('occasionTagline').value = occasion.tagline || '';
            document.getElementById('occasionImage').value = occasion.image || '';

            // Show preview
            const preview = document.getElementById('occasion-image-preview');
            preview.innerHTML = '';
            if (occasion.image) {
                preview.innerHTML = `
                    <div class="preview-container">
                        <img src="${occasion.image}" alt="Preview" class="preview-image">
                        <button type="button" class="remove-image" onclick="removeOccasionImage()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                `;
            }

            // Populate selected products for this occasion
            const occasionSelectedProductsEl = document.getElementById('occasionSelectedProducts');
            occasionSelectedProductsEl.innerHTML = '';
            occasionSelectedProductsList.clear();
            if (Array.isArray(occasion.products) && occasion.products.length > 0) {
                for (const pid of occasion.products) {
                    const product = allProducts.find(p => p.id === pid);
                    if (product) {
                        // reuse the same UI as addOccasionSelectedProduct without relying on closure
                        if (!occasionSelectedProductsList.has(product.id)) {
                            occasionSelectedProductsList.add(product.id);
                            const selectedProduct = document.createElement('div');
                            selectedProduct.className = 'selected-product';
                            selectedProduct.dataset.productId = product.id;
                            selectedProduct.innerHTML = `
                                <div class="product-info">
                                    <div class="product-name">${product.name}</div>
                                    <div class="product-price">₹${product.price}</div>
                                </div>
                                <span class="remove-product">×</span>
                            `;
                            selectedProduct.querySelector('.remove-product').addEventListener('click', () => {
                                occasionSelectedProductsList.delete(product.id);
                                selectedProduct.remove();
                            });
                            occasionSelectedProductsEl.appendChild(selectedProduct);
                        }
                    }
                }
            }

            // Set editing state
            editingOccasionId = id;
            const submitBtn = document.getElementById('addOccasionForm').querySelector('button[type="submit"]');
            submitBtn.textContent = 'Update Occasion';
            showMessage('Editing occasion — make changes and click Update', 'success');
        } catch (err) {
            console.error(err);
            showMessage(err.message || 'Failed to start editing', 'error');
        }
    }

    // expose editOccasion to global scope so inline onclick in templates works
    window.editOccasion = editOccasion;

});

// Function to delete product
async function deleteProduct(id) {
    if (confirm('Are you sure you want to delete this product?')) {
        try {
            const response = await fetch(`/api/products/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                await loadProducts();
                showMessage('Product deleted successfully!', 'success');
            } else {
                const result = await response.json();
                throw new Error(result.error || 'Failed to delete product');
            }
        } catch (error) {
            showMessage(error.message, 'error');
            console.error('Error:', error);
        }
    }
}

// Function to delete category
async function deleteCategory(id) {
    if (confirm('Are you sure you want to delete this category?')) {
        try {
            const response = await fetch(`/api/categories/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                await loadCategories();
                showMessage('Category deleted successfully!', 'success');
            } else {
                const result = await response.json();
                throw new Error(result.error || 'Failed to delete category');
            }
        } catch (error) {
            showMessage(error.message, 'error');
            console.error('Error:', error);
        }
    }
}

// Function to delete offer
async function deleteOffer(id) {
    if (confirm('Are you sure you want to delete this offer?')) {
        try {
            const response = await fetch(`/api/offers/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                await loadOffers();
                showMessage('Offer deleted successfully!', 'success');
            } else {
                const result = await response.json();
                throw new Error(result.error || 'Failed to delete offer');
            }
        } catch (error) {
            showMessage(error.message, 'error');
            console.error('Error:', error);
        }
    }
}

// Function to delete occasion
async function deleteOccasion(id) {
    if (confirm('Are you sure you want to delete this occasion?')) {
        try {
            const response = await fetch(`/api/occasions/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                await loadOccasions();
                showMessage('Occasion deleted successfully!', 'success');
            } else {
                const result = await response.json();
                throw new Error(result.error || 'Failed to delete occasion');
            }
        } catch (error) {
            showMessage(error.message, 'error');
            console.error('Error:', error);
        }
    }
}



// centralized styles moved into static/css/admin.css for maintainability