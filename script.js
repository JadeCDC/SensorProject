async function getSensorData() {
    const response = await fetch("http://localhost/api/sensor");

    if (!response.ok) {
        throw new Error("Unable to load sensor data");
    }

    return await response.json();
}

const sensorValues = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];
const lightLevels = [];

const sensorChart = document.getElementById('sensorChart');

new Chart(sensorChart, {
    type: "line",
    data: {
        labels: sensorValues,
        datasets: [{    
            label: 'Loud',
            fill: false,
            borderColor: "#1985A1",
            data: [860, 1140, 1060, 1060, 1070, 1110, 1330, 2210, 7830, 2478]
        }, {
            label: 'Mix',
            fill: false,
            borderColor: "#2F3061",
            data: [1600, 1700, 1700, 1900, 2000, 2700, 4000, 5000, 6000, 7000]
        }, {
            label: 'Warm',
            fill: false,
            borderColor: "#D1345B",
            data: [300, 700, 2000, 5000, 6000, 4000, 2000, 1000, 200, 100]
        }]

    },
    options: {
        scales: {
            x: {
                title: {
                    display: true,
                    text: 'Reading Levels'
                }
            },
            y: {
                title: {
                    display: true,
                    title: 'Light Level'
                }
            }
        },
        responsive: true,
        // maintainAspectRatio: true
    }
});

createChart().catch(console.error);
