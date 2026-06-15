// Componente de Tarjeta temática
Vue.component('character-card', {
    props: ['character'],
    template: `
        <div class="card card-rm h-100 shadow-sm">
            <img :src="character.image || 'https://via.placeholder.com/300x300/24282F/FFFFFF?text=Sin+Foto'" 
                 class="card-img-top" 
                 alt="avatar" 
                 style="height: 220px; object-fit: cover;">
            <div class="card-body d-flex flex-column p-3">
                <h5 class="card-title fw-bold text-truncate mb-1" :title="character.name">{{ character.name }}</h5>
                
                <div class="mb-3 text-white-50 small">
                    <span class="status-dot" :class="dotColor"></span>
                    {{ character.status }}
                </div>
                
                <div class="mt-auto d-flex justify-content-center gap-2">
                    <button class="btn btn-outline-light btn-sm flex-fill" @click="$emit('edit', character)">Editar</button>
                    <button class="btn btn-outline-danger btn-sm flex-fill" @click="$emit('delete', character.id)">Borrar</button>
                </div>
            </div>
        </div>
    `,
    computed: {
        dotColor() {
            if (this.character.status === 'Alive') return 'status-alive';
            if (this.character.status === 'Dead') return 'status-dead';
            return 'status-unknown';
        }
    }
});

new Vue({
    el: '#app',
    data: {
        characters: [],
        searchQuery: '',
        statusFilter: '',
        alertMessage: '',
        showSearchMobile: false, 
        currentPage: 1,
        itemsPerPage: 10,
        showModal: false,
        isEditing: false,
        formData: { id: null, name: '', status: 'Alive', image: '' }
    },
    computed: {
        filteredCharacters() {
            return this.characters.filter(char => {
                const textMatch = char.name.toLowerCase().includes(this.searchQuery.toLowerCase());
                const statusMatch = this.statusFilter === '' || char.status === this.statusFilter;
                return textMatch && statusMatch;
            });
        },
        totalPages() {
            return Math.ceil(this.filteredCharacters.length / this.itemsPerPage) || 1;
        },
        paginatedCharacters() {
            const start = (this.currentPage - 1) * this.itemsPerPage;
            const end = start + this.itemsPerPage;
            return this.filteredCharacters.slice(start, end);
        }
    },
    watch: {
        searchQuery() { this.currentPage = 1; },
        statusFilter() { this.currentPage = 1; }
    },
    methods: {
        toggleSearch() {
            this.showSearchMobile = !this.showSearchMobile;
        },
        triggerAlert(message) {
            this.alertMessage = message;
            setTimeout(() => { this.alertMessage = ''; }, 3000);
        },
        async fetchInitialData() {
            let localData = JSON.parse(localStorage.getItem('rm_crud_vue'));
            if (!localData || localData.length === 0) {
                try {
                    const res1 = await axios.get('https://rickandmortyapi.com/api/character');
                    const res2 = await axios.get('https://rickandmortyapi.com/api/character?page=2');
                    
                    const combined = [...res1.data.results, ...res2.data.results];
                    
                    this.characters = combined.map(c => ({
                        id: c.id,
                        name: c.name,
                        status: c.status,
                        image: c.image
                    }));
                    this.saveCharactersToStorage();
                } catch (err) {
                    console.error("Error conectando con la dimensión del API:", err);
                }
            } else {
                this.characters = localData;
            }
        },
        saveCharactersToStorage() {
            localStorage.setItem('rm_crud_vue', JSON.stringify(this.characters));
        },
        openAddModal() {
            this.isEditing = false;
            this.formData = { id: null, name: '', status: 'Alive', image: '' };
            this.showModal = true;
        },
        openEditModal(character) {
            this.isEditing = true;
            this.formData = { ...character };
            this.showModal = true;
        },
        saveCharacter() {
            if (!this.formData.name.trim()) return;

            if (this.isEditing) {
                this.characters = this.characters.map(c => 
                    c.id === this.formData.id ? { ...this.formData } : c
                );
                this.triggerAlert('¡Personaje actualizado en la base de datos!');
            } else {
                const newChar = {
                    ...this.formData,
                    id: Date.now(),
                    image: this.formData.image || 'https://via.placeholder.com/300x300/24282F/97ce4c?text=Nuevo'
                };
                this.characters.unshift(newChar); 
                this.currentPage = 1;
                this.triggerAlert('¡Nuevo personaje descubierto y agregado!');
            }

            this.saveCharactersToStorage();
            this.showModal = false;
        },
        deleteCharacter(id) {
            this.characters = this.characters.filter(c => c.id !== id);
            this.saveCharactersToStorage();
            
            if (this.currentPage > this.totalPages) {
                this.currentPage = this.totalPages;
            }
        }
    },
    created() {
        this.fetchInitialData();
    }
});