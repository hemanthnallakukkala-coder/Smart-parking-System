// ================= MAP INITIALIZATION =================
var map = L.map('map').setView([22.0, 80.0], 5);

// OpenStreetMap tiles
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap contributors'
}).addTo(map);

let routeLayer;
let parkingMarkers = [];

// ================= CUSTOM RED "P" PARKING ICON =================
const parkingIcon = L.divIcon({
  className: 'parking-pin',
  html: 'P',
  iconSize: [28, 28],
  iconAnchor: [14, 14]
});

// ================= SMART CITIES LIST =================
const cities = [
  { name: "Delhi", lat: 28.6139, lon: 77.2090 },
  { name: "Mumbai", lat: 19.0760, lon: 72.8777 },
  { name: "Chennai", lat: 13.0827, lon: 80.2707 },
  { name: "Bengaluru", lat: 12.9716, lon: 77.5946 },
  { name: "Hyderabad", lat: 17.3850, lon: 78.4867 },
  { name: "Kolkata", lat: 22.5726, lon: 88.3639 },
  { name: "Pune", lat: 18.5204, lon: 73.8567 },
  { name: "Ahmedabad", lat: 23.0225, lon: 72.5714 },
  { name: "Jaipur", lat: 26.9124, lon: 75.7873 },
  { name: "Indore", lat: 22.7196, lon: 75.8577 },
  { name: "Bhopal", lat: 23.2599, lon: 77.4126 },
  { name: "Surat", lat: 21.1702, lon: 72.8311 },
  { name: "Vadodara", lat: 22.3072, lon: 73.1812 },
  { name: "Nagpur", lat: 21.1458, lon: 79.0882 },
  { name: "Coimbatore", lat: 11.0168, lon: 76.9558 },
  { name: "Madurai", lat: 9.9252, lon: 78.1198 },
  { name: "Trichy", lat: 10.7905, lon: 78.7047 },
  { name: "Tirupati", lat: 13.6288, lon: 79.4192 },
  { name: "Visakhapatnam", lat: 17.6868, lon: 83.2185 },
  { name: "Vijayawada", lat: 16.5062, lon: 80.6480 },
  { name: "Guntur", lat: 16.3067, lon: 80.4365 },
  { name: "Rajahmundry", lat: 17.0005, lon: 81.8040 },
  { name: "Kakinada", lat: 16.9891, lon: 82.2475 },
  { name: "Warangal", lat: 17.9689, lon: 79.5941 },
  { name: "Karimnagar", lat: 18.4386, lon: 79.1288 },
  { name: "Nizamabad", lat: 18.6725, lon: 78.0941 },
  { name: "Raipur", lat: 21.2514, lon: 81.6296 },
  { name: "Bilaspur", lat: 22.0797, lon: 82.1409 },
  { name: "Ranchi", lat: 23.3441, lon: 85.3096 },
  { name: "Jamshedpur", lat: 22.8046, lon: 86.2029 },
  { name: "Patna", lat: 25.5941, lon: 85.1376 },
  { name: "Muzaffarpur", lat: 26.1197, lon: 85.3910 },
  { name: "Varanasi", lat: 25.3176, lon: 82.9739 },
  { name: "Prayagraj", lat: 25.4358, lon: 81.8463 },
  { name: "Lucknow", lat: 26.8467, lon: 80.9462 },
  { name: "Kanpur", lat: 26.4499, lon: 80.3319 },
  { name: "Agra", lat: 27.1767, lon: 78.0081 },
  { name: "Meerut", lat: 28.9845, lon: 77.7064 },
  { name: "Ghaziabad", lat: 28.6692, lon: 77.4538 },
  { name: "Faridabad", lat: 28.4089, lon: 77.3178 },
  { name: "Gurugram", lat: 28.4595, lon: 77.0266 },
  { name: "Panipat", lat: 29.3909, lon: 76.9635 },
  { name: "Chandigarh", lat: 30.7333, lon: 76.7794 },
  { name: "Amritsar", lat: 31.6340, lon: 74.8723 },
  { name: "Ludhiana", lat: 30.9009, lon: 75.8573 },
  { name: "Jalandhar", lat: 31.3260, lon: 75.5762 },
  { name: "Shimla", lat: 31.1048, lon: 77.1734 },
  { name: "Dehradun", lat: 30.3165, lon: 78.0322 },
  { name: "Haridwar", lat: 29.9457, lon: 78.1642 },
  { name: "Udaipur", lat: 24.5854, lon: 73.7125 },
  { name: "Ajmer", lat: 26.4499, lon: 74.6399 },
  { name: "Kota", lat: 25.2138, lon: 75.8648 },
  { name: "Jodhpur", lat: 26.2389, lon: 73.0243 }
];

// ================= GENERATE PARKING SLOTS =================
cities.forEach(city => {
  for (let i = 1; i <= 25; i++) {

    let latOffset = (Math.random() - 0.5) * 0.05;
    let lonOffset = (Math.random() - 0.5) * 0.05;

    const marker = L.marker(
      [city.lat + latOffset, city.lon + lonOffset],
      { icon: parkingIcon }
    )
      .addTo(map)
      .bindPopup(`<b>${city.name}</b><br>Parking Slot ${i}`);

    parkingMarkers.push(marker);
  }
});

// ================= GEOCODING FUNCTION =================
async function getCoordinates(place) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(place)}`;
  const res = await fetch(url);
  const data = await res.json();

  if (data.length === 0) {
    alert("Location not found: " + place);
    throw new Error("Location not found");
  }

  return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
}

// ================= FIND ROUTE =================
async function findRoute() {
  if (routeLayer) map.removeLayer(routeLayer);

  const src = document.getElementById("source").value;
  const dst = document.getElementById("destination").value;

  if (!src || !dst) {
    alert("Please enter both source and destination!");
    return;
  }

  const source = await getCoordinates(src);
  const destination = await getCoordinates(dst);

  drawRoute(source, destination);
}

// ================= DRAW ROUTE USING OSRM =================
function drawRoute(start, end) {
  const url = `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`;

  fetch(url)
    .then(res => res.json())
    .then(data => {
      if (!data.routes || data.routes.length === 0) {
        alert("Route not found");
        return;
      }

      routeLayer = L.geoJSON(data.routes[0].geometry, {
        style: { color: "blue", weight: 5 }
      }).addTo(map);

      map.fitBounds(routeLayer.getBounds());
    })
    .catch(() => alert("Route not found"));
}











