import { products } from "./data";
import type { Product } from "./types";

// Chart comes from the script tag in index.html
declare const Chart: any;

// The order brands appear in
const BRANDS: string[] = ["Apple", "Samsung", "Vivo", "OPPO", "Xiaomi", "OnePlus"];

// Turns 129999 into ₹1,29,999
function formatPrice(price: number): string {
    return "₹" + price.toLocaleString("en-IN");
}

// ------------------------------
// GET HTML ELEMENTS
// ------------------------------
const searchInput = document.getElementById("productSearch") as HTMLInputElement;
const brandFilter = document.getElementById("brandFilter") as HTMLSelectElement;
const priceSort = document.getElementById("priceSort") as HTMLSelectElement;
const minPriceInput = document.getElementById("minPrice") as HTMLInputElement;
const maxPriceInput = document.getElementById("maxPrice") as HTMLInputElement;
const productContainer = document.getElementById("productContainer") as HTMLDivElement;
// IDs of the phones ticked for comparison (maximum 3)
const selectedIds: number[] = [];
// ------------------------------
// BUILD ONE PRODUCT CARD
// ------------------------------
function makeCard(product: Product): string {
    const imageText = encodeURIComponent(product.name);
    const isChecked = selectedIds.includes(product.id) ? "checked" : "";

    return `
        <div class="product-card" data-id="${product.id}">
            <img src="https://placehold.co/300x200?text=${imageText}" alt="${product.name}">
            <div class="product-info">
                <h3>${product.name}</h3>
                <p>${product.brand}</p>
                <p>Category: Smartphone</p>
                <p>${formatPrice(product.priceINR)}</p>
            </div>
            <label class="compare-label">
                <input type="checkbox" class="compare-checkbox" data-id="${product.id}" ${isChecked}>
                Compare
            </label>
        </div>
    `;
}
// ------------------------------
// SHOW PRODUCTS (search, filter, sort)
// ------------------------------
function showProducts(): void {
    const searchText = searchInput.value.toLowerCase();
    const selectedBrand = brandFilter.value;
    const selectedSort = priceSort.value;
    const minPrice = Number(minPriceInput.value) || 0;
    const maxPrice = Number(maxPriceInput.value) || Infinity;

    let html = "";

    BRANDS.forEach((brand) => {
        const brandProducts = products.filter((product) => {
            const matchesSearch = product.name.toLowerCase().includes(searchText);
            const matchesBrand = selectedBrand === "all" || selectedBrand === brand;
            const matchesPrice = product.priceINR >= minPrice && product.priceINR <= maxPrice;
            return product.brand === brand && matchesSearch && matchesBrand && matchesPrice;
        });

        if (selectedSort === "low") {
            brandProducts.sort((a, b) => a.priceINR - b.priceINR);
        }
        if (selectedSort === "high") {
            brandProducts.sort((a, b) => b.priceINR - a.priceINR);
        }

        // Skip brands that have no matching phones
        if (brandProducts.length === 0) return;

        html += `
            <div class="brand-section">
                <div class="brand-title">
                    <h3>${brand}</h3>
                    <span>${brandProducts.length} Products</span>
                </div>
                <div class="product-list">
                    ${brandProducts.map(makeCard).join("")}
                </div>
            </div>
        `;
    });

    productContainer.innerHTML = html;
}

searchInput.addEventListener("input", showProducts);
brandFilter.addEventListener("change", showProducts);
priceSort.addEventListener("change", showProducts);
minPriceInput.addEventListener("input", showProducts);
maxPriceInput.addEventListener("input", showProducts);

showProducts();

// ------------------------------
// PRODUCT DETAILS WINDOW
// ------------------------------
const productModal = document.getElementById("productModal") as HTMLDivElement;
const closeModalButton = document.getElementById("closeModal") as HTMLButtonElement;
const modalTitle = document.getElementById("modalTitle") as HTMLHeadingElement;
const modalBrand = document.getElementById("modalBrand") as HTMLParagraphElement;
const modalDetails = document.getElementById("modalDetails") as HTMLDivElement;

// One line of the details, like "RAM ... 8 GB"
function detailRow(label: string, value: string | null): string {
    return `
        <div class="detail-row">
            <span>${label}</span>
            <span>${value ?? "Not available yet"}</span>
        </div>
    `;
}

function openModal(product: Product): void {
    modalTitle.textContent = product.name;
    modalBrand.textContent = product.brand;

    modalDetails.innerHTML =
        detailRow("Price (demo)", formatPrice(product.priceINR)) +
        detailRow("RAM", product.ram) +
        detailRow("Storage", product.storage) +
        detailRow("Processor", product.processor) +
        detailRow("Display", product.display) +
        detailRow("Camera", product.camera) +
        detailRow("Battery", product.battery) +
        detailRow("Charging", product.charging) +
        detailRow("Official source", product.sourceUrl);

    productModal.classList.remove("hidden");
}

function closeModal(): void {
    productModal.classList.add("hidden");
}

// When a phone card is clicked, open its details
productContainer.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;

    // Ticking the Compare box should not open the details window
    if (target.closest(".compare-label")) return;

    const card = target.closest(".product-card") as HTMLElement | null;
    if (!card) return;

    const id = Number(card.dataset.id);
    const product = products.find((p) => p.id === id);

    if (product) openModal(product);
});

// Close with the ✕ button or by clicking the dark area outside the window
closeModalButton.addEventListener("click", closeModal);
productModal.addEventListener("click", (event) => {
    if (event.target === productModal) closeModal();
});
// When a Compare box is ticked or unticked
productContainer.addEventListener("change", (event) => {
    const box = event.target as HTMLInputElement;
    if (!box.classList.contains("compare-checkbox")) return;

    const id = Number(box.dataset.id);

    if (box.checked) {
        if (selectedIds.length >= 3) {
            box.checked = false;
            alert("You can compare up to 3 phones only.");
            return;
        }
        selectedIds.push(id);
    } else {
        const index = selectedIds.indexOf(id);
        if (index !== -1) selectedIds.splice(index, 1);
    }

       updateCompareBar();
});

// ------------------------------
// DASHBOARD STAT CARDS
// ------------------------------
const prices: number[] = products.map((product) => product.priceINR);
const totalPrice: number = prices.reduce((sum, price) => sum + price, 0);
const averagePrice: number = Math.round(totalPrice / prices.length);
const highestPrice: number = Math.max(...prices);
const totalBrands: number = new Set(products.map((product) => product.brand)).size;

const totalProductsEl = document.getElementById("totalProducts");
const totalBrandsEl = document.getElementById("totalBrands");
const averagePriceEl = document.getElementById("averagePrice");
const highestPriceEl = document.getElementById("highestPrice");

if (totalProductsEl) totalProductsEl.textContent = String(products.length);
if (totalBrandsEl) totalBrandsEl.textContent = String(totalBrands);
if (averagePriceEl) averagePriceEl.textContent = formatPrice(averagePrice);
if (highestPriceEl) highestPriceEl.textContent = formatPrice(highestPrice);

// ------------------------------
// CHART 1: AVERAGE PRICE BY BRAND
// ------------------------------
const brandChartCanvas = document.getElementById("brandChart") as HTMLCanvasElement;

if (brandChartCanvas) {
    const brandAverages: number[] = BRANDS.map((brand) => {
        const brandPrices = products
            .filter((product) => product.brand === brand)
            .map((product) => product.priceINR);

        if (brandPrices.length === 0) return 0;

        const sum = brandPrices.reduce((total, price) => total + price, 0);
        return Math.round(sum / brandPrices.length);
    });

    new Chart(brandChartCanvas, {
        type: "bar",
        data: {
            labels: BRANDS,
            datasets: [{
                label: "Average Sample Price (₹)",
                data: brandAverages,
                backgroundColor: [
                    "#243b64",
                    "#4267a5",
                    "#6b8fc5",
                    "#8ba8d1",
                    "#a9bddb",
                    "#c5d3e8"
                ],
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: true }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: "Price in Rupees (₹)"
                    }
                }
            }
        }
    });
}

// ------------------------------
// CHART 2: PRICE DISTRIBUTION
// ------------------------------
const distributionCanvas = document.getElementById("priceDistributionChart") as HTMLCanvasElement;

if (distributionCanvas) {
    const priceRanges: number[] = [0, 0, 0, 0, 0];

       products.forEach((product) => {
        const price = product.priceINR;

        // Decide which box (0 to 4) this phone goes in
        let boxNumber = 4;

        if (price <= 25000) {
            boxNumber = 0;
        } else if (price <= 50000) {
            boxNumber = 1;
        } else if (price <= 75000) {
            boxNumber = 2;
        } else if (price <= 100000) {
            boxNumber = 3;
        }

        priceRanges[boxNumber] = (priceRanges[boxNumber] ?? 0) + 1;
    });

    new Chart(distributionCanvas, {
        type: "doughnut",
        data: {
            labels: [
                "Below ₹25,000",
                "₹25,000–₹50,000",
                "₹50,000–₹75,000",
                "₹75,000–₹1,00,000",
                "Above ₹1,00,000"
            ],
            datasets: [{
                label: "Number of Products",
                data: priceRanges,
                backgroundColor: [
                    "#243b64",
                    "#4267a5",
                    "#6b8fc5",
                    "#8ba8d1",
                    "#c5d3e8"
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: "bottom" }
            }
        }
    });
}
// ------------------------------
// COMPARE BAR
// ------------------------------
const compareBar = document.getElementById("compareBar") as HTMLDivElement;
const compareNames = document.getElementById("compareNames") as HTMLDivElement;
const clearCompareButton = document.getElementById("clearCompare") as HTMLButtonElement;
const openCompareButton = document.getElementById("openCompare") as HTMLButtonElement;

function updateCompareBar(): void {
    // Hide the bar when nothing is ticked
    if (selectedIds.length === 0) {
        compareBar.classList.add("hidden");
        return;
    }

    compareBar.classList.remove("hidden");

    const names = selectedIds.map((id) => {
        const phone = products.find((p) => p.id === id);
        return phone ? phone.name : "";
    });

    compareNames.textContent = "Selected: " + names.join("  vs  ");

    // At least 2 phones are needed to compare
    openCompareButton.disabled = selectedIds.length < 2;
}

clearCompareButton.addEventListener("click", () => {
    selectedIds.length = 0;
    showProducts();
    updateCompareBar();
});
// ------------------------------
// COMPARE WINDOW (side by side)
// ------------------------------
const compareModal = document.getElementById("compareModal") as HTMLDivElement;
const closeCompareButton = document.getElementById("closeCompare") as HTMLButtonElement;
const compareTable = document.getElementById("compareTable") as HTMLDivElement;

// One row of the table, like "RAM | 8 GB | 12 GB"
function compareRow(label: string, values: (string | null)[]): string {
    const shown = values.map((value) => value ?? "Not available yet");

    // If the values are not all the same, highlight the row
    const isDifferent = new Set(shown).size > 1;

    const cells = shown.map((value) => `<td>${value}</td>`).join("");

    return `<tr class="${isDifferent ? "diff" : ""}"><th>${label}</th>${cells}</tr>`;
}

function openCompare(): void {
    const chosen = selectedIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => p !== undefined);

    if (chosen.length < 2) return;

    const headerCells = chosen
        .map((p) => `<th>${p.name}<small>${p.brand}</small></th>`)
        .join("");

    const rows =
        compareRow("Price (demo)", chosen.map((p) => formatPrice(p.priceINR))) +
        compareRow("RAM", chosen.map((p) => p.ram)) +
        compareRow("Storage", chosen.map((p) => p.storage)) +
        compareRow("Processor", chosen.map((p) => p.processor)) +
        compareRow("Display", chosen.map((p) => p.display)) +
        compareRow("Camera", chosen.map((p) => p.camera)) +
        compareRow("Battery", chosen.map((p) => p.battery)) +
        compareRow("Charging", chosen.map((p) => p.charging)) +
        compareRow("Official source", chosen.map((p) => p.sourceUrl));

    compareTable.innerHTML = `
        <table class="compare-table">
            <thead><tr><th></th>${headerCells}</tr></thead>
            <tbody>${rows}</tbody>
        </table>
    `;

    compareModal.classList.remove("hidden");
}

function closeCompare(): void {
    compareModal.classList.add("hidden");
}

openCompareButton.addEventListener("click", openCompare);
closeCompareButton.addEventListener("click", closeCompare);
compareModal.addEventListener("click", (event) => {
    if (event.target === compareModal) closeCompare();
});
// ------------------------------
// MARKET SEGMENTS
// ------------------------------
// You can change these two numbers any time
const BUDGET_LIMIT = 30000;
const MID_LIMIT = 60000;

const segmentGrid = document.getElementById("segmentGrid") as HTMLDivElement;

if (segmentGrid) {
    const segments = [
        {
            name: "Budget",
            range: "Up to " + formatPrice(BUDGET_LIMIT),
            items: products.filter((p) => p.priceINR <= BUDGET_LIMIT)
        },
        {
            name: "Mid-range",
            range: formatPrice(BUDGET_LIMIT) + " – " + formatPrice(MID_LIMIT),
            items: products.filter((p) => p.priceINR > BUDGET_LIMIT && p.priceINR <= MID_LIMIT)
        },
        {
            name: "Premium",
            range: "Above " + formatPrice(MID_LIMIT),
            items: products.filter((p) => p.priceINR > MID_LIMIT)
        }
    ];

    segmentGrid.innerHTML = segments.map((segment) => {
        const count = segment.items.length;

        const average = count === 0
            ? "—"
            : formatPrice(
                Math.round(segment.items.reduce((sum, p) => sum + p.priceINR, 0) / count)
              );

        const brands = Array.from(new Set(segment.items.map((p) => p.brand))).join(", ") || "—";

        return `
            <div class="segment-card">
                <span class="segment-range">${segment.range}</span>
                <h3>${segment.name}</h3>
                <div class="segment-count">${count} <small>phones</small></div>
                <div class="detail-row"><span>Average price</span><span>${average}</span></div>
                <div class="detail-row"><span>Brands</span><span>${brands}</span></div>
            </div>
        `;
    }).join("");
}
// ------------------------------
// AI REPORTS (design only for now)
// ------------------------------
const reportType = document.getElementById("reportType") as HTMLSelectElement;
const generateReportButton = document.getElementById("generateReport") as HTMLButtonElement;
const reportOutput = document.getElementById("reportOutput") as HTMLDivElement;

const REPORT_TITLES: Record<string, string> = {
    brand: "Brand Comparison Report",
    price: "Price Analysis Report",
    specs: "Specification Comparison Report"
};

// Facts calculated from the real list (no guessing)
function reportFacts(type: string): string[] {
    if (type === "brand") {
        return BRANDS.map((brand) => {
            const list = products.filter((p) => p.brand === brand);
            if (list.length === 0) return `${brand}: no phones in the list yet`;

            const sum = list.reduce((total, p) => total + p.priceINR, 0);
            const average = Math.round(sum / list.length);

            return `${brand}: ${list.length} phones, average price ${formatPrice(average)}`;
        });
    }

    if (type === "price") {
        const allPrices = products.map((p) => p.priceINR);
        const lowest = Math.min(...allPrices);
        const highest = Math.max(...allPrices);
        const average = Math.round(allPrices.reduce((s, price) => s + price, 0) / allPrices.length);

        const cheapest = products.find((p) => p.priceINR === lowest);
        const priciest = products.find((p) => p.priceINR === highest);

        return [
            `Total phones in the list: ${products.length}`,
            `Lowest price: ${formatPrice(lowest)} (${cheapest ? cheapest.name : ""})`,
            `Highest price: ${formatPrice(highest)} (${priciest ? priciest.name : ""})`,
            `Average price: ${formatPrice(average)}`
        ];
    }

    // Specification report
    const withSpecs = products.filter((p) => p.ram || p.processor || p.camera || p.battery).length;

    return [
        `${withSpecs} of ${products.length} phones have specification data so far`,
        "Official specifications are still being collected from the brand websites"
    ];
}

generateReportButton.addEventListener("click", () => {
    const type = reportType.value;
    const facts = reportFacts(type);

    reportOutput.innerHTML = `
        <h3>${REPORT_TITLES[type]}</h3>
        <p class="report-notice">
            Preview only: the AI-written summary will appear here once the AI service is connected.
            For now, these are the facts calculated from the current demo data:
        </p>
        <ul class="report-facts">
            ${facts.map((fact) => `<li>${fact}</li>`).join("")}
        </ul>
    `;
});