document.addEventListener('DOMContentLoaded', function () {
    const foodCourtSelect = document.getElementById('id_food_court');
    const shopSelect = document.getElementById('id_shop');

    if (foodCourtSelect && shopSelect) {

        function fetchShops(foodCourtId, selectedShopId = null) {
            if (!foodCourtId) {
                shopSelect.innerHTML = '<option value="">---------</option>';
                return;
            }

            fetch(`/api/menu/ajax/shops/?food_court_id=${foodCourtId}`)
                .then(response => response.json())
                .then(data => {
                    shopSelect.innerHTML = '<option value="">---------</option>';
                    data.forEach(shop => {
                        const option = document.createElement('option');
                        option.value = shop.id;
                        option.textContent = shop.name;
                        if (shop.id.toString() === selectedShopId) {
                            option.selected = true;
                        }
                        shopSelect.appendChild(option);
                    });

                    if (typeof django !== 'undefined' && django.jQuery) {
                        django.jQuery(shopSelect).trigger('change');
                    }
                })
                .catch(error => console.error('Error fetching shops:', error));
        }

        // Handle change event
        foodCourtSelect.addEventListener('change', function () {
            fetchShops(this.value);
        });

        // Trigger on load to set up initial state
        if (foodCourtSelect.value) {
            fetchShops(foodCourtSelect.value, shopSelect.value);
        }
    }
});
