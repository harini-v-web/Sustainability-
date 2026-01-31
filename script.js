let records = [];
let score = 50;

let categoryCounts = {
    "Wet Waste": 0,
    "Dry Recyclable": 0,
    "E-Waste": 0,
    "Unknown": 0
};

let pieChart = null;
let barChart = null;

document.addEventListener("DOMContentLoaded", () => {

    document.querySelectorAll(".sidebar button[data-page]").forEach(btn => {
        btn.addEventListener("click", () => {
            showPage(btn.dataset.page);
        });
    });

    document.getElementById("darkToggle").addEventListener("click", () => {
        document.body.classList.toggle("dark");
    });

    document.getElementById("exportBtn").addEventListener("click", exportCSV);
    document.getElementById("analyzeBtn").addEventListener("click", classifyWaste);

    showPage("dashboard");
});

function showPage(id) {
    document.querySelectorAll(".page").forEach(p => p.classList.add("hidden"));
    document.getElementById(id).classList.remove("hidden");

    if (id === "analytics") {
        setTimeout(updateCharts, 100);
    }
}

function classifyWaste() {
    const item = document.getElementById("item").value.toLowerCase();
    const area = document.getElementById("area").value;

    let category = "Unknown";
    let impact = "Low";

    if (item.includes("food") || item.includes("peel")) {
        category = "Wet Waste";
        impact = "Positive";
        score += 5;
    } else if (item.includes("plastic") || item.includes("paper")) {
        category = "Dry Recyclable";
        impact = "Moderate";
        score += 3;
    } else if (item.includes("battery") || item.includes("charger")) {
        category = "E-Waste";
        impact = "High Risk";
        score -= 5;
    }

    categoryCounts[category]++;
    records.push({ item, category, area, impact });

    document.getElementById("output").innerHTML =
        `<strong>Category:</strong> ${category}<br>
         <strong>Impact:</strong> ${impact}`;

    document.getElementById("total").innerText = records.length;
    document.getElementById("score").innerText = score;
    document.getElementById("risk").innerText = score < 40 ? "High" : "Low";

    document.getElementById("prediction").innerText =
        score < 40
            ? "⚠ Unsustainable pattern detected."
            : "✅ Sustainable waste behavior.";

    updateTable();
}

function updateTable() {
    const table = document.getElementById("table");
    table.innerHTML = "";
    records.forEach(r => {
        table.innerHTML += `
            <tr>
                <td>${r.item}</td>
                <td>${r.category}</td>
                <td>${r.area}</td>
                <td>${r.impact}</td>
            </tr>`;
    });
}

function updateCharts() {
    const labels = Object.keys(categoryCounts);
    const data = Object.values(categoryCounts);

    if (pieChart) pieChart.destroy();
    if (barChart) barChart.destroy();

    pieChart = new Chart(document.getElementById("pieChart"), {
        type: "pie",
        data: {
            labels,
            datasets: [{
                data,
                backgroundColor: ["#22c55e", "#3b82f6", "#ef4444", "#94a3b8"]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });

    barChart = new Chart(document.getElementById("barChart"), {
        type: "bar",
        data: {
            labels,
            datasets: [{
                label: "Waste Count",
                data,
                backgroundColor: "#f97316"
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

function exportCSV() {
    let csv = "Item,Category,Area,Impact\n";
    records.forEach(r => {
        csv += `${r.item},${r.category},${r.area},${r.impact}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "waste_records.csv";
    a.click();
}
