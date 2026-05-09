const CART_STORAGE_KEY = 'scoobys-cafe-cart';

function openpopup() {
	const popup = document.getElementById('popup');
	if (popup) {
		popup.classList.add('open-popup');
	}
}

function closepopup() {
	const popup = document.getElementById('popup');
	if (popup) {
		popup.classList.remove('open-popup');
	}
}

function clearCart() {
	localStorage.removeItem(CART_STORAGE_KEY);
}

document.addEventListener('DOMContentLoaded', () => {
	const paymentForm = document.getElementById('paymentForm');

	paymentForm.addEventListener('submit', (event) => {
		event.preventDefault();

		const cardNumber = document.getElementById('cardNumber').value.trim();
		const cardName = document.getElementById('cardName').value.trim();
		const expiryDate = document.getElementById('expiryDate').value.trim();
		const cvv = document.getElementById('cvv').value.trim();

		if (!cardNumber || !cardName || !expiryDate || !cvv) {
			alert('Please complete all payment fields.');
			return;
		}

		clearCart();
		openpopup();
		paymentForm.reset();
	});
});
