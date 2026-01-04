// Variable bach nkhabiw l-data f l-RAM
let DB = {};
let tableMetadata = {};

// Function bach n-chargiw l-data mli t-hl l-page
function loadPersistedData() {
    const saved = localStorage.getItem('kh_calculator_data');
    if (saved) {
        document.getElementById('csvInput').value = saved;
        importData(false); // Charger l-data bla sawt
    }
}