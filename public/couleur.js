document.addEventListener('DOMContentLoaded', () => {
    const day = new Date().getDate();
    const header = document.querySelector('header');
    const footer = document.querySelector('footer');

    if (day % 2 === 0) {
        header.style.background = '#ff4d4d'; // Rouge pour les jours pairs
        footer.style.background = '#ff4d4d';
    } else {
        header.style.background = '#4caf50'; // Vert pour les jours impairs
        footer.style.background = '#4caf50';
    }
});
