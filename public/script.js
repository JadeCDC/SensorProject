const timeLabel = r => new Date(r.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

async function getJSON(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Unable to load " + url);
    return response.json();
}

// All three charts have temperature on the left and light on the right
function makeChart(id, type) {
    return new Chart(document.getElementById(id), {
        type,
        data: {
            labels: [],
            datasets: [
                { label: "Temperature (°C)", data: [], borderColor: "#D1345B", backgroundColor: "#D1345B", yAxisID: "yTemp", pointRadius: 0 },
                { label: "Light Level", data: [], borderColor: "#1985A1", backgroundColor: "#1985A1", yAxisID: "yLight", pointRadius: 0 }
            ]
        },
        options: {
            interaction: { mode: "index", intersect: false },
            scales: {
                x: { ticks: { maxTicksLimit: type === "line" ? 8 : 24 } },
                yTemp: { position: "left", title: { display: true, text: "Temperature (°C)" } },
                yLight: { position: "right", min: 0, max: 1023, grid: { drawOnChartArea: false }, title: { display: true, text: "Light Level" } }
            }
        }
    });
}

function fill(chart, labels, temps, lights) {
    chart.data.labels = labels;
    chart.data.datasets[0].data = temps;
    chart.data.datasets[1].data = lights;
    chart.update();
}

const sensorChart = makeChart("sensorChart", "line");
const averageChart = makeChart("averageChart", "bar");
const dayChart = makeChart("dayChart", "line");

async function updateSensorChart() {
    const rows = await getJSON("/api/readings?limit=100");
    fill(sensorChart, rows.map(timeLabel), rows.map(r => r.temp), rows.map(r => r.light));
}

async function updateAverageChart() {
    const rows = await getJSON("/api/averages");
    fill(averageChart, rows.map(r => String(r.hour_of_day).padStart(2, "0") + ":00"),
        rows.map(r => r.avg_temp), rows.map(r => r.avg_light));
}

document.getElementById("datePicker").addEventListener("change", async e => {
    if (!e.target.value) return;
    const start = new Date(e.target.value + "T00:00");
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    try {
        const rows = await getJSON(`/api/range?start=${start.toISOString()}&end=${end.toISOString()}`);
        fill(dayChart, rows.map(timeLabel), rows.map(r => r.temp), rows.map(r => r.light));
    } catch (error) {
        console.error(error);
    }
});

createChart();
createSensorChart();
createAverageChart();
createdayChart();


updateSensorChart().catch(console.error);
updateAverageChart().catch(console.error);
setInterval(() => updateSensorChart().catch(console.error), 10000);
setInterval(() => updateAverageChart().catch(console.error), 60000);