document.addEventListener('DOMContentLoaded', function() {
    // Handle order cancellation
    document.querySelectorAll('.cancel-order').forEach(button => {
        button.addEventListener('click', async function(e) {
            e.preventDefault();
            const orderCard = this.closest('.order-card');
            const orderId = orderCard.dataset.orderId;

            if (!confirm('Are you sure you want to cancel this order?')) {
                return;
            }

            try {
                const response = await fetch(`/cancel-order/${orderId}`, {
                    method: 'POST'
                });

                const data = await response.json();

                if (data.success) {
                    // Update the order status
                    const statusElement = orderCard.querySelector('.order-status');
                    statusElement.className = 'order-status cancelled';
                    statusElement.textContent = 'Cancelled';

                    // Remove the cancel button
                    this.remove();

                    // Show success message
                    alert('Order cancelled successfully');
                } else {
                    alert(data.error || 'Failed to cancel order');
                }
            } catch (error) {
                console.error('Error:', error);
                alert('An error occurred while cancelling the order');
            }
        });
    });

    // Handle reordering
    document.querySelectorAll('.reorder-btn').forEach(button => {
        button.addEventListener('click', async function(e) {
            e.preventDefault();
            const orderCard = this.closest('.order-card');
            const orderId = orderCard.dataset.orderId;

            try {
                const response = await fetch(`/reorder/${orderId}`, {
                    method: 'POST'
                });

                const data = await response.json();

                if (data.success) {
                    // Redirect to cart
                    window.location.href = '/cart';
                } else {
                    alert(data.error || 'Failed to reorder items');
                }
            } catch (error) {
                console.error('Error:', error);
                alert('An error occurred while reordering items');
            }
        });
    });

    // Sort orders by date
    function sortOrders(order) {
        const ordersList = document.querySelector('.orders-list');
        if (!ordersList) return;

        const orders = Array.from(ordersList.children);
        orders.sort((a, b) => {
            const dateA = new Date(a.querySelector('.order-date').textContent);
            const dateB = new Date(b.querySelector('.order-date').textContent);
            return order === 'desc' ? dateB - dateA : dateA - dateB;
        });

        // Clear and re-append sorted orders
        ordersList.innerHTML = '';
        orders.forEach(order => ordersList.appendChild(order));
    }

    // Add sort controls if there are orders
    const ordersList = document.querySelector('.orders-list');
    if (ordersList && ordersList.children.length > 1) {
        const sortControls = document.createElement('div');
        sortControls.className = 'sort-controls';
        sortControls.innerHTML = `
            <label>Sort by date:</label>
            <select id="sort-order">
                <option value="desc">Newest first</option>
                <option value="asc">Oldest first</option>
            </select>
        `;

        ordersList.parentNode.insertBefore(sortControls, ordersList);

        // Add sort event listener
        document.getElementById('sort-order').addEventListener('change', function(e) {
            sortOrders(e.target.value);
        });

        // Initial sort
        sortOrders('desc');
    }
});