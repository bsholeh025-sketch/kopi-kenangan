document.addEventListener('alpine:init', () => {
    Alpine.data('products', () => ({
        selectedItem: null,
        items: [
            { id: 1, name: 'Robusta Brazil', img: '1.jpg', price: 20000, oldPrice: 25000, description: 'Biji kopi Robusta pilihan dengan karakter rasa kuat, body tebal, dan aroma cokelat panggang.' },
            { id: 2, name: 'Arabica Blend', img: '2.jpg', price: 25000, oldPrice: 30000, description: 'Perpaduan biji Arabica pilihan dengan tingkat keasaman seimbang dan aroma floral yang lembut.' },
            { id: 3, name: 'Primo Passo', img: '3.jpg', price: 30000, oldPrice: 35000,description: 'Racikan house blend khas untuk sajian espresso maupun kopi susu gula aren yang nikmat.' },
            { id: 4, name: 'Aceh Gayo', img: '4.jpg', price: 35000, oldPrice: 40000,description: 'Kopi single origin dataran tinggi Gayo dengan cita rasa rempah khas dan aftertaste bersih.' },
            { id: 5, name: 'Sumatra Mandheling', img: '5.jpg', price: 40000, oldPrice: 45000, description: 'Kopi Sumatra berkarakter earthy dan herbal dengan kekentalan tinggi serta tingkat keasaman rendah.' },
        ],
        openModal(item) {
            this.selectedItem = item;
        },
    }));

    Alpine.store('cart', {
        items: [],
        total: 0,
        quantity: 0,
        add(newItem) {
            const cartItem = this.items.find((item) => item.id === newItem.id);

            if (!cartItem) {
                this.items.push({ ...newItem, quantity: 1, total: newItem.price });
                this.quantity++;
                this.total += newItem.price;
            } else {
                this.items = this.items.map((item) => {
                    if (item.id !== newItem.id) {
                        return item;
                    } else {
                        item.quantity++;
                        item.total = item.price * item.quantity;
                        this.quantity++;
                        this.total += item.price;
                        return item;
                    }
                });
            }
        },
        remove(id) {
            const cartItem = this.items.find((item) => item.id === id);

            if (cartItem.quantity > 1) {
                this.items = this.items.map((item) => {
                    if (item.id !== id) {
                        return item;
                    } else {
                        item.quantity--;
                        item.total = item.price * item.quantity;
                        this.quantity--;
                        this.total -= item.price;
                        return item;
                    }
                });
            } else if (cartItem.quantity === 1) {
                this.items = this.items.filter((item) => item.id !== id);
                this.quantity--;
                this.total -= cartItem.price;
            }
        },
    });
});

// Validasi Form & Checkout ke WhatsApp
const checkoutButton = document.querySelector('.checkout-button');
const form = document.querySelector('#checkoutForm');

if (form && checkoutButton) {
    checkoutButton.disabled = true;

    form.addEventListener('keyup', function () {
        let isComplete = true;
        for (let i = 0; i < form.elements.length; i++) {
            if (form.elements[i].type !== 'hidden' && form.elements[i].type !== 'submit') {
                if (form.elements[i].value.trim() === '') {
                    isComplete = false;
                    break;
                }
            }
        }
        if (isComplete) {
            checkoutButton.disabled = false;
            checkoutButton.classList.remove('disabled');
        } else {
            checkoutButton.disabled = true;
            checkoutButton.classList.add('disabled');
        }
    });

    // Kirim data saat tombol checkout diklik
    checkoutButton.addEventListener('click', function (e) {
        e.preventDefault();
        const formData = new FormData(form);
        const data = new URLSearchParams(formData);
        const objData = Object.fromEntries(data);
        const message = formatMessage(objData);

        // Ganti nomor 6281234567890 dengan nomor WhatsApp kamu sendiri
        const phoneNumber = '6281234567890';
        window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, '_blank');
    });
}

// Format pesan WhatsApp
const formatMessage = (obj) => {
    return `Data Customer
Nama: ${obj.name}
Email: ${obj.email}
No HP: ${obj.phone}

Data Pesanan:
${JSON.parse(obj.items)
            .map((item) => `- ${item.name} (${item.quantity} x ${rupiah(item.price)})`)
            .join('\n')}

TOTAL: ${rupiah(obj.total)}
Terima kasih.`;
};

// Konversi ke Rupiah
const rupiah = (number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(number);
};