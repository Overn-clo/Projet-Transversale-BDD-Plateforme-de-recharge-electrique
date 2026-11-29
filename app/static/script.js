
async function chargerStats() {
    try {
        const response = await fetch("/api/stats");

        if (!response.ok) {
            throw new Error("Erreur statistiques");
        }

        const stats = await response.json();

        document.getElementById("total-stations").textContent =
            stats.total_stations;

        document.getElementById("total-bornes").textContent =
            stats.total_bornes;

        document.getElementById("bornes-disponibles").textContent =
            stats.bornes_disponibles;

        document.getElementById("incidents-ouverts").textContent =
            stats.incidents_ouverts;

    } catch (error) {
        document.getElementById("message").textContent =
            "Impossible de charger les statistiques.";
    }
}


async function chargerStations() {
    const ville = document.getElementById("filtre-ville").value.trim();

    const url = ville
        ? `/api/stations?ville=${encodeURIComponent(ville)}`
        : "/api/stations";

    const container = document.getElementById("stations");
    const message = document.getElementById("message");

    container.textContent = "Chargement...";
    message.textContent = "";

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Erreur stations");
        }

        const stations = await response.json();

        container.replaceChildren();

        if (stations.length === 0) {
            container.textContent = "Aucune station trouvée.";
            return;
        }

        stations.forEach(station => {
            const card = document.createElement("div");
            card.className = "card station";

            const titre = document.createElement("h3");
            titre.textContent = station.nom_station;

            const villeTexte = document.createElement("p");
            villeTexte.textContent =
                `${station.code_station} — ${station.ville}`;

            const compteurs = document.createElement("p");
            compteurs.textContent =
                `Bornes : ${station.total_bornes} | Disponibles : ${station.bornes_disponibles} | Maintenance : ${station.bornes_maintenance} | Hors service : ${station.bornes_hors_service}`;

            const bouton = document.createElement("button");
            bouton.textContent = "Voir les bornes";
            bouton.onclick = () =>
                chargerBornes(station.id_station);

            card.append(titre, villeTexte, compteurs, bouton);
            container.appendChild(card);
        });

    } catch (error) {
        message.textContent =
            "Impossible de charger les stations.";
        container.textContent = "";
    }
}


async function chargerBornes(id) {
    const container = document.getElementById("detail-bornes");

    container.textContent = "Chargement des bornes...";

    try {
        const response = await fetch(`/api/stations/${id}/bornes`);

        if (response.status === 404) {
            throw new Error("Station introuvable.");
        }

        if (response.status === 503) {
            throw new Error("Base de données temporairement indisponible.");
        }

        if (!response.ok) {
            throw new Error("Erreur lors du chargement des bornes.");
        }

        const resultat = await response.json();

        container.replaceChildren();

        const titre = document.createElement("h3");
        titre.textContent = resultat.station.nom_station;

        container.appendChild(titre);

        if (resultat.bornes.length === 0) {
            container.append("Aucune borne dans cette station.");
            return;
        }

        resultat.bornes.forEach(borne => {
            const element = document.createElement("div");
            element.className = "borne";

            element.textContent =
                `${borne.code_borne} — ${borne.puissance_kw} kW — ${borne.connecteur} — ${borne.etat}`;

            container.appendChild(element);
        });

    } catch (error) {
        container.textContent = error.message;
    }
}


// EVENEMENT DU BOUTON DE RECHERCHE

document.getElementById("btn-rechercher")
    .addEventListener("click", chargerStations);


// CHARGEMENT INITIAL

chargerStats();
chargerStations();
