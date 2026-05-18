const API_URL = 'https://restcountries.com/v3.1/all?fields=name,capital,population,region,flags';

let allCountries = [];

const searchInput = document.getElementById('searchInput');
const regionFilter = document.getElementById('regionFilter');
const sortSelect = document.getElementById('sortSelect');
const countriesGrid = document.getElementById('countriesGrid');
const loadingEl = document.getElementById('loading');
const errorEl = document.getElementById('error');
const emptyEl = document.getElementById('empty');
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modalBody');
const closeBtn = document.querySelector('.close-btn');

searchInput.addEventListener('input', filterAndSortCountries);
regionFilter.addEventListener('change', filterAndSortCountries);
sortSelect.addEventListener('change', filterAndSortCountries);

closeBtn.addEventListener('click', () => {
    modal.style.display = 'none';
});

modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});

loadCountries();

async function loadCountries() {
    loadingEl.style.display = 'block';
    errorEl.style.display = 'none';
    emptyEl.style.display = 'none';

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error('Не удалось загрузить данные');
        }

        const data = await response.json();
        allCountries = data;

        filterAndSortCountries();
    } catch (err) {
        errorEl.textContent = 'Ошибка: ' + err.message;
        errorEl.style.display = 'block';
    } finally {
        loadingEl.style.display = 'none';
    }
}

function filterAndSortCountries() {
    const searchText = searchInput.value.toLowerCase();
    const selectedRegion = regionFilter.value;
    const sortValue = sortSelect.value;

    let filtered = allCountries.filter(country => {
        const nameMatch = country.name.common.toLowerCase().includes(searchText);

        let regionMatch = true;
        if (selectedRegion !== '') {
            regionMatch = country.region === selectedRegion;
        }

        return nameMatch && regionMatch;
    });

    if (sortValue === 'name-asc') {
        filtered.sort((a, b) => a.name.common.localeCompare(b.name.common));
    } else if (sortValue === 'name-desc') {
        filtered.sort((a, b) => b.name.common.localeCompare(a.name.common));
    } else if (sortValue === 'population-desc') {
        filtered.sort((a, b) => b.population - a.population);
    } else if (sortValue === 'population-asc') {
        filtered.sort((a, b) => a.population - b.population);
    }

    renderCountries(filtered);
}

function renderCountries(countries) {
    countriesGrid.innerHTML = '';

    if (countries.length === 0) {
        emptyEl.style.display = 'block';
        return;
    } else {
        emptyEl.style.display = 'none';
    }

    for (let i = 0; i < countries.length; i++) {
        const country = countries[i];

        const card = document.createElement('div');
        card.className = 'country-card';

        const capital = country.capital ? country.capital[0] : 'Нет данных';

        card.innerHTML = `
            <img src="${country.flags.svg}" alt="flag" class="country-flag">
            <div class="country-info">
                <h2>${country.name.common}</h2>
                <p><strong>Столица:</strong> ${capital}</p>
                <p><strong>Регион:</strong> ${country.region}</p>
                <p><strong>Население:</strong> ${country.population.toLocaleString()}</p>
            </div>
        `;

        card.addEventListener('click', () => {
            showCountryDetails(country);
        });

        countriesGrid.appendChild(card);
    }
}

function showCountryDetails(country) {
    const capital = country.capital ? country.capital.join(', ') : 'Нет данных';
    const subregion = country.subregion || 'Нет данных';
    const area = country.area ? country.area.toLocaleString() : 'Нет данных';
    const languages = country.languages ? Object.values(country.languages).join(', ') : 'Нет данных';
    const currencies = country.currencies ? Object.values(country.currencies).map(c => c.name).join(', ') : 'Нет данных';
    const borders = country.borders ? country.borders.join(', ') : 'Нет границ';

    modalBody.innerHTML = `
        <div class="country-detail">
            <img src="${country.flags.svg}" alt="flag" class="detail-flag">
            <h2>${country.name.common}</h2>
            <p><strong>Официальное название:</strong> ${country.name.official}</p>
            <p><strong>Столица:</strong> ${capital}</p>
            <p><strong>Регион:</strong> ${country.region}</p>
            <p><strong>Субрегион:</strong> ${subregion}</p>
            <p><strong>Население:</strong> ${country.population.toLocaleString()}</p>
            <p><strong>Площадь:</strong> ${area} км²</p>
            <p><strong>Языки:</strong> ${languages}</p>
            <p><strong>Валюты:</strong> ${currencies}</p>
            <p><strong>Границы:</strong> ${borders}</p>
        </div>
    `;

    modal.style.display = 'flex';
}