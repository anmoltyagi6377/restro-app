document.addEventListener('DOMContentLoaded', function() {
    const header = document.querySelector('header');
    const exploreBtn = document.getElementById('exploreBtn');
    const hiddenContent = document.getElementById('hiddenContent');
    const hiddenSections = document.querySelectorAll('.section-hidden');
    const contactPopup = document.getElementById('contactPopup');
    const closePopup = document.querySelector('.close-popup');
    const contactForm = document.getElementById('contactForm');
    let currentSectionIndex = 0;

    // Check login status
    const username = document.body.dataset.username;
    const isLoggedIn = !!username;

    // Contact popup functionality
    document.querySelector('a[href="#Contact"]').addEventListener('click', function(e) {
        e.preventDefault();
        contactPopup.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent scrolling when popup is open
    });

    // Close popup when clicking the close button or outside the popup
    closePopup.addEventListener('click', closeContactPopup);
    contactPopup.addEventListener('click', function(e) {
        if (e.target === contactPopup) {
            closeContactPopup();
        }
    });

    function closeContactPopup() {
        contactPopup.classList.remove('active');
        document.body.style.overflow = ''; // Restore scrolling
    }

    // Handle contact form submission
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        // Add your form submission logic here
        alert('Thank you for your message! We will get back to you soon.');
        closeContactPopup();
        contactForm.reset();
    });
    
    // Handle header background on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Handle explore button click with enhanced smooth scroll
    exploreBtn.addEventListener('click', () => {
        // Show hidden content container
        hiddenContent.classList.add('visible');
        
        // Show first section (Description)
        showNextSection();
        
        // Get the header height and description section
        const headerHeight = document.querySelector('header').offsetHeight;
        const descriptionSection = document.getElementById('Description');
        
        // Calculate the target position
        const targetPosition = descriptionSection.getBoundingClientRect().top + window.pageYOffset - headerHeight;
        
        // Smooth scroll with custom timing
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
        
        // Hide explore button with fade out
        exploreBtn.style.opacity = '0';
        setTimeout(() => {
            exploreBtn.style.display = 'none';
        }, 300);
    });

    // Function to show sections one by one
    function showNextSection() {
        if (currentSectionIndex < hiddenSections.length) {
            hiddenSections[currentSectionIndex].classList.add('visible');
            currentSectionIndex++;
            
            // After description is shown, show menu after a delay
            if (currentSectionIndex === 1) {
                setTimeout(() => {
                    showNextSection();
                }, 1000);
            }
        }
    }

    // Enhanced smooth scroll for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (!targetSection) return;
            
            // Make About section visible when clicked
            if (targetId === '#About') {
                targetSection.classList.add('visible');
            }
            
            // Get the header height for offset
            const headerHeight = document.querySelector('header').offsetHeight;
            
            // Calculate the target position
            const targetPosition = targetSection.getBoundingClientRect().top + window.pageYOffset - headerHeight;
            
            // Smooth scroll with custom easing
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });

            // Add active state to the clicked link
            document.querySelectorAll('nav a').forEach(link => link.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Show sections on scroll
    function handleScroll() {
        const sections = document.querySelectorAll('section');
        sections.forEach(section => {
            const rect = section.getBoundingClientRect();
            const isVisible = (rect.top <= window.innerHeight * 0.75);
            
            if (isVisible && section.id !== 'About') {
                section.classList.add('visible');
            }
        });
    }

    // Initialize sections
    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
        if (section.id === 'About') {
            section.classList.remove('visible');
        } else if (section.id !== 'Hero') {
            section.classList.remove('visible');
        }
    });

    // Dish Preview and Popup Functionality
    const dishPreview = document.getElementById('dishPreview');
    const dishDetailPopup = document.getElementById('dishDetailPopup');
    const menuItems = document.querySelectorAll('.menu-item');
    const closeDishPopup = document.querySelector('.close-dish-popup');
    let previewTimeout;

    // Handle menu item hover
    menuItems.forEach(item => {
        item.addEventListener('mouseenter', (e) => {
            clearTimeout(previewTimeout);
            const rect = item.getBoundingClientRect();
            const img = item.dataset.img;
            const title = item.querySelector('strong').textContent;
            const description = item.querySelector('.dish-description').textContent;
            const price = item.dataset.price;

            // Update preview content
            dishPreview.querySelector('.preview-image').src = `/static/images/${img}`;
            dishPreview.querySelector('.preview-title').textContent = title;
            dishPreview.querySelector('.preview-description').textContent = description;
            dishPreview.querySelector('.preview-price').textContent = `₹${price}`;

            // Position the preview
            const previewRect = dishPreview.getBoundingClientRect();
            let left = rect.right + 20;
            let top = rect.top + window.scrollY;

            // Check if preview would go off-screen
            if (left + previewRect.width > window.innerWidth) {
                left = rect.left - previewRect.width - 20;
            }

            dishPreview.style.left = `${left}px`;
            dishPreview.style.top = `${top}px`;
            dishPreview.classList.add('visible');
        });

        item.addEventListener('mouseleave', () => {
            previewTimeout = setTimeout(() => {
                dishPreview.classList.remove('visible');
            }, 200);
        });

        // Handle click for popup
        item.addEventListener('click', () => {
            const img = item.dataset.img;
            const title = item.querySelector('strong').textContent;
            const fullDesc = item.dataset.fullDesc;
            const price = item.dataset.price;
            const rating = parseFloat(item.dataset.rating);
            const reviews = item.dataset.reviews;
            const spiceLevel = item.dataset.spiceLevel;
            const prepTime = item.dataset.prepTime;

            // Update popup content
            dishDetailPopup.querySelector('.dish-full-image').src = `/static/images/${img}`;
            dishDetailPopup.querySelector('.dish-title').textContent = title;
            dishDetailPopup.querySelector('.dish-full-description').textContent = fullDesc;
            dishDetailPopup.querySelector('.dish-full-price').textContent = `₹${price}`;

            // Update rating stars
            const ratingStars = '★'.repeat(Math.floor(rating)) + '☆'.repeat(5 - Math.floor(rating));
            dishDetailPopup.querySelector('.rating-stars').textContent = ratingStars;
            dishDetailPopup.querySelector('.rating-value').textContent = ` ${rating}`;
            dishDetailPopup.querySelector('.review-count').textContent = ` (${reviews} reviews)`;

            // Update badges
            dishDetailPopup.querySelector('.spice-badge').textContent = spiceLevel;
            dishDetailPopup.querySelector('.prep-time-badge').textContent = prepTime;

            // Reset quantity
            dishDetailPopup.querySelector('.quantity-input').value = 1;

            // Show popup
            dishDetailPopup.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    // Handle quantity buttons
    const quantityBtns = dishDetailPopup.querySelectorAll('.quantity-btn');
    const quantityInput = dishDetailPopup.querySelector('.quantity-input');

    quantityBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const currentValue = parseInt(quantityInput.value);
            if (btn.classList.contains('minus')) {
                if (currentValue > 1) quantityInput.value = currentValue - 1;
            } else {
                if (currentValue < 10) quantityInput.value = currentValue + 1;
            }
        });
    });

    // Close popup handlers
    closeDishPopup.addEventListener('click', closeDishDetail);
    dishDetailPopup.addEventListener('click', (e) => {
        if (e.target === dishDetailPopup) closeDishDetail();
    });

    function closeDishDetail() {
        dishDetailPopup.classList.remove('active');
        document.body.style.overflow = '';
    }

    // Handle order button with login protection
    const orderBtn = dishDetailPopup.querySelector('.order-btn');
    orderBtn.addEventListener('click', () => {
        if (!isLoggedIn) {
            // Store order details in localStorage before redirecting
            const orderDetails = {
                title: dishDetailPopup.querySelector('.dish-title').textContent,
                quantity: dishDetailPopup.querySelector('.quantity-input').value,
                price: dishDetailPopup.querySelector('.dish-full-price').textContent,
                img: dishDetailPopup.querySelector('.dish-full-image').src.split('/').pop()
            };
            localStorage.setItem('pendingOrder', JSON.stringify(orderDetails));
            
            // Redirect to login page
            window.location.href = '/login';
            return;
        }

        // If logged in, proceed with order
        const title = dishDetailPopup.querySelector('.dish-title').textContent;
        const quantity = dishDetailPopup.querySelector('.quantity-input').value;
        
        // Send order to backend
        fetch('/place-order', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                dish: title,
                quantity: quantity
            })
        })
        .then(response => response.json())
        .then(data => {
            alert(`Order placed successfully: ${quantity}x ${title}`);
            closeDishDetail();
        })
        .catch(error => {
            console.error('Error:', error);
            alert('There was an error placing your order. Please try again.');
        });
    });

    // Add scroll event listener
    window.addEventListener('scroll', handleScroll);
    // Run once on load
    handleScroll();

    // Check for pending order after login
    if (isLoggedIn) {
        const pendingOrder = localStorage.getItem('pendingOrder');
        if (pendingOrder) {
            const orderDetails = JSON.parse(pendingOrder);
            
            // Show confirmation dialog
            if (confirm(`Would you like to place your pending order?\n\nOrder Details:\n${orderDetails.quantity}x ${orderDetails.title}\nPrice: ${orderDetails.price}`)) {
                fetch('/place-order', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        dish: orderDetails.title,
                        quantity: orderDetails.quantity
                    })
                })
                .then(response => response.json())
                .then(data => {
                    alert(`Order placed successfully: ${orderDetails.quantity}x ${orderDetails.title}`);
                    localStorage.removeItem('pendingOrder');
                })
                .catch(error => {
                    console.error('Error:', error);
                    alert('There was an error placing your order. Please try again.');
                });
            } else {
                // If user cancels, remove the pending order
                localStorage.removeItem('pendingOrder');
            }
        }
    }
});
