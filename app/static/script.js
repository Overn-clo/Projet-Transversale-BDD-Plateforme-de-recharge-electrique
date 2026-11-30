const API_URL = "/api";

async function loadStats() {
    try {
        const response = await fetch(API_URL + "/stats");
        if (!response.ok) {
            throw new Error("Erreur stats");
        }

        const stats = await response.json();

        document.getElementById("total-stations").textContent = stats.total_stations ?? "-";
        document.getElementById("available-chargers").textContent = stats.bornes_disponibles ?? "-";
        document.getElementById("total-sessions").textContent = stats.total_bornes ?? "-";
        document.getElementById("open-incidents").textContent = stats.incidents_ouverts ?? "-";
    } catch (error) {
        console.log(error);
    }
}

// Charger la liste des stations (avec filtre ville)
async function loadStations(ville = "") {
    const liste = document.getElementById("stations-list");
    liste.innerHTML = "<p>Chargement des stations...</p>";

    try {
        let url = API_URL + "/stations";
        if (ville != "") {
            url += "?ville=" + encodeURIComponent(ville);
        }

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error("Erreur stations");
        }

        const stations = await response.json();
        liste.innerHTML = "";

        if (stations.length == 0) {
            liste.innerHTML = "<p>Aucune station trouvée.</p>";
            return;
        }

        for (let station of stations) {
            const div = document.createElement("div");
            div.className = "station";

            const infos = document.createElement("div");

            const nom = document.createElement("h3");
            nom.textContent = station.nom_station || station.code_station;

            const adresse = document.createElement("p");
            adresse.textContent = station.adresse + ", " + station.ville;

            const dispo = document.createElement("p");
            dispo.className = "dispo";
            dispo.textContent = (station.bornes_disponibles ?? 0) + " borne(s) disponible(s)";

            infos.appendChild(nom);
            infos.appendChild(adresse);
            infos.appendChild(dispo);

            const bouton = document.createElement("button");
            bouton.className = "btn btn-vert";
            bouton.textContent = "Voir les bornes";
            bouton.onclick = function () {
                loadChargers(station.id_station);
            };

            div.appendChild(infos);
            div.appendChild(bouton);
            liste.appendChild(div);
        }
    } catch (error) {
        console.log(error);
        liste.innerHTML = "<p>Erreur lors du chargement des stations.</p>";
    }
}

// Renvoie la classe CSS en fonction de l'état de la borne
function getClasseEtat(etat) {
    if (!etat) return "";
    etat = etat.toLowerCase();

    if (etat.includes("dispo")) return "etat-dispo";
    if (etat.includes("occup") || etat.includes("charge")) return "etat-occupe";
    if (etat.includes("hors") || etat.includes("panne") || etat.includes("maint")) return "etat-hs";
    return "";
}

// Charger les bornes d'une station
async function loadChargers(stationId) {
    const panel = document.getElementById("chargers-panel");
    const titre = document.getElementById("chargers-title");
    const liste = document.getElementById("chargers-list");

    panel.classList.remove("hidden");
    titre.textContent = "Bornes de la station #" + stationId;
    liste.innerHTML = "<p>Chargement des bornes...</p>";

    try {
        const response = await fetch(API_URL + "/stations/" + stationId + "/bornes");
        if (!response.ok) {
            throw new Error("Erreur bornes");
        }

        const data = await response.json();
        const bornes = data.bornes || [];

        if (data.station) {
            titre.textContent = "Bornes de " + (data.station.nom_station || data.station.code_station);
        }

        liste.innerHTML = "";

        if (bornes.length == 0) {
            liste.innerHTML = "<p>Aucune borne pour cette station.</p>";
            return;
        }

        const table = document.createElement("table");

        // En-tête du tableau
        const entete = document.createElement("tr");
        const colonnes = ["Code borne", "Puissance", "Connecteur", "État"];
        for (let col of colonnes) {
            const th = document.createElement("th");
            th.textContent = col;
            entete.appendChild(th);
        }
        table.appendChild(entete);

        // Une ligne par borne
        for (let borne of bornes) {
            const tr = document.createElement("tr");

            const tdCode = document.createElement("td");
            tdCode.textContent = borne.code_borne;

            const tdPuissance = document.createElement("td");
            tdPuissance.textContent = borne.puissance_kw != null ? borne.puissance_kw + " kW" : "-";

            const tdConnecteur = document.createElement("td");
            tdConnecteur.textContent = borne.connecteur || "-";

            const tdEtat = document.createElement("td");
            const badge = document.createElement("span");
            badge.className = "etat " + getClasseEtat(borne.etat);
            badge.textContent = borne.etat || "-";
            tdEtat.appendChild(badge);

            tr.appendChild(tdCode);
            tr.appendChild(tdPuissance);
            tr.appendChild(tdConnecteur);
            tr.appendChild(tdEtat);
            table.appendChild(tr);
        }

        liste.appendChild(table);
        panel.scrollIntoView({ behavior: "smooth" });
    } catch (error) {
        console.log(error);
        liste.innerHTML = "<p>Erreur lors du chargement des bornes.</p>";
    }
}

// Recherche par ville
document.getElementById("city-search").addEventListener("input", function (e) {
    loadStations(e.target.value.trim());
});

// Bouton fermer
document.getElementById("close-chargers").addEventListener("click", function () {
    document.getElementById("chargers-panel").classList.add("hidden");
});

// Au chargement de la page
loadStats();
loadStations();