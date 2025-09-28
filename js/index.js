document.addEventListener("DOMContentLoaded", function () {
    let currentPage = 1;
    const URL = "https://rickandmortyapi.com/api/character";
    const listAll = document.getElementById("listAll");
    const prevBtn = document.getElementById("prevBtn");
    const nextBtn = document.getElementById("nextBtn");
    const buttonsHeader = document.querySelectorAll(".btn-header");
    const searchInput = document.querySelector(".filter");
    const searchButton = document.querySelector(".btn-search");
    const pageIndicator = document.getElementById("pageIndicator");
    let filteredCharacters = []; // Resultados filtrados
    let currentFilteredPage = 1; // Página actual de los filtrados
    const itemsPerPage = 20;
    let isFiltering = false;
    let isSearching = false;

    // Nuevo: Revisar URL params al cargar
    const params = new URLSearchParams(window.location.search);
    const searchParam = params.get("search");
    const filterParam = params.get("filter");

    // Mapa de especies -- Necesario para que el filtrado por especies funcione correctamente
    const speciesMap = { //Clave (YO) : Valor (API)
        "human": "Human",
        "humanoid": "Humanoid",
        "alien": "Alien",
        "robot": "Robot",
        "mythological": "Mythological Creature",
        "animal": "Animal",
        "poopybutthole": "Poopybutthole",
        "cronenberg": "Cronenberg",
        "disease": "Disease",
        "unknown": "unknown"
    };

    // ---------------------------------
    // 1. Lógica inicial según parámetros
    // ---------------------------------
    if (searchParam) {
        isSearching = true;
        searchCharacterByName(searchParam, currentPage);
    } else if (filterParam) {
        isFiltering = true;
        getCharactersBySpecies(filterParam);
    } else {
        fetchCharacters(currentPage);
    }

    // ---------------------------------
    // 2. FETCH NORMAL DE PERSONAJES POR PÁGINA
    // ---------------------------------
    async function fetchCharacters(page) {
        isFiltering = false;
        isSearching = false;
        try {
            const response = await fetch(`${URL}?page=${page}`);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            listAll.innerHTML = "";
            data.results.forEach(char => showCharacter(char));

            prevBtn.disabled = !data.info.prev;
            nextBtn.disabled = !data.info.next;
            pageIndicator.textContent = `Page ${currentPage} of ${data.info.pages}`;

        } catch (error) {
            console.error("Error fetching characters:", error);
            listAll.innerHTML = `<p>Error loading characters. Please try again later.</p>`;
            pageIndicator.textContent = "";
            prevBtn.disabled = true;
            nextBtn.disabled = true;
        }
    }

    // ---------------------------------
    // 3. FILTRADO POR ESPECIE
    // ---------------------------------
    async function getCharactersBySpecies(speciesId) { // IMPORTANTE: El filtrado no se ha realizado con el endpoint de species de la API porque no funciona correctamente, devuelve coincidencias parciales (Ej. en Human devuelve Humanoid)
        isFiltering = true;
        isSearching = false;

        let url = URL;
        let allCharacters = []; // Creo array vacío que va a crear lista de personajes

        const speciesName = speciesMap[speciesId]; // Recupero el nombre de la especie que devuelve la API y lo meto en speciesName, para ello paso la clave a speciesMap[]*

        // Traer todos los personajes
        while (url) {
            const response = await fetch(url);
            const data = await response.json();
            allCharacters = allCharacters.concat(data.results);
            url = data.info.next; // Cuando next sea Null, URL será false y salimos del bucle
        }

        filteredCharacters = allCharacters.filter(char => {
            return char.species.toLowerCase() === speciesName.toLowerCase();
        }); // Recorremos el array allCharacters y para cada personaje comparamos el nombre de su especie (pasado a minúsculas) con speciesName*

        currentFilteredPage = 1;
        displayFilteredCharacters();
    }

    function displayFilteredCharacters() {
        listAll.innerHTML = "";

        const totalPages = Math.ceil(filteredCharacters.length / itemsPerPage);

        const start = (currentFilteredPage - 1) * itemsPerPage; // Para saber cuántos resultados hemos mostrado hasta ahora
        const end = start + itemsPerPage; // Para ver hasta qué personaje toca mostrar en la página actual

        const charactersToDisplay = filteredCharacters.slice(start, end); // Cogemos un pedazo del Array (el que se va a mostrar en esa página)

        charactersToDisplay.forEach(char => showCharacter(char));

        pageIndicator.textContent = `Page ${currentFilteredPage} of ${totalPages}`;
        prevBtn.disabled = currentFilteredPage === 1;
        nextBtn.disabled = currentFilteredPage === totalPages;
    }

    // ---------------------------------
    // 4. BÚSQUEDA POR NOMBRE
    // ---------------------------------
    async function searchCharacterByName(name, page) {
        isFiltering = false;
        isSearching = true;

        const url = `${URL}/?name=${name}&page=${page}`; // La API está preparada para buscar coincidencias parciales (busqueda de substring)
        listAll.innerHTML = "";

        try {
            const response = await fetch(url);

            if (!response.ok) {
                listAll.innerHTML = `<p>No characters found with the name "${name}".</p>`;
                pageIndicator.textContent = "";
                prevBtn.disabled = true;
                nextBtn.disabled = true;
                return;
            }

            const data = await response.json();

            data.results.forEach(char => showCharacter(char));

            prevBtn.disabled = !data.info.prev;
            nextBtn.disabled = !data.info.next;
            pageIndicator.textContent = `Page ${currentPage} of ${data.info.pages}`;

        } catch (error) {
            console.error("Error fetching character by name:", error);
            listAll.innerHTML = `<p>Something went wrong. Please try again.</p>`;
            pageIndicator.textContent = "";
        }
    }

    // ---------------------------------
    // 5. MOSTRAR CADA PERSONAJE
    // ---------------------------------
    function showCharacter(char) {
        function formatId(id) {
            return id.toString().padStart(3, "0");
        }

        const link = document.createElement("a");
        link.href = `details.html?id=${char.id}`;
        link.style.textDecoration = "none";
        link.style.color = "inherit";

        const div = document.createElement("div");
        div.classList.add("character");

        let speciesClass = char.species.toLowerCase().replace(/\s+/g, "-"); // Me creo clase CSS dinámica que va en función de la especie

        div.innerHTML = `
            <div class="character-image"><img src="${char.image}" alt="${char.name}"></div>
            <div class="character-info">
                <div class="name-container">
                    <p class="id-number">#${formatId(char.id)}</p>
                    <h2 class="character-name">${char.name}</h2>  
                </div>
                <div class="character-more">
                    <div class="character-type">
                        <p class="type ${speciesClass}">${char.species}</p>
                    </div>
                    <p class="status">
                        <span class="status-indicator" style="background-color: ${getStatusColor(char.status)};"></span>${char.status}
                    </p>
                </div>
                <div>
                    <p class="last-location">Last seen in: ${char.location.name}</p>
                </div>
            </div>
        `;

        link.appendChild(div);
        listAll.append(link);
    }

    function getStatusColor(status) {
        if (status === "Alive") return "green";
        if (status === "Dead") return "red";
        return "gray";
    }

    // ---------------------------------
    // 6. BOTONES DE PAGINACIÓN
    // ---------------------------------
    prevBtn.addEventListener("click", () => {
        if (isFiltering) {
            if (currentFilteredPage > 1) {
                currentFilteredPage--;
                displayFilteredCharacters();
            }
        } else if (isSearching) {
            if (currentPage > 1) {
                currentPage--;
                searchCharacterByName(searchParam, currentPage);
            }

        } else {
            if (currentPage > 1) {
                currentPage--;
                fetchCharacters(currentPage);
            }
        }
    });

    nextBtn.addEventListener("click", () => {
        if (isFiltering) {
            currentFilteredPage++;
            displayFilteredCharacters();
        } else if (isSearching) {
            currentPage++;
            searchCharacterByName(searchParam, currentPage);
        } else {
            currentPage++;
            fetchCharacters(currentPage);
        }
    });

    // ---------------------------------
    // 7. BOTONES DEL HEADER PARA FILTRAR
    // ---------------------------------
    buttonsHeader.forEach(button => {
        button.addEventListener("click", (event) => {
            const buttonId = event.currentTarget.id;

            if (buttonId === "view-all") {
                isFiltering = false;
                currentPage = 1;
                // Redirigimos sin filtros
                window.location.href = "./index.html";
            } else {
                isFiltering = true;
                isSearching = false;
                // Redirigimos con filtro en la URL
                window.location.href = `./index.html?filter=${buttonId}`;
            }
        });
    });

    // ---------------------------------
    // 8. BUSCADOR POR NOMBRE (INPUT + BOTÓN)
    // ---------------------------------

    searchButton.addEventListener("click", searchRedirect);

    searchInput.addEventListener("keypress", (event) => {
        if (event.key === "Enter") {
            searchRedirect();
        }
    });


    function searchRedirect() {
        const name = searchInput.value.trim();

        if (name === "") {
            alert("Please enter a character name!");
            return;
        }

        // Redirigir a index con search param
        window.location.href = `./index.html?search=${name}`;
    }

});
