
"use strict";

/*
 * Adventure Planner — Discover
 *
 * Explore and My Shortlist are two views within the Discover page.
 * Search can be performed using keywords, filters, or both.
 * Current search results are shared with map-view.js.
 *
 * Existing saved shortlist IDs are preserved.
 */

(() => {
    function initialiseDiscover() {
        const planner = window.AdventurePlanner;

        if (!planner) {
            console.error("Discover could not initialise: AdventurePlanner is missing.");
            return;
        }

        if (document.getElementById("discover-panel")) return;

        const feature = [...document.querySelectorAll("main > .feature")]
            .find(section =>
                section.querySelector("h3")?.textContent.includes("Discover Adventures")
            );

        if (!feature) return;

        feature.querySelector(".status")?.remove();

        const panel = document.createElement("div");
        panel.id = "discover-panel";
        panel.className = "discover-panel";

        const tabs = document.createElement("div");
        tabs.className = "discover-tabs";
        tabs.setAttribute("role", "tablist");
        tabs.setAttribute("aria-label", "Discover views");

        const exploreTab = document.createElement("button");
        exploreTab.type = "button";
        exploreTab.className = "discover-tab is-active";
        exploreTab.id = "discover-explore-tab";
        exploreTab.textContent = "Explore";
        exploreTab.setAttribute("role", "tab");
        exploreTab.setAttribute("aria-selected", "true");
        exploreTab.setAttribute("aria-controls", "discover-explore-view");

        const shortlistTab = document.createElement("button");
        shortlistTab.type = "button";
        shortlistTab.className = "discover-tab";
        shortlistTab.id = "discover-shortlist-tab";
        shortlistTab.setAttribute("role", "tab");
        shortlistTab.setAttribute("aria-selected", "false");
        shortlistTab.setAttribute("aria-controls", "discover-shortlist-view");

        const exploreView = document.createElement("div");
        exploreView.id = "discover-explore-view";
        exploreView.setAttribute("role", "tabpanel");
        exploreView.setAttribute("aria-labelledby", exploreTab.id);

        const shortlistView = document.createElement("div");
        shortlistView.id = "discover-shortlist-view";
        shortlistView.setAttribute("role", "tabpanel");
        shortlistView.setAttribute("aria-labelledby", shortlistTab.id);
        shortlistView.hidden = true;

        const search = document.createElement("input");
        search.type = "search";
        search.id = "discover-search";
        search.className = "search-input";
        search.placeholder = 'Search by keyword, e.g. "beach", "park" or "waterfall"';
        search.setAttribute("aria-label", "Search experiences by keyword");

        const controls = document.createElement("div");
        controls.className = "discover-controls";

        function makeSelect(labelText, id, options) {
            const label = document.createElement("label");
            label.className = "filter-field";

            const caption = document.createElement("span");
            caption.textContent = labelText;

            const select = document.createElement("select");
            select.id = id;

            options.forEach(option => {
                const item = document.createElement("option");
                item.value = option.value;
                item.textContent = option.label;
                select.appendChild(item);
            });

            label.append(caption, select);
            controls.appendChild(label);
            return select;
        }

        const activities = planner.getActivities();

        const regions = [...new Set(
            activities.map(item => item.region).filter(Boolean)
        )].sort();

        const categories = [...new Set(
            activities.flatMap(item => item.category || [])
        )].sort();

        const region = makeSelect("Area / Region", "discover-region", [
            { value: "all", label: "Anywhere" },
            ...regions.map(value => ({ value, label: value }))
        ]);

        const category = makeSelect("Experience type", "discover-category", [
            { value: "all", label: "Any type" },
            ...categories.map(value => ({
                value,
                label: value.replaceAll("-", " ")
                    .replace(/\b\w/g, char => char.toUpperCase())
            }))
        ]);

        const budget = makeSelect("Budget per person", "discover-budget", [
            { value: "any", label: "Any budget" },
            { value: "0", label: "Free" },
            { value: "25", label: "Under $25" },
            { value: "50", label: "Under $50" },
            { value: "100", label: "Under $100" }
        ]);

        const duration = makeSelect("Duration", "discover-duration", [
            { value: "any", label: "Any duration" },
            { value: "2", label: "Up to 2 hours" },
            { value: "4", label: "Up to 4 hours" },
            { value: "8", label: "Up to 8 hours" }
        ]);

        const dog = makeSelect("Dog preference", "discover-dog", [
            { value: "any", label: "No preference" },
            { value: "friendly", label: "Dog-friendly only" },
            { value: "verify", label: "Needs verification" },
            { value: "restricted", label: "Dogs not permitted" }
        ]);

        const completion = makeSelect(
            "Completion status",
            "discover-completion",
            [
                { value: "incomplete", label: "Not yet completed" },
                { value: "all", label: "All experiences" },
                { value: "complete", label: "Completed" }
            ]
        );

        const petLabel = document.createElement("label");
        petLabel.className = "pet-friendly-toggle";

        const petCheckbox = document.createElement("input");
        petCheckbox.type = "checkbox";
        petCheckbox.id = "discover-pet-friendly";

        const petText = document.createElement("span");
        petText.textContent = "Pet-friendly options only";

        petLabel.append(petCheckbox, petText);
        controls.appendChild(petLabel);

        const resetButton = document.createElement("button");
        resetButton.type = "button";
        resetButton.id = "discover-clear-filters";
        resetButton.className = "reset-filters";
        resetButton.textContent = "Clear filters";

        const count = document.createElement("p");
        count.className = "discover-count";
        count.setAttribute("aria-live", "polite");

        const results = document.createElement("div");
        results.id = "discover-results";
        results.className = "discover-results";

        const shortlistCount = document.createElement("p");
        shortlistCount.className = "discover-shortlist-count";
        shortlistCount.setAttribute("aria-live", "polite");

        const shortlistResults = document.createElement("div");
        shortlistResults.id = "discover-shortlist-results";
        shortlistResults.className = "discover-results";

        const shortlistIntro = document.createElement("p");
        shortlistIntro.textContent =
            "Your saved ideas. Keep experiences here while you decide what you'd like to do.";

        const shortlistMessage = document.createElement("p");
        shortlistMessage.className = "discover-shortlist-message";
        shortlistMessage.setAttribute("aria-live", "polite");

        tabs.append(exploreTab, shortlistTab);

        exploreView.append(
            search,
            controls,
            resetButton,
            count,
            results
        );

        shortlistView.append(
            shortlistIntro,
            shortlistCount,
            shortlistMessage,
            shortlistResults
        );

        panel.append(tabs, exploreView, shortlistView);
        feature.appendChild(panel);

        const style = document.createElement("style");

        style.textContent = `
            #discover-panel { margin-top: 22px; }

            .discover-tabs {
                display:flex;
                flex-wrap:wrap;
                gap:9px;
                margin:0 0 22px;
                padding-bottom:12px;
                border-bottom:1px solid var(--border);
            }

            .discover-tab {
                min-width:130px;
                background:#F1EFEB;
                color:var(--ink);
                border:1px solid var(--border);
            }

            .discover-tab.is-active {
                background:#DCE8E3;
                color:#40554B;
                border-color:#B8C9C1;
            }

            .discover-controls {
                display:grid;
                grid-template-columns:repeat(2,minmax(0,1fr));
                gap:14px;
                margin:18px 0;
                padding:18px;
                border-radius:12px;
                background:#F2EBDD;
            }

            .discover-controls select {
                width:100%;
                min-height:44px;
                padding:9px 12px;
                border:1px solid #D9CEBD;
                border-radius:9px;
                background:#FFFEFC;
                color:var(--ink);
                font:inherit;
            }

            .pet-friendly-toggle {
                display:flex;
                align-items:center;
                gap:10px;
                min-height:44px;
                font-weight:600;
            }

            .pet-friendly-toggle input {
                width:19px;
                height:19px;
                accent-color:var(--sage-dark);
            }

            .discover-count,
            .discover-shortlist-count {
                margin:16px 0;
                color:var(--forest);
                font-weight:650;
            }

            .discover-results {
                display:grid;
                grid-template-columns:repeat(auto-fit,minmax(240px,1fr));
                gap:14px;
                margin-top:16px;
            }

            .discover-card {
                display:flex;
                flex-direction:column;
                min-width:0;
                padding:18px;
                border:1px solid var(--border);
                border-radius:13px;
                background:#FFFEFC;
            }

            .discover-card h4 {
                margin:0 0 7px;
                color:var(--forest);
                font-size:1.05rem;
            }

            .discover-card p { margin:6px 0; }

            .discover-location,
            .discover-details {
                color:var(--muted);
                font-size:.86rem;
            }

            .discover-description {
                line-height:1.5;
            }

            .discover-details {
                display:flex;
                flex-wrap:wrap;
                gap:6px;
                margin-top:10px;
            }

            .discover-details span {
                padding:4px 8px;
                border-radius:7px;
                background:#F1EFEB;
            }

            .discover-card-actions {
                display:flex;
                flex-direction:column;
                gap:8px;
                margin-top:auto;
                padding-top:16px;
            }

            .discover-card-actions button {
                width:100%;
                min-height:43px;
            }

            .discover-shortlist-button {
                background:#F2EBDD;
                color:#51483D;
                border:1px solid #D9CEBD;
            }

            .discover-shortlist-button.is-shortlisted {
                background:#DCE8E3;
                color:#40554B;
            }

            .discover-complete-button {
                background:#F1EFEB;
                color:var(--ink);
                border:1px solid var(--border);
            }

            .discover-empty {
                grid-column:1/-1;
                padding:18px;
                border-radius:10px;
                background:#F7F5F1;
            }

            .discover-shortlist-message {
                color:var(--forest);
                font-weight:600;
            }

            @media(max-width:650px) {
                .discover-controls { grid-template-columns:1fr; }
                .discover-results { grid-template-columns:1fr; }
                .discover-tab { flex:1; }
            }
        `;

        document.head.appendChild(style);

        let searchHasRun = false;
        let activeView = "explore";
        let searchTimer = null;
        let mapUpdateTimer = null;

        const MAX_VISIBLE_RESULTS = 12;
        const SEARCH_DEBOUNCE_MS = 500;
        const MAP_DEBOUNCE_MS = 900;
        const searchableTextCache = new WeakMap();

        function getShortlist() {
            if (!Array.isArray(planner.data.shortlistedActivities)) {
                planner.data.shortlistedActivities = [];
            }

            return new Set(planner.data.shortlistedActivities);
        }

        function getDogPolicy(activity) {
            if (activity.dogPolicy) return activity.dogPolicy;
            if (activity.petFriendly === true) return "friendly";
            if (activity.petFriendly === false) return "restricted";
            return "verify";
        }

        function updateTabs() {
            const exploreActive = activeView === "explore";

            exploreTab.classList.toggle("is-active", exploreActive);
            shortlistTab.classList.toggle("is-active", !exploreActive);

            exploreTab.setAttribute("aria-selected", String(exploreActive));
            shortlistTab.setAttribute("aria-selected", String(!exploreActive));

            exploreView.hidden = !exploreActive;
            shortlistView.hidden = exploreActive;
        }

        function getMatches() {
            const terms = search.value.trim().toLowerCase()
                .split(/\s+/)
                .filter(Boolean);

            return planner.getActivities().filter(activity => {
                if (
                    region.value !== "all" &&
                    activity.region !== region.value
                ) return false;

                if (
                    category.value !== "all" &&
                    !(activity.category || []).includes(category.value)
                ) return false;

                const cost = activity.estimatedCost;

                if (budget.value !== "any") {
                    if (cost === null || cost === undefined || cost === "") {
                        return false;
                    }

                    const numericCost = Number(cost);
                    if (!Number.isFinite(numericCost)) return false;

                    if (budget.value === "0" && numericCost !== 0) {
                        return false;
                    }

                    if (
                        budget.value !== "0" &&
                        numericCost >= Number(budget.value)
                    ) return false;
                }

                if (duration.value !== "any") {
                    const hours = Number(activity.durationHours);

                    if (
                        !Number.isFinite(hours) ||
                        hours > Number(duration.value)
                    ) return false;
                }

                if (
                    dog.value !== "any" &&
                    getDogPolicy(activity) !== dog.value
                ) return false;

                if (
                    petCheckbox.checked &&
                    getDogPolicy(activity) !== "friendly"
                ) return false;

                const completed = planner.isCompleted(activity.id);

                if (completion.value === "complete" && !completed) {
                    return false;
                }

                if (completion.value === "incomplete" && completed) {
                    return false;
                }

                let searchable = searchableTextCache.get(activity);

                if (searchable === undefined) {
                    searchable = [
                        activity.name,
                        activity.destination,
                        activity.region,
                        activity.description,
                        ...(activity.category || [])
                    ].join(" ").toLowerCase();

                    searchableTextCache.set(activity, searchable);
                }

                return terms.every(term => searchable.includes(term));
            });
        }

        function publishMapResults(items, hasSearch) {
            if (mapUpdateTimer !== null) {
                window.clearTimeout(mapUpdateTimer);
            }

            const mapItems = Array.isArray(items)
                ? items.slice(0, MAX_VISIBLE_RESULTS)
                : [];

            mapUpdateTimer = window.setTimeout(() => {
                mapUpdateTimer = null;

                window.adventurePlannerDiscoverResults = {
                    activities: mapItems,
                    hasSearch
                };

                document.dispatchEvent(new CustomEvent(
                    "adventureplanner:discoverresults",
                    {
                        detail: {
                            activities: mapItems,
                            hasSearch
                        }
                    }
                ));
            }, MAP_DEBOUNCE_MS);
        }

        function updateShortlistButton(button, activityId) {
            const saved = getShortlist().has(activityId);

            button.textContent = saved
                ? "✓ Remove from shortlist"
                : "＋ Add to shortlist";

            button.classList.toggle("is-shortlisted", saved);
            button.setAttribute("aria-pressed", String(saved));
        }

        function toggleShortlist(activityId) {
            const ids = getShortlist();

            if (ids.has(activityId)) {
                ids.delete(activityId);
                shortlistMessage.textContent = "Removed from your shortlist.";
            } else {
                ids.add(activityId);
                shortlistMessage.textContent = "Added to your shortlist.";
            }

            planner.data.shortlistedActivities = [...ids];

            if (!planner.saveData()) {
                window.alert(
                    "Your shortlist could not be saved. Please check your browser storage."
                );
                return;
            }

            renderExplore();
            renderShortlist();

            document.dispatchEvent(
                new CustomEvent("adventureplanner:datachanged")
            );
        }

        function createCard(activity, isShortlistCard = false) {
            const card = document.createElement("article");
            card.className = "discover-card";
            card.dataset.activityId = activity.id;

            const heading = document.createElement("h4");
            heading.textContent = activity.name || "Untitled experience";

            const location = document.createElement("p");
            location.className = "discover-location";
            location.textContent = [
                activity.destination,
                activity.region
            ].filter(Boolean).join(" · ");

            const description = document.createElement("p");
            description.className = "discover-description";
            description.textContent =
                activity.description || "Explore this experience.";

            const details = document.createElement("div");
            details.className = "discover-details";

            const values = [
                activity.durationHours
                    ? `${activity.durationHours} hours`
                    : "Duration to check",
                activity.estimatedCost === 0
                    ? "Free"
                    : activity.estimatedCost != null
                        ? `Approx. $${activity.estimatedCost} per person`
                        : "Cost to check",
                getDogPolicy(activity) === "friendly"
                    ? "Dog-friendly"
                    : getDogPolicy(activity) === "restricted"
                        ? "Dogs not permitted"
                        : "Dog access to verify",
                planner.isCompleted(activity.id)
                    ? "Completed"
                    : "Not yet completed"
            ];

            values.forEach(value => {
                const item = document.createElement("span");
                item.textContent = value;
                details.appendChild(item);
            });

            const actions = document.createElement("div");
            actions.className = "discover-card-actions";

            const shortlistButton = document.createElement("button");
            shortlistButton.type = "button";
            shortlistButton.className = "discover-shortlist-button";

            shortlistButton.addEventListener("click", () =>
                toggleShortlist(activity.id)
            );

            updateShortlistButton(shortlistButton, activity.id);
            actions.appendChild(shortlistButton);

            if (!isShortlistCard) {
                const completeButton = document.createElement("button");
                completeButton.type = "button";
                completeButton.className = "discover-complete-button";
                completeButton.textContent = planner.isCompleted(activity.id)
                    ? "Mark as not completed"
                    : "Mark as completed";

                completeButton.addEventListener("click", () => {
                    planner.toggleCompleted(activity.id);
                    renderExplore();
                    renderShortlist();

                    document.dispatchEvent(
                        new CustomEvent("adventureplanner:datachanged")
                    );
                });

                actions.appendChild(completeButton);
            }

            card.append(heading, location, description, details, actions);
            return card;
        }

        function renderExplore() {
            results.replaceChildren();

            if (!searchHasRun) {
                count.textContent = "";

                const prompt = document.createElement("p");
                prompt.className = "discover-empty";
                prompt.textContent =
                    "Enter a keyword or choose one or more filters to find experiences. Your matching locations will appear on the map below.";

                results.appendChild(prompt);
                publishMapResults([], false);
                return;
            }

            const matches = getMatches();

            count.textContent =
                `${matches.length} matching experience${matches.length === 1 ? "" : "s"}`;

            if (!matches.length) {
                const empty = document.createElement("p");
                empty.className = "discover-empty";
                empty.textContent =
                    "No matching experiences. Try a different keyword or adjust your filters.";

                results.appendChild(empty);
                publishMapResults([], true);
                return;
            }

            const visibleMatches = matches.slice(0, MAX_VISIBLE_RESULTS);

            visibleMatches.forEach(activity => {
                results.appendChild(createCard(activity));
            });

            if (matches.length > MAX_VISIBLE_RESULTS) {
                const more = document.createElement("p");
                more.className = "discover-empty";
                more.textContent =
                    `Showing the first ${MAX_VISIBLE_RESULTS} experiences. Refine your search to narrow the results.`;

                results.appendChild(more);
            }

            publishMapResults(visibleMatches, true);
        }

        function renderShortlist() {
            shortlistResults.replaceChildren();

            const ids = getShortlist();

            const saved = planner.getActivities()
                .filter(activity => ids.has(activity.id));

            shortlistTab.textContent = `My Shortlist (${saved.length})`;

            shortlistCount.textContent =
                `${saved.length} saved ${saved.length === 1 ? "experience" : "experiences"}`;

            if (!saved.length) {
                const empty = document.createElement("p");
                empty.className = "discover-empty";
                empty.textContent =
                    "Your shortlist is empty. Switch to Explore and select Add to Shortlist on an experience you'd like to save.";

                shortlistResults.appendChild(empty);
                return;
            }

            saved.forEach(activity => {
                shortlistResults.appendChild(createCard(activity, true));
            });
        }

        function runSearch() {
            if (searchTimer !== null) {
                window.clearTimeout(searchTimer);
                searchTimer = null;
            }

            searchHasRun = true;
            renderExplore();
        }

        function scheduleSearch() {
            if (searchTimer !== null) {
                window.clearTimeout(searchTimer);
            }

            searchTimer = window.setTimeout(() => {
                searchTimer = null;
                runSearch();
            }, SEARCH_DEBOUNCE_MS);
        }

        function clearFilters() {
            search.value = "";
            region.value = "all";
            category.value = "all";
            budget.value = "any";
            duration.value = "any";
            dog.value = "any";
            completion.value = "incomplete";
            petCheckbox.checked = false;

            if (searchTimer !== null) {
                window.clearTimeout(searchTimer);
                searchTimer = null;
            }

            if (mapUpdateTimer !== null) {
                window.clearTimeout(mapUpdateTimer);
                mapUpdateTimer = null;
            }

            searchHasRun = false;
            renderExplore();
        }

        function switchView(view) {
            activeView = view;
            updateTabs();

            if (view === "shortlist") {
                renderShortlist();
            } else {
                renderExplore();
            }
        }

        exploreTab.addEventListener("click", () =>
            switchView("explore")
        );

        shortlistTab.addEventListener("click", () =>
            switchView("shortlist")
        );

        search.addEventListener("input", scheduleSearch);

        [
            region,
            category,
            budget,
            duration,
            dog,
            completion,
            petCheckbox
        ].forEach(control =>
            control.addEventListener("change", runSearch)
        );

        resetButton.addEventListener("click", clearFilters);

        document.addEventListener("adventureplanner:datachanged", () => {
            renderExplore();
            renderShortlist();
        });

        window.addEventListener("storage", () => {
            renderExplore();
            renderShortlist();
        });

        updateTabs();
        renderShortlist();
        renderExplore();

        console.log("Discover and Shortlist initialised.");
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initialiseDiscover,
            { once: true }
        );
    } else {
        initialiseDiscover();
    }
})();
