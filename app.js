const apiUrl = 'https://rickandmortyapi.com/api/character';
const charactersContainer = document.getElementById('characters');
const form = document.getElementById('character-form');

// Variable para saber si estamos editando o creando uno nuevo
let editingId = null; 

// Arranca la app: busca datos en LocalStorage o consume el API si está vacío
async function init() {
    let characters = JSON.parse(localStorage.getItem('characters'));
    
    if (!characters || characters.length === 0) {
        try {
            // Traemos solo 10 personajes para la prueba inicial
            const response = await axios.get(apiUrl);
            characters = response.data.results.slice(0, 10).map(c => ({
                id: c.id,
                name: c.name,
                status: c.status,
                image: c.image
            }));
            localStorage.setItem('characters', JSON.stringify(characters));
        } catch (error) {
            console.error("Error al cargar el API:", error);
        }
    }
    renderCharacters();
}

// Lee los datos guardados en el navegador
function getCharacters() {
    return JSON.parse(localStorage.getItem('characters')) || [];
}

// Guarda los datos en el navegador
function saveCharacters(characters) {
    localStorage.setItem('characters', JSON.stringify(characters));
}

// Dibuja las tarjetas en el HTML
function renderCharacters() {
    const characters = getCharacters();
    charactersContainer.innerHTML = ''; // Limpiamos antes de pintar
    
    characters.forEach(char => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <img src="${char.image || 'https://via.placeholder.com/150'}" alt="${char.name}">
            <h3>${char.name}</h3>
            <p>Estado: ${char.status}</p>
            <button class="btn-edit" onclick="editCharacter(${char.id})">Editar</button>
            <button class="btn-delete" onclick="deleteCharacter(${char.id})">Eliminar</button>
        `;
        charactersContainer.appendChild(card);
    });
}

// Maneja el clic de "Guardar" o "Actualizar" en el formulario
form.addEventListener('submit', (e) => {
    e.preventDefault(); // Evita que la página se recargue
    
    const name = document.getElementById('name').value;
    const status = document.getElementById('status').value;
    const image = document.getElementById('image').value;
    let characters = getCharacters();

    if (editingId) {
        // Si hay un ID, actualiza el personaje existente
        characters = characters.map(c => 
            c.id === editingId ? { ...c, name, status, image } : c
        );
        editingId = null;
        document.getElementById('submit-btn').textContent = 'Guardar';
    } else {
        // Si no hay ID, crea un personaje nuevo
        const newChar = {
            id: Date.now(), // Usamos la fecha como ID único rápido
            name,
            status,
            image: image || 'https://via.placeholder.com/150'
        };
        characters.push(newChar);
    }

    saveCharacters(characters);
    form.reset(); // Limpia los inputs
    renderCharacters(); // Vuelve a pintar la lista
});

// Borra un personaje filtrando su ID
function deleteCharacter(id) {
    let characters = getCharacters();
    characters = characters.filter(c => c.id !== id);
    saveCharacters(characters);
    renderCharacters();
}

// Llena el formulario con los datos del personaje a editar
function editCharacter(id) {
    const characters = getCharacters();
    const char = characters.find(c => c.id === id);
    
    if (char) {
        document.getElementById('name').value = char.name;
        document.getElementById('status').value = char.status;
        document.getElementById('image').value = char.image;
        
        editingId = char.id;
        document.getElementById('submit-btn').textContent = 'Actualizar';
    }
}

// Ejecutamos la función de arranque
init();