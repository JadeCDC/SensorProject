async function getSensorData() {
    const response = await fetch("http://localhost/api/sensor");

    if (!response.ok) {
        throw new Error("Unable to load sensor data");
    }

    return await response.json();
}

let sensorChart;

async function createChart() {
    const readings = await getSensorData();

    const labels = readings.map(
        row => new Date(row.recorded_at).toLocaleString()
    );

    const values = readings.map(
        row => row.brightness
    );

    sensorChart = new Chart(
        document.getElementById("sensorChart"),
        {
            type: "line",
            data: {
                labels: labels,
                datasets: [{
                    label: "Value",
                    data: values,
                    borderColor: "blue"
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        }
    );
}

createChart().catch(console.error);
