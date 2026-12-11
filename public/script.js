async function getSensorData() {
    const response = await fetch("/api/readings?limit=100");

    if (!response.ok) {
        throw new Error("Unable to load sensor data");
    }

    return await response.json();
}

const sensorCanvas = document.getElementById('sensorChart');
let sensorChart;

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
                    title: {
                        display: true,
                        text: 'Time'
                    },
                    ticks: { maxTicksLimit: 8 }
                },
                yTemp: {
                    type: 'linear',
                    position: 'left',
                    title: {
                        display: true,
                        text: 'Temperature (°C)'
                    }
                },
                yLight: {
                    type: 'linear',
                    position: 'right',
                    min: 0,
                    max: 1023,
                    grid: { drawOnChartArea: false },
                    title: {
                        display: true,
                        text: 'Light Level'
                    }
                }
            },
            interaction: { mode: 'index', intersect: false },
            responsive: true,
            // maintainAspectRatio: true
        }
    });
}

// Fetch the latest readings and redraw
async function updateChart() {
    const readings = await getSensorData();

    sensorChart.data.labels = readings.map(r =>
        new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    );
    sensorChart.data.datasets[0].data = readings.map(r => r.temp);
    sensorChart.data.datasets[1].data = readings.map(r => r.light);
    sensorChart.update();
}

createChart();
updateChart().catch(console.error);
setInterval(() => updateChart().catch(console.error), 10000);   // refresh every 10 seconds