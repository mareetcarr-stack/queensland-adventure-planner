
"use strict";

/*
 * Adventure Planner — Discover Results Map
 *
 * On Discover, the map displays only the current search results
 * supplied by discover.js.
 *
 * On the standalone Map page, the existing region/category browsing
 * behaviour is retained.
 *
 * Locations are approximate destination coordinates.
 */

(() => {
    const LOCATIONS = {
        "Redcliffe": [-27.230, 153.113],
        "Woody Point": [-27.256, 153.104],
        "Bribie Island": [-27.064, 153.158],
        "Maleny": [-26.760, 152.850],
        "Noosa": [-26.395, 153.091],
        "Kenilworth": [-26.592, 152.728],
        "Woombye": [-26.661, 152.962],
        "Scarborough": [-27.201, 153.109],
        "Wellington Point": [-27.483, 153.244],
        "Shorncliffe": [-27.327, 153.081],
        "Wynnum": [-27.445, 153.175],
        "South Brisbane": [-27.481, 153.021],
        "Brisbane City": [-27.469, 153.025],
        "New Farm": [-27.468, 153.047],
        "Kangaroo Point": [-27.481, 153.036],
        "Mount Coot-tha": [-27.477, 152.976],
        "Buddina": [-26.696, 153.132],
        "Eumundi": [-26.477, 152.951],
        "Mooloolaba": [-26.681, 153.119],
        "Caloundra": [-26.803, 153.131],
        "Beerburrum": [-26.956, 152.962],
        "North Stradbroke Island": [-27.520, 153.430],
        "Moreton Island": [-27.170, 153.400],
        "Cleveland": [-27.525, 153.265],
        "Sandstone Point": [-27.080, 153.145],
        "Burleigh Heads": [-28.088, 153.452],
        "Southport": [-27.967, 153.415],
        "Tamborine Mountain": [-27.930, 153.190],
        "Byron Bay": [-28.647, 153.602],
        "Lennox Head": [-28.791, 153.594],
        "Brunswick Heads": [-28.541, 153.545],
        "North Tumbulgum": [-28.304, 153.465],
        "Tintenbar": [-28.797, 153.513],
        "Bangalow": [-28.686, 153.522],
        "Montecollum": [-28.574, 153.459],
        "Nightcap National Park": [-28.570, 153.330],
        "Wivenhoe Dam": [-27.395, 152.608],
        "Mount Mee": [-27.080, 152.750],
        "Dayboro": [-27.196, 152.825],
        "Hamilton": [-27.439, 153.066],
        "Biggera Waters": [-27.927, 153.400],
        "Beerwah": [-26.858, 152.961],
        "Oxenford": [-27.891, 153.313],
        "Margate": [-27.243, 153.106],
        "Nudgee Beach": [-27.347, 153.105],
        "Coolum Beach": [-26.528, 153.091],
        "Peregian Beach": [-26.480, 153.096],
        "Point Danger": [-28.166, 153.548],
        "Currumbin Valley": [-28.181, 153.420],
        "Tallebudgera Creek": [-28.112, 153.456],
        "Samford": [-27.372, 152.886]
    };

    function loadLeaflet() {
        if (window.L) return Promise.resolve();

        if (window.adventureLeafletLoading) {
            return window.adventureLeafletLoading;
        }

        window.adventureLeafletLoading = new Promise((resolve, reject) => {
            if (!document.querySelector("#leaflet-css")) {
                const css = document.createElement("link");
                css.id = "leaflet-css";
                css.rel = "stylesheet";
                css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
                document.head.appendChild(css);
            }

            const script = document.createElement("script");
            script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
            script.onload = resolve;
            script.onerror = () => reject(new Error("Unable to load Leaflet."));
            document.head.appendChild(script);
        });

        return window.adventureLeafletLoading;
    }

    function initialise() {
        if (!window.AdventurePlanner) return;
        if (document.getElementById("adventure-map-section")) return;

        const planner = window.AdventurePlanner;
        const isDiscover = document.body.dataset.page === "discover";

        const section = document.createElement("section");
        section.className = "feature";
        section.id = "adventure-map-section";

        const heading = document.createElement("h2");
        heading.textContent = isDiscover
            ? "Map of Your Search Results"
            : "Explore the Map";

        const intro = document.createElement("p");
        intro.textContent = isDiscover
            ? "The map updates to show the locations matching your current Discover search."
            : "Explore your experiences geographically. Select a destination pin to view activities.";

        const controls = document.createElement("div");
        controls.className = "map-view-controls";

        const message = document.createElement("p");
        message.className = "map-view-message";
        message.setAttribute("aria-live", "polite");
        message.textContent = isDiscover
            ? "Search for experiences to display matching locations."
            : "Loading map...";

        const mapContainer = document.createElement("div");
        mapContainer.id = "adventure-map";

        const legend = document.createElement("p");
        legend.className = "map-view-legend";
        legend.textContent =
            "Pins show approximate destination locations, not exact attraction entrances or verified driving routes.";

        section.append(heading, intro, controls, message, mapContainer, legend);

        const main = document.querySelector("main");
        const discoverPanel = document.getElementById("discover-panel");

        if (isDiscover && discoverPanel) {
            discoverPanel.insertAdjacentElement("afterend", section);
        } else if (main) {
            main.appendChild(section);
        }

        const style = document.createElement("style");
        style.textContent = `
            #adventure-map-section { margin-top:24px; }

            .map-view-controls {
                display:grid;
                grid-template-columns:repeat(2,minmax(0,1fr));
                gap:14px;
                margin:18px 0;
            }

            .map-view-controls select {
                width:100%;
                min-height:44px;
                padding:10px;
                border:1px solid var(--border);
                border-radius:8px;
                background:white;
                color:var(--ink);
                font:inherit;
            }

            #adventure-map {
                width:100%;
                height:520px;
                border:1px solid var(--border);
                border-radius:12px;
                z-index:1;
                background:var(--surface);
            }

            .map-view-message {
                color:var(--forest);
                font-weight:600;
            }

            .map-view-legend {
                margin-top:12px;
                color:var(--muted);
                font-size:.85rem;
                line-height:1.5;
            }

            .map-popup {
                min-width:190px;
                max-height:300px;
                overflow-y:auto;
            }

            .map-popup h3 {
                margin:0 0 10px;
                color:#183b35;
                font-size:1rem;
            }

            .map-popup-activity {
                padding:9px 0;
                border-top:1px solid #e5e9e7;
            }

            .map-popup-activity strong {
                display:block;
                margin-bottom:5px;
                line-height:1.35;
            }

            @media(max-width:600px) {
                .map-view-controls { grid-template-columns:1fr; }
                #adventure-map { height:430px; }
            }
        `;
        document.head.appendChild(style);

        let regionFilter = null;
        let categoryFilter = null;

        function createFilter(labelText, id) {
            const label = document.createElement("label");
            label.className = "filter-field";

            const caption = document.createElement("span");
            caption.textContent = labelText;

            const select = document.createElement("select");
            select.id = id;

            label.append(caption, select);
            controls.appendChild(label);
            return select;
        }

        if (!isDiscover) {
            regionFilter = createFilter("Region", "map-region-filter");
            categoryFilter = createFilter("Experience type", "map-category-filter");

            function populate(select, firstLabel, values, format) {
                const first = document.createElement("option");
                first.value = "all";
                first.textContent = firstLabel;
                select.appendChild(first);

                values.forEach(value => {
                    const option = document.createElement("option");
                    option.value = value;
                    option.textContent = format ? format(value) : value;
                    select.appendChild(option);
                });
            }

            const activities = planner.getActivities();

            populate(
                regionFilter,
                "All regions",
                [...new Set(activities.map(a => a.region).filter(Boolean))].sort()
            );

            populate(
                categoryFilter,
                "All experience types",
                [...new Set(activities.flatMap(a => a.category || []))].sort(),
                value => value.replaceAll("-", " ")
                    .replace(/\b\w/g, character => character.toUpperCase())
            );
        }

        let map;
        let markerLayer;
        let currentActivities = [];
        let hasSearch = !isDiscover;

        function renderMarkers() {
            if (!map || !markerLayer) return;

            markerLayer.clearLayers();

            if (isDiscover && !hasSearch) {
                message.textContent =
                    "Search for experiences above to see their locations here.";
                return;
            }

            const groups = new Map();

            currentActivities.forEach(activity => {
                const destination = activity.destination;
                if (!destination || !LOCATIONS[destination]) return;

                if (!groups.has(destination)) groups.set(destination, []);
                groups.get(destination).push(activity);
            });

            let activityCount = 0;

            groups.forEach((items, destination) => {
                const marker = L.marker(LOCATIONS[destination]);
                const popup = document.createElement("div");
                popup.className = "map-popup";

                const title = document.createElement("h3");
                title.textContent = destination;
                popup.appendChild(title);

                items.forEach(activity => {
                    const item = document.createElement("div");
                    item.className = "map-popup-activity";

                    const name = document.createElement("strong");
                    name.textContent = activity.name;
                    item.appendChild(name);

                    const description = document.createElement("span");
                    description.textContent = activity.description || "";
                    item.appendChild(description);

                    popup.appendChild(item);
                });

                marker.bindPopup(popup);
                marker.addTo(markerLayer);
                activityCount += items.length;
            });

            const destinationCount = groups.size;
            const unmappedCount = currentActivities.length - activityCount;

            message.textContent = destinationCount
                ? `${destinationCount} matching destination${destinationCount === 1 ? "" : "s"} shown · ${activityCount} mapped experience${activityCount === 1 ? "" : "s"}${unmappedCount ? ` · ${unmappedCount} without a mapped destination` : ""}.`
                : "Your search returned results, but their destinations do not yet have map coordinates.";

            if (destinationCount) {
                const bounds = markerLayer.getBounds();

                if (bounds.isValid()) {
                    map.fitBounds(bounds, {
                        padding:[25,25],
                        maxZoom:11
                    });
                }
            }
        }

        function receiveDiscoverResults(event) {
            if (!isDiscover) return;

            currentActivities = Array.isArray(event.detail?.activities)
                ? event.detail.activities
                : [];

            hasSearch = Boolean(event.detail?.hasSearch);
            renderMarkers();
        }

        if (isDiscover) {
            document.addEventListener(
                "adventureplanner:discoverresults",
                receiveDiscoverResults
            );

            const initial = window.adventurePlannerDiscoverResults;
            if (initial) {
                currentActivities = initial.activities || [];
                hasSearch = Boolean(initial.hasSearch);
            }
        } else {
            function renderStandaloneMap() {
                currentActivities = planner.getActivities().filter(activity => {
                    if (
                        regionFilter.value !== "all" &&
                        activity.region !== regionFilter.value
                    ) return false;

                    if (
                        categoryFilter.value !== "all" &&
                        !(activity.category || []).includes(categoryFilter.value)
                    ) return false;

                    return true;
                });

                renderMarkers();
            }

            regionFilter.addEventListener("change", renderStandaloneMap);
            categoryFilter.addEventListener("change", renderStandaloneMap);
        }

        loadLeaflet()
            .then(() => {
                map = L.map(mapContainer).setView([-27.55,152.95],8);

                L.tileLayer(
                    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
                    {
                        maxZoom:19,
                        attribution:
                            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    }
                ).addTo(map);

                markerLayer = L.featureGroup().addTo(map);
                renderMarkers();

                window.setTimeout(() => map.invalidateSize(),150);
                console.log("Adventure map initialised.");
            })
            .catch(error => {
                console.error("Adventure map error:",error);
                message.textContent =
                    "The map could not be loaded. Check your connection and reload.";
            });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded",initialise,{once:true});
    } else {
        initialise();
    }
})();
