document.addEventListener('DOMContentLoaded', () => {
	for (let message of document.querySelectorAll('#messages .message')) {
		setTimeout(() => message.remove(), 5000);
	}
});
