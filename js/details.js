document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("characterDetail");
  const urlParams = new URLSearchParams(window.location.search);
  const characterId = urlParams.get("id");

  if (!characterId) {
    container.innerHTML = "<p>No character ID provided!</p>";
    return;
  }

  fetch(`https://rickandmortyapi.com/api/character/${characterId}`)
    .then(res => res.json())
    .then(data => renderCharacterDetail(data))
    .catch(err => {
      console.error("Error fetching character:", err);
      container.innerHTML = "<p>Character not found!</p>";
    });


  // -----------------------------------
  // Función que pinta la tarjeta
  // -----------------------------------

  async function renderCharacterDetail(char) {
    const speciesClass = char.species.toLowerCase().replace(/\s+/g, "-");
    const formattedId = char.id.toString().padStart(3, "0");

    // Estructura principal de la tarjeta
    const card = document.createElement("div");
    card.classList.add("character-card");

    card.innerHTML = `
        <div class="card-info">
          <div class="image">
            <img src="${char.image}" alt="${char.name}">
          </div>
          <div class="main-details">
            <div class="header-details">
              <div class="name"><span class="label">Name:</span> ${char.name}</div>
              <p class="status">
                <span class="label">Status:</span> 
                <span class="status-indicator" style="background-color: ${getStatusColor(char.status)};"></span> 
                ${char.status}
              </p>
            </div>
            <div class="details-columns">
              <div class="details-column">
                <p><span class="label">ID:</span> <span class="id-number type-all">${formattedId}</span></p>
                <p><span class="label">Species:</span> <span class="type ${speciesClass}">${char.species}</span></p>
                <p><span class="label">Gender:</span> ${char.gender}</p>
              </div>
              <div class="details-column">
                <p><span class="label">Type:</span> ${char.type || "Unknown"}</p>
                <p><span class="label">First seen in:</span> ${char.origin.name}</p>
                <p><span class="label">Last known location:</span> ${char.location.name}</p>
              </div>
            </div>
          </div>
        </div>
        <div class="episodes-box">
          <h3>Episodes</h3>
          <div class="episodes-grid"></div>
        </div>
      `;

    function getStatusColor(status) {
      if (status === "Alive") return "green";
      if (status === "Dead") return "red";
      return "gray";
    }

    container.appendChild(card);
    const episodesGrid = card.querySelector(".episodes-grid");

    // -----------------------------------
    // Cargar episodios 
    // -----------------------------------
    const episodesPromises = char.episode.map(url => fetch(url).then(res => res.json())); // char.episode es array con URLs de los episodios donde sale el personaje 
    const episodes = await Promise.all(episodesPromises); // Esperamos a que todos los episodios se descarguen antes de seguir

    episodes.forEach((episode) => {
      const episodeChip = document.createElement("div");
      episodeChip.classList.add("episode-chip");

      episodeChip.innerHTML = `
          <p class="episode-number">${episode.episode}</p>
          <p class="episode-name">${episode.name}</p>
        `;

      episodesGrid.appendChild(episodeChip);
    });
  }


  // -----------------------------------
  // Botones Header y Buscador
  // -----------------------------------
  const botonesHeader = document.querySelectorAll(".btn-header");
  const searchButton = document.querySelector(".btn-search");
  const searchInput = document.querySelector(".filter");

  botonesHeader.forEach(boton => {
    boton.addEventListener("click", (event) => {
      const botonId = event.currentTarget.id;

      if (botonId === "view-all") {
        window.location.href = "./index.html";
      } else {
        window.location.href = `./index.html?filter=${botonId}`;
      }
    });
  });

  function searchRedirect() {
    const name = searchInput.value.trim();

    if (name === "") {
      alert("Please enter a character name!");
      return;
    }

    window.location.href = `./index.html?search=${name}`;
  }

  searchButton.addEventListener("click", searchRedirect);

  searchInput.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
      searchRedirect();
    }
  });
});
