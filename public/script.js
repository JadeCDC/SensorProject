async function getSensorData() {
    const response = await fetch("/api/readings?limit=100");

    if (!response.ok) {
        throw new Error("Unable to load sensor data");
    }

    return await response.json();
}

async function getAverageData() {
    const response = await fetch("/api/averages");

    if (!response.ok) {
        throw new Error("Unable to load average data");
    }

    return await response.json();
}

const sensorCanvas = document.getElementById('sensorChart');
const averageCanvas = document.getElementById('averageChart');
let sensorChart;
let averageChart;

// ---------- Line chart: latest readings ----------

// Build the chart empty first, so it shows up even if the server is slow to wake
function createChart() {
    sensorChart = new Chart(sensorCanvas, {
        type: "line",
        data: {
            labels: [],
            datasets: [{
                label: 'Temperature (°C)',
                fill: false,
                borderColor: "#D1345B",
                yAxisID: 'yTemp',
                tension: 0.3,
                pointRadius: 0,
                data: []
            }, {
                label: 'Light Level',
                fill: false,
                borderColor: "#1985A1",
                yAxisID: 'yLight',
                tension: 0.3,
                pointRadius: 0,
                data: []
            }]
        },
        options: {
            scales: {
                x: {
                    title: { display: true, text: 'Time' },
                    ticks: { maxTicksLimit: 8 }
                },
                yTemp: {
                    type: 'linear',
                    position: 'left',
                    title: { display: true, text: 'Temperature (°C)' }
                },
                yLight: {
                    type: 'linear',
                    position: 'right',
                    min: 0,
                    max: 1023,
                    grid: { drawOnChartArea: false },
                    title: { display: true, text: 'Light Level' }
                }
            },
            interaction: { mode: 'index', intersect: false },
            responsive: true,
        }
    });
}

async function updateChart() {
    const readings = await getSensorData();

    sensorChart.data.labels = readings.map(r =>
        new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    );
    sensorChart.data.datasets[0].data = readings.map(r => r.temp);
    sensorChart.data.datasets[1].data = readings.map(r => r.light);
    sensorChart.update();
}

// ---------- Bar chart: average by hour of day ----------

function createAverageChart() {
    averageChart = new Chart(averageCanvas, {
        type: "bar",
        data: {
            labels: [],
            datasets: [{
                label: 'Average Temperature (°C)',
                backgroundColor: "#D1345B",
                yAxisID: 'yTemp',
                data: []
            }, {
                label: 'Average Light Level',
                backgroundColor: "#1985A1",
                yAxisID: 'yLight',
                data: []
            }]
        },
        options: {
            scales: {
                x: {
                    title: { display: true, text: 'Hour of Day' }
                },
                yTemp: {
                    type: 'linear',
                    position: 'left',
                    title: { display: true, text: 'Temperature (°C)' }
                },
                yLight: {
                    type: 'linear',
                    position: 'right',
                    min: 0,
                    max: 1023,
                    grid: { drawOnChartArea: false },
                    title: { display: true, text: 'Light Level' }
                }
            },
            responsive: true,
        }
    });
}

async function updateAverageChart() {
    const averages = await getAverageData();

    averageChart.data.labels = averages.map(a => String(a.hour_of_day).padStart(2, '0') + ':00');
    averageChart.data.datasets[0].data = averages.map(a => a.avg_temp);
    averageChart.data.datasets[1].data = averages.map(a => a.avg_light);
    averageChart.update();
}

const dayChart = new Chart(document.getElementById("dayChart"), {
  type: "line",
  data: { labels: [], datasets: [
    { label: "Temperature (°C)", data: [], borderColor: "#D1345B", yAxisID: "yTemp", pointRadius: 0 },
    { label: "Light Level", data: [], borderColor: "#1985A1", yAxisID: "yLight", pointRadius: 0 }
  ] },
  options: { scales: {
    x: { ticks: { maxTicksLimit: 8 } },
    yTemp: { position: "left" },
    yLight: { position: "right", min: 0, max: 1023, grid: { drawOnChartArea: false } }
  } }
});

document.getElementById("datePicker").addEventListener("change", async e => {
  if (!e.target.value) return;
  const start = new Date(e.target.value + "T00:00");
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  const res = await fetch(`/api/range?start=${start.toISOString()}&end=${end.toISOString()}`);
  if (!res.ok) return console.error("Unable to load that day");
  const readings = await res.json();
  dayChart.data.labels = readings.map(r => new Date(r.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
  dayChart.data.datasets[0].data = readings.map(r => r.temp);
  dayChart.data.datasets[1].data = readings.map(r => r.light);
  dayChart.update();
});

createChart();
createAverageChart();

updateChart().catch(console.error);
updateAverageChart().catch(console.error);

setInterval(() => updateChart().catch(console.error), 10000);          // line chart: every 10 seconds
setInterval(() => updateAverageChart().catch(console.error), 60000);   // bar chart: every minute