// ---------- Default login setup ----------
if (localStorage.getItem("login") === null) {
    let login_ids = {
        student: "student@",
        admin: "admin@"
    }

    localStorage.setItem("login", JSON.stringify(login_ids))
}

// ---------- Theme ----------
const theme_toggle = document.getElementById("theme-toggle")
const title_image = document.getElementById("title-img")

let preferred_theme = localStorage.getItem("theme")

if (preferred_theme !== null) {
    if (preferred_theme === "light") {
        theme_toggle.checked = false
        title_image.src = "logo-only.png"
    }
    else {
        theme_toggle.checked = true
        title_image.src = "logo-only-dark.png"
    }
}

theme_toggle.addEventListener("change", () => {
    if (theme_toggle.checked) {
        title_image.src = "logo-only-dark.png"
        preferred_theme = "dark"
    }
    else {
        title_image.src = "logo-only.png"
        preferred_theme = "light"
    }

    localStorage.setItem("theme", preferred_theme)
})

// ---------- Auth ----------
function auth() {
    if (window.location.pathname.split("/").pop() === "index.html") {
        let user_type = localStorage.getItem("user_type")

        if (user_type) {
            window.location.href = `${user_type}.html`
        }
        else {
            window.location.href = `login.html`
        }
    }
}

function login() {
    const login_id = document.getElementById("login-id").value
    const password = document.getElementById("password").value
    let login_details = JSON.parse(localStorage.getItem("login"))

    if ((login_id in login_details) && (login_details[login_id] === password)) {
        localStorage.setItem("user_type", login_id)
        window.location.href = `${login_id}.html`
    }
    else {
        alert("User not found or incorrect password...")
    }
}

function logout() {
    localStorage.removeItem("user_type")
    window.location.href = "index.html"
}

// ---------- Dishes page ----------
function viewDishes(dish_object) {
    if (window.location.pathname.split("/").pop() == "dishes.html") {
        const dish_cards = document.getElementById("dish-cards")

        for (let dish_code in dish_object) {
            let dish_card = document.createElement("div")
            dish_card.classList.add("dish-card")
            dish_card.innerHTML += `<h3>${dish_object[dish_code].name}</h3>`
            dish_cards.appendChild(dish_card)
        }
    }
}

// ---------- Data loading ----------
async function loadDishes() {
    const dishes_response = await fetch("data/dishes.json")
    return await dishes_response.json()
}

async function loadReviews() {
    const reviews_response = await fetch("data/reviews.json")
    return await reviews_response.json()
}

async function loadComplaints() {
    const complaints_response = await fetch("data/complaints.json")
    return await complaints_response.json()
}

async function loadMenu() {
    const menu_response = await fetch("data/menu.json")
    return await menu_response.json()
}

let dish_object = loadDishes()
let review_object = loadReviews()
let complaints_object = loadComplaints()
let menu_object = loadMenu()

// ---------- Building the pages ----------
Promise.all([dish_object, review_object, complaints_object, menu_object]).then(([dishes, reviews, complaints, menu]) => {

    const page = window.location.pathname.split("/").pop()
    const meal_types = ["breakfast", "lunch", "snacks", "dinner"]


// ===== Weekly Menu Search =====
const search_input = document.getElementById("search");
const search_icon = document.getElementById("search-icon");
const navbar_upper = document.querySelector(".navbar-upper");

if (search_input && navbar_upper) {

    // Create the results container
    const search_results = document.createElement("div");
    search_results.style.display = "none";
    document.body.classList.remove("search-active");

    navbar_upper.insertAdjacentElement("afterend", search_results);

    function searchMenu() {
        const query = search_input.value.trim().toLowerCase();

        search_results.innerHTML = "";

        if (query === "") {
            search_results.style.display = "none";
            document.body.classList.remove("search-active");
            return;
        }

        document.body.classList.add("search-active");

        let matches = [];

        // Search through every day and every meal
        Object.keys(menu).forEach((day) => {

            meal_types.forEach((meal_type) => {

                const items = menu[day]?.[meal_type] || [];

                items.forEach((dish_code) => {

                    const dish = dishes[dish_code];

                    if (
                        dish &&
                        dish.name.toLowerCase().includes(query)
                    ) {
                        matches.push({
                            name: dish.name,
                            day: day,
                            meal: meal_type
                        });
                    }

                });

            });

        });

        search_results.style.display = "block";

        if (matches.length === 0) {
            const no_result = document.createElement("div");
            no_result.classList.add("search-no-result");
            no_result.textContent = "No dishes found in this week's menu.";
            search_results.appendChild(no_result);
            return;
        }

        matches.forEach((match) => {

            const result = document.createElement("div");
            result.classList.add("search-result");

            const dish_name = document.createElement("strong");
            dish_name.textContent = match.name;

            const dish_details = document.createElement("span");

            const day_names = {
                mon: "Monday",
                tues: "Tuesday",
                wed: "Wednesday",
                wednes: "Wednesday",
                thurs: "Thursday",
                fri: "Friday",
                satur: "Saturday",
                sun: "Sunday"
            };

            dish_details.textContent =  
                `${day_names[match.day.toLowerCase()] || match.day} • ${match.meal}`;

            result.appendChild(dish_name);
            result.appendChild(dish_details);

            // On the student page, navigate to the matching day
result.addEventListener("click", () => {

    // Restore navbar and page
    document.body.classList.remove("search-active");

    // Hide search results
    search_results.style.display = "none";

    if (page === "student.html") {

        // Open Menu tab
        const menu_tab = [...document.querySelectorAll(".tab")]
            .find(tab =>
                tab.textContent.trim().toLowerCase() === "menu"
            );

        if (menu_tab) menu_tab.click();

        // Find and scroll to the matching day
        const target_day = [...document.querySelectorAll(".menu-day-card")]
            .find(card =>
                card.querySelector(".menu-day-name")
                    ?.textContent.trim().toLowerCase() === match.day.toLowerCase()+"day"
            );

        if (target_day) {
            target_day.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }
    }
});

search_results.appendChild(result);

            search_results.appendChild(result);
        });
    }

    // Live search
    search_input.addEventListener("input", searchMenu);

    // Search icon click
    if (search_icon) {
        search_icon.addEventListener("click", searchMenu);
    }

    // Hide results when clicking outside
    document.addEventListener("click", (event) => {
        if (
            !search_input.contains(event.target) &&
            !search_results.contains(event.target) &&
            !search_icon?.contains(event.target)
        ) {
            search_results.style.display = "none";
        }
    });

    // Keep results visible when interacting with the search field
    search_input.addEventListener("focus", searchMenu);
}


    // ===== Admin page =====
    if (page === "admin.html") {

        // --- Total dishes ---
        let total_dishes = Object.keys(dishes).length
        const total_element = document.getElementById("total-dishes")
        total_element.textContent = total_dishes

        // --- Reviews: average, best, worst ---
        let sum_review = 0
        let keys = Object.keys(reviews)
        let best_rating = 0
        let best_item = ""
        let worst_rating = 5
        let worst_item = ""

        for (let index = 0; index < keys.length; index++) {
            let rating = reviews[keys[index]].average
            sum_review += rating

            if (rating > best_rating) {
                best_rating = rating
                best_item = dishes[keys[index]].name
            }

            if (rating < worst_rating) {
                worst_rating = rating
                worst_item = dishes[keys[index]].name
            }
        }

        let total_reviews_value = Object.keys(reviews).length
        let average = (sum_review / total_reviews_value).toFixed(1)

        const avg = document.getElementById("avg-rating")
        const total_reviews = document.getElementById("total-reviews")
        const worst_rated = document.getElementById("worst-rated-dish")
        const best_rated = document.getElementById("best-rated-dish")

        total_reviews.textContent = total_reviews_value
        avg.textContent = average
        worst_rated.textContent = `${worst_item} (${worst_rating})`
        best_rated.textContent = `${best_item} (${best_rating})`

        // --- Complaints: counts ---
        keys = Object.keys(complaints)
        let total_complaints = keys.length
        const total_comp = document.getElementById("total-complaints")
        total_comp.textContent = total_complaints

        let pending_complaints = 0
        let resolved_complaints = 0
        const pending_record = document.getElementById("pending-complaints")
        const resolved_record = document.getElementById("resolved-complaints")

        for (let index = 0; index < total_complaints; index++) {
            if (complaints[keys[index]].status === "Pending") {
                pending_complaints += 1
            }
            else if (complaints[keys[index]].status === "Resolved") {
                resolved_complaints += 1
            }
        }

        pending_record.textContent = pending_complaints
        resolved_record.textContent = resolved_complaints

        // --- Menu cards ---
        const menu_card = document.getElementById("menu-card")

        Object.keys(menu).forEach((day) => {
            let menu_day = document.createElement("div")
            menu_day.classList.add("menu-day")

            let menu_day_name = document.createElement("h3")
            menu_day_name.classList.add("menu-day-name")
            menu_day_name.textContent = ` ${day.toUpperCase()}DAY`

            let left_arrow = document.createElement("i")
            left_arrow.classList.add("carousel-arrow")
            left_arrow.dataset.lucide = "circle-chevron-left"
            left_arrow.dataset.direction = "left"

            let right_arrow = document.createElement("i")
            right_arrow.classList.add("carousel-arrow")
            right_arrow.dataset.lucide = "circle-chevron-right"
            right_arrow.dataset.direction = "right"

            menu_day.appendChild(left_arrow)

            for (let index = 0; index < 4; index++) {
                let meal_type = meal_types[index]

                let meal_type_name = document.createElement("div")
                meal_type_name.classList.add("menu-type-name")
                meal_type_name.textContent = meal_type.toUpperCase()

                let menu_meal = document.createElement("div")
                menu_meal.classList.add("menu-meal")
                menu_meal.dataset.meal = meal_type

                if (meal_type === "breakfast") {
                    menu_meal.classList.add("active-meal")
                }

                menu_meal.appendChild(meal_type_name)

                let menu_item_code_arr = menu[day][meal_type]
                let menu_item_arr = []
                let menu_item_veg_or_nonveg_arr = []

                menu_item_code_arr.forEach((item) => {
                    menu_item_arr.push(dishes[item].name)
                    menu_item_veg_or_nonveg_arr.push(dishes[item].category)
                })

                menu_item_arr.forEach((item) => {
                    let item_ele = document.createElement("div")

                    if (menu_item_veg_or_nonveg_arr[menu_item_arr.indexOf(item)] === "veg") {
                        item_ele.classList.add("menu-item-veg")
                    }
                    else {
                        item_ele.classList.add("menu-item-nonveg")
                    }

                    let item_name = document.createElement("div")
                    item_name.classList.add("item-name")
                    item_name.textContent = item

                    item_ele.appendChild(item_name)
                    menu_meal.appendChild(item_ele)
                })

                menu_day.appendChild(menu_meal)
            }

            menu_day.appendChild(right_arrow)

            menu_card.appendChild(menu_day_name)
            menu_card.appendChild(menu_day)
        })

        // --- Admin buttons ---
        const view_button = document.getElementById("view-dishes")
        const update_button = document.getElementById("update-menu")

        view_button.addEventListener("click", () => {
            window.location.href = "dishes.html"
        })

        update_button.addEventListener("click", () => {
            alert("Update menu functionality is yet to be implemented.")
        })

        // --- Complaint cards ---
        let pending_complaint_list = document.querySelector(".pending-complain-list")
        let resolved_complaints_list = document.querySelector(".resolved-complain-list")

        complaints.forEach((complain) => {
            let complaint_card = document.createElement("div")
            let complaint = document.createElement("div")
            let desc = document.createElement("div")
            let date = document.createElement("time")
            let category = document.createElement("div")
            let status = document.createElement("div")

            complaint_card.classList.add("complain-card")
            complaint.classList.add("complain-content")

            category.textContent = complain["category"]
            category.classList.add("complain-tag")
            desc.textContent = `Complaint: ${complain["description"]}`
            date.textContent += `Submitted: ${(new Date(complain["date"])).toLocaleDateString()}`
            status.textContent += `Status: ${complain["status"]}`

            complaint.appendChild(category)
            complaint.appendChild(desc)
            complaint.appendChild(date)
            complaint.appendChild(status)

            if (complain["status"] === "Pending") {
                let tick = document.createElement("i")
                tick.dataset.lucide = "circle-check"
                tick.style = "color: green; font-size: 2rem;"

                complaint_card.appendChild(complaint)
                complaint_card.appendChild(tick)
                pending_complaint_list.appendChild(complaint_card)
            }
            else if (complain["status"] === "Resolved") {
                let response = document.createElement("div")
                response.textContent += `Response: ${complain["adminRemark"]}`
                complaint.appendChild(response)

                complaint_card.appendChild(complaint)
                resolved_complaints_list.appendChild(complaint_card)
            }
        })

        // All dynamic icons now exist, so turn them into SVGs BEFORE adding
        // listeners (createIcons replaces each <i> with a new <svg>, which
        // would throw away any listeners attached earlier).
        lucide.createIcons()

        // --- Tabs ---
        const tabs = document.querySelectorAll(".tab")
        const dashboard_section = document.getElementById("dashboard-section")
        const menu_section = document.getElementById("menu-section")
        const polls_section = document.getElementById("polls-section")
        const complaints_section = document.getElementById("complaints-section")

        tabs.forEach((tab) => {
            tab.addEventListener("click", () => {
                dashboard_section.style.display = "none"
                menu_section.style.display = "none"
                polls_section.style.display = "none"
                complaints_section.style.display = "none"

                tabs.forEach((t) => {
                    t.classList.remove("active-tab")
                })

                let target_section = document.getElementById(tab.dataset.target)
                target_section.style.display = "flex"
                tab.classList.add("active-tab")
            })
        })

        // --- Carousel arrows ---
        document.querySelectorAll(".menu-day").forEach((day) => {
            let carousal_arrows = day.querySelectorAll(".carousel-arrow")
            let current_meal_index = 0
            let previous_meal_index = 0

            carousal_arrows.forEach((arrow) => {
                arrow.addEventListener("click", () => {
                    let current_day = arrow.parentElement

                    if (arrow.dataset.direction === "left") {
                        current_meal_index -= 1
                        previous_meal_index = current_meal_index + 1

                        if (current_meal_index < 0) {
                            current_meal_index = meal_types.length - 1
                            previous_meal_index = 0
                        }
                    }
                    else if (arrow.dataset.direction === "right") {
                        current_meal_index += 1
                        previous_meal_index = current_meal_index - 1

                        if (current_meal_index >= meal_types.length) {
                            current_meal_index = 0
                            previous_meal_index = meal_types.length - 1
                        }
                    }

                    let current_meal = current_day.querySelectorAll(`[data-meal="${meal_types[current_meal_index]}"]`)[0]
                    let previous_meal = current_day.querySelectorAll(`[data-meal="${meal_types[previous_meal_index]}"]`)[0]

                    current_meal.classList.add("active-meal")
                    previous_meal.classList.remove("active-meal")
                })
            })
        })

        // --- Pending complaint tick icons ---
        const svg_arr = pending_complaint_list.querySelectorAll("svg")

        svg_arr.forEach((svg) => {
            svg.style.width = "50px"
            svg.style.height = "50px"

            svg.addEventListener("mouseenter", () => {
                svg.style.cursor = "pointer"
            })

            svg.addEventListener("click", () => {
                alert("Resolving complaints will soon be implemented")
            })
        })
    }

    // ===== Dishes page =====
    if (page === "dishes.html") {
        viewDishes(dishes)
    }

    // ===== Student page =====
if (page === "student.html") {

    const today = new Date()
        .toLocaleDateString('en-US', { weekday: 'long' })
        .toLowerCase().slice(0, -3);

    // --- Tabs ---
    const tabs = document.querySelectorAll(".tab");
    const sections = document.querySelectorAll(".section");

    tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            tabs.forEach(t => t.classList.remove("active-tab"));
            sections.forEach(s => s.classList.remove("active-section"));

            tab.classList.add("active-tab");

            document
                .getElementById(tab.dataset.target)
                .classList.add("active-section");
        });
    });


    // --- Today's Menu on Home Page ---
    const menu_day = document.querySelector("#home-section .menu-day");

    meal_types.forEach((meal_type) => {

        const menu_meal = menu_day.querySelector(
            `[data-meal="${meal_type}"]`
        );

        // Remove existing placeholder items
        menu_meal.querySelectorAll(
            ".menu-item-veg, .menu-item-nonveg"
        ).forEach(el => el.remove());

        // Get today's dishes
        const menu_item_code_arr = menu[today][meal_type];

        menu_item_code_arr.forEach((item) => {

            const item_ele = document.createElement("div");

            item_ele.classList.add(
                dishes[item].category === "veg"
                    ? "menu-item-veg"
                    : "menu-item-nonveg"
            );

            const item_name = document.createElement("div");
            item_name.classList.add("item-name");
            item_name.textContent = dishes[item].name;

            item_ele.appendChild(item_name);
            menu_meal.appendChild(item_ele);
        });
    });


    // --- Weekly Menu Cards ---
    const menu_card = document.getElementById("menu-card");

    Object.keys(menu).forEach((day) => {

        const menu_day = document.createElement("div");
        menu_day.classList.add("menu-day-card");

        const menu_day_name = document.createElement("h3");
        menu_day_name.classList.add("menu-day-name");
        menu_day_name.textContent = day.toUpperCase()+"DAY";

        const menu_day_content = document.createElement("div");
        menu_day_content.classList.add("menu-day");

        menu_day_content.innerHTML = `
            <i class="carousel-arrow"
               data-lucide="circle-chevron-left"
               data-direction="left"></i>

            ${meal_types.map((meal_type, index) => `
                <div class="menu-meal ${index === 0 ? "active-meal" : ""}"
                     data-meal="${meal_type}">

                    <div class="menu-type-name">
                        ${meal_type.toUpperCase()}
                    </div>

                    ${menu[day][meal_type].map(item => `
                        <div class="${
                            dishes[item].category === "veg"
                                ? "menu-item-veg"
                                : "menu-item-nonveg"
                        }">
                            <div class="item-name">
                                ${dishes[item].name}
                            </div>
                        </div>
                    `).join("")}

                </div>
            `).join("")}

            <i class="carousel-arrow"
               data-lucide="circle-chevron-right"
               data-direction="right"></i>
        `;

        menu_day.appendChild(menu_day_name);
        menu_day.appendChild(menu_day_content);
        menu_card.appendChild(menu_day);
    });


    // --- Lucide Icons ---
    lucide.createIcons();


    // --- Meal Carousel ---
    document.querySelectorAll(".menu-day").forEach((menu_day) => {

        const arrows = menu_day.querySelectorAll(".carousel-arrow");

        arrows.forEach((arrow) => {

            arrow.addEventListener("click", () => {

                const active_meal = menu_day.querySelector(".active-meal");
                const current_index = meal_types.indexOf(
                    active_meal.dataset.meal
                );

                const direction = arrow.dataset.direction;

                let next_index;

                if (direction === "right") {
                    next_index = (current_index + 1) % meal_types.length;
                } else {
                    next_index = (
                        current_index - 1 + meal_types.length
                    ) % meal_types.length;
                }

                active_meal.classList.remove("active-meal");

                menu_day.querySelector(
                    `[data-meal="${meal_types[next_index]}"]`
                ).classList.add("active-meal");

            });

        });

    });

}

    // Admin and student pages already called createIcons at the right moment.
    // Every other page (dishes, etc.) gets it once here.
    if (page !== "admin.html" && page !== "student.html") {
        lucide.createIcons()
    }
})