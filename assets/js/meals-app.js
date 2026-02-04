// ============================================
// API Configuration
// ============================================
const API_URL = "https://www.themealdb.com/api/json/v1/1";

// Global Variables
let allMeals = [];
const MEALS_PER_PAGE = 6;
let currentChunkIndex = 0;

// ============================================
// Load All Meals
// ============================================
function loadAllMeals() {
  allMeals = [];
  currentChunkIndex = 0;

  fetch(`${API_URL}/search.php?f=a`)
    .then((response) => response.json())
    .then((data) => {
      allMeals = data.meals || [];
      displayMealsChunk();
      document.getElementById("loaderScreen").classList.add("d-none");
    })
    .catch((error) => {
      console.error("Error loading meals:", error);
      alert("Failed to load meals.");
      document.getElementById("loaderScreen").classList.add("d-none");
    });
}

// ============================================
// Display Meals
// ============================================
function displayMeals(meals, appendData = false) {
  const container = document.getElementById("mealsContainer");

  if (!appendData) container.innerHTML = "";

  if (meals.length === 0 && !appendData) {
    container.innerHTML =
      '<div class="col-12"><p class="text-center">No meals found.</p></div>';
    return;
  }

  meals.forEach((meal) => {
    const col = document.createElement("div");
    col.className = "col-md-4 col-sm-6 mb-4";

    col.innerHTML = `
      <div class="card h-100 shadow-sm">
        <img src="${meal.strMealThumb}" class="card-img-top"
          style="height:250px; object-fit:cover;">
        <div class="card-body">
          <h5>${meal.strMeal}</h5>
          <p class="text-muted">${meal.strCategory || "N/A"}</p>
          <button class="btn btn-primary"
            onclick="showMealDetails('${meal.idMeal}')">
            View Details
          </button>
        </div>
      </div>
    `;

    container.appendChild(col);
  });
}

// ============================================
// Display Meals Chunk (Load More)
// ============================================
function displayMealsChunk() {
  const startIndex = currentChunkIndex * MEALS_PER_PAGE;
  const endIndex = startIndex + MEALS_PER_PAGE;
  const chunk = allMeals.slice(startIndex, endIndex);

  if (chunk.length === 0) {
    document.getElementById("loadMoreBtn").classList.add("d-none");
    return;
  }

  displayMeals(chunk, currentChunkIndex > 0);

  if (endIndex >= allMeals.length) {
    document.getElementById("loadMoreBtn").classList.add("d-none");
  } else {
    document.getElementById("loadMoreBtn").classList.remove("d-none");
  }
}

function loadMoreMeals() {
  const btn = document.getElementById("loadMoreBtn");
  btn.disabled = true;

  setTimeout(() => {
    currentChunkIndex++;
    displayMealsChunk();
    btn.disabled = false;
  }, 300);
}

// ============================================
// Search Meals
// ============================================
function searchMeals(searchTerm) {
  const cleaned = sanitizeData(searchTerm);

  if (!cleaned) {
    currentChunkIndex = 0;
    loadAllMeals();
    return;
  }

  document.getElementById("loaderScreen").classList.remove("d-none");

  fetch(`${API_URL}/search.php?s=${encodeURIComponent(cleaned)}`)
    .then((res) => res.json())
    .then((data) => {
      allMeals = data.meals || [];
      currentChunkIndex = 0;
      displayMealsChunk();
      document.getElementById("loaderScreen").classList.add("d-none");
    })
    .catch(() => {
      alert("Search failed");
      document.getElementById("loaderScreen").classList.add("d-none");
    });
}

function sanitizeData(input) {
  return input.trim().replace(/[<>]/g, "");
}

// ============================================
// Show Meal Details
// ============================================
function showMealDetails(mealId) {
  document.getElementById("loaderScreen").classList.remove("d-none");

  fetch(`${API_URL}/lookup.php?i=${mealId}`)
    .then((res) => res.json())
    .then((data) => {
      const meal = data.meals[0];
      renderMealDetails(meal);

      document.getElementById("mainContent").classList.add("d-none");
      document.getElementById("mealDetailsPage").classList.remove("d-none");
      document.getElementById("loaderScreen").classList.add("d-none");
    });
}

// ============================================
// Render Meal Details (Improved Design)
// ============================================
function renderMealDetails(meal) {
  const container = document.getElementById("mealDetailsContent");

  let ingredients = "";
  for (let i = 1; i <= 20; i++) {
    if (meal[`strIngredient${i}`]) {
      ingredients += `
        <li class="list-group-item">
          ${meal[`strIngredient${i}`]} - ${meal[`strMeasure${i}`]}
        </li>`;
    }
  }

  container.innerHTML = `
    <div class="card shadow-lg border-0">
      <div class="row g-0">
        
      <div class="col-md-5 details-image-wrapper">
  <img src="${meal.strMealThumb}" class="details-image">
  <div class="image-overlay">
    <h3>${meal.strMeal}</h3>
  </div>
</div>


        <div class="col-md-7">
          <div class="card-body p-4">

            <h2 class="card-title mb-2">${meal.strMeal}</h2>
            <p class="text-muted mb-3">
              ${meal.strCategory} | ${meal.strArea}
            </p>

            <h4>📝 Instructions</h4>
            <p style="line-height: 1.8">
              ${meal.strInstructions}
            </p>

            <h4 class="mt-4">🧂 Ingredients</h4>
            <ul class="list-group list-group-flush">
              ${ingredients}
            </ul>

            ${
              meal.strYoutube
                ? `<a href="${meal.strYoutube}" target="_blank"
                    class="btn btn-danger mt-4">
                    ▶ Watch on YouTube
                   </a>`
                : ""
            }

          </div>
        </div>

      </div>
    </div>
  `;
}

// ============================================
// Dark Mode
// ============================================
function toggleDarkMode() {
  const body = document.body;
  const isDark = body.classList.toggle("dark-mode");
  localStorage.setItem("darkMode", isDark);

  const icon = document.getElementById("darkModeIcon");
  icon.className = isDark ? "fas fa-sun" : "fas fa-moon";
}

function loadDarkMode() {
  const savedMode = localStorage.getItem("darkMode");
  if (savedMode === "true") {
    document.body.classList.add("dark-mode");
    document.getElementById("darkModeIcon").className = "fas fa-sun";
  }
}



// ============================================
// Load All Areas (Countries)
// ============================================
function loadAreas() {
  fetch(`${API_URL}/list.php?a=list`)
    .then((res) => res.json())
    .then((data) => {
      const areaSelect = document.getElementById("areaFilter");

      data.meals.forEach((area) => {
        const option = document.createElement("option");
        option.value = area.strArea;
        option.textContent = `🌍 ${area.strArea}`;
        areaSelect.appendChild(option);
      });
    });
}

// ============================================
// Filter Meals By Area
// ============================================
function filterMealsByArea(area) {
  if (!area) {
    loadAllMeals();
    return;
  }

  document.getElementById("loaderScreen").classList.remove("d-none");

  fetch(`${API_URL}/filter.php?a=${area}`)
    .then((res) => res.json())
    .then((data) => {
      allMeals = data.meals || [];
      currentChunkIndex = 0;
      displayMealsChunk();
      document.getElementById("loaderScreen").classList.add("d-none");
    })
    .catch(() => {
      alert("Failed to filter by region");
      document.getElementById("loaderScreen").classList.add("d-none");
    });
}

loadAreas();

document
  .getElementById("areaFilter")
  .addEventListener("change", (e) => {
    filterMealsByArea(e.target.value);
  });

// ============================================
// Events
// ============================================
window.addEventListener("DOMContentLoaded", () => {
  loadDarkMode();
  loadAllMeals();

  document
    .getElementById("searchForm")
    .addEventListener("submit", (e) => {
      e.preventDefault();
      const term = document.getElementById("searchInput").value;
      searchMeals(term);
    });

  document
    .getElementById("darkModeToggle")
    .addEventListener("click", toggleDarkMode);

  document.getElementById("backButton").addEventListener("click", () => {
    document.getElementById("mealDetailsPage").classList.add("d-none");
    document.getElementById("mainContent").classList.remove("d-none");
  });
});
