/**
 * NutriSense — Google Maps Service
 * Find healthy restaurants nearby using Places API
 */

let map = null;
let placesService = null;
let markers = [];
let infoWindow = null;

/**
 * Initialize Google Maps
 */
export function initMaps(containerId, onReady) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  
  if (!apiKey) {
    console.warn('[Maps] No API key. Running in demo mode.');
    showDemoMap(containerId);
    return false;
  }

  // Load Google Maps script dynamically
  const script = document.getElementById('google-maps-script');
  if (script) {
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&callback=initGoogleMap`;
  }

  window.initGoogleMap = () => {
    const container = document.getElementById(containerId);
    if (!container) return;

    map = new google.maps.Map(container, {
      zoom: 14,
      center: { lat: 18.5204, lng: 73.8567 }, // Default to Pune
      styles: getMapStyles(),
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true
    });

    placesService = new google.maps.places.PlacesService(map);
    infoWindow = new google.maps.InfoWindow();

    if (onReady) onReady();
  };

  return true;
}

/**
 * Get user's current location
 */
export function getCurrentLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
      },
      (error) => {
        reject(error);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });
}

/**
 * Search for healthy restaurants near a location
 */
export async function searchHealthyRestaurants(location, type = 'healthy') {
  if (!placesService || !map) {
    return getDemoRestaurants();
  }

  // Center map on location
  map.setCenter(location);

  // Add user location marker
  new google.maps.Marker({
    position: location,
    map: map,
    icon: {
      path: google.maps.SymbolPath.CIRCLE,
      scale: 10,
      fillColor: '#00d4aa',
      fillOpacity: 1,
      strokeColor: '#fff',
      strokeWeight: 2
    },
    title: 'Your Location'
  });

  const keywords = {
    healthy: 'healthy food restaurant',
    vegan: 'vegan restaurant',
    organic: 'organic food restaurant',
    salad: 'salad bar restaurant',
    'indian-veg': 'vegetarian Indian restaurant'
  };

  return new Promise((resolve) => {
    const request = {
      location: location,
      radius: 5000, // 5km
      type: 'restaurant',
      keyword: keywords[type] || 'healthy food'
    };

    placesService.nearbySearch(request, (results, status) => {
      if (status === google.maps.places.PlacesServiceStatus.OK) {
        clearMarkers();
        const restaurants = results.map((place, index) => {
          // Add marker
          const marker = new google.maps.Marker({
            position: place.geometry.location,
            map: map,
            title: place.name,
            label: {
              text: String(index + 1),
              color: '#0a0f1c',
              fontWeight: 'bold'
            },
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              scale: 14,
              fillColor: '#f97316',
              fillOpacity: 0.9,
              strokeColor: '#fff',
              strokeWeight: 2
            }
          });

          marker.addListener('click', () => {
            infoWindow.setContent(`
              <div style="padding: 8px; max-width: 200px;">
                <strong>${place.name}</strong><br>
                <span style="color: #666;">${place.vicinity}</span><br>
                <span>⭐ ${place.rating || 'N/A'}</span>
              </div>
            `);
            infoWindow.open(map, marker);
          });

          markers.push(marker);

          return {
            id: place.place_id,
            name: place.name,
            address: place.vicinity,
            rating: place.rating || 0,
            totalRatings: place.user_ratings_total || 0,
            priceLevel: place.price_level || 0,
            isOpen: place.opening_hours?.isOpen() || null,
            location: {
              lat: place.geometry.location.lat(),
              lng: place.geometry.location.lng()
            },
            photo: place.photos?.[0]?.getUrl({ maxWidth: 400 }) || null
          };
        });

        resolve(restaurants);
      } else {
        resolve([]);
      }
    });
  });
}

/**
 * Clear all markers
 */
function clearMarkers() {
  markers.forEach(m => m.setMap(null));
  markers = [];
}

/**
 * Dark mode map styles
 */
function getMapStyles() {
  return [
    { elementType: 'geometry', stylers: [{ color: '#1a2236' }] },
    { elementType: 'labels.text.stroke', stylers: [{ color: '#0a0f1c' }] },
    { elementType: 'labels.text.fill', stylers: [{ color: '#94a3b8' }] },
    {
      featureType: 'road',
      elementType: 'geometry',
      stylers: [{ color: '#243049' }]
    },
    {
      featureType: 'road',
      elementType: 'geometry.stroke',
      stylers: [{ color: '#1a2236' }]
    },
    {
      featureType: 'water',
      elementType: 'geometry',
      stylers: [{ color: '#0e1a2e' }]
    },
    {
      featureType: 'poi',
      elementType: 'geometry',
      stylers: [{ color: '#1f2a42' }]
    },
    {
      featureType: 'poi.park',
      elementType: 'geometry',
      stylers: [{ color: '#132218' }]
    },
    {
      featureType: 'poi',
      elementType: 'labels.text.fill',
      stylers: [{ color: '#64748b' }]
    }
  ];
}

/**
 * Show demo map (when no API key)
 */
function showDemoMap(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  
  container.innerHTML = `
    <div style="height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; 
                background: linear-gradient(135deg, #1a2236 0%, #111827 100%); color: #94a3b8; text-align: center; padding: 2rem;">
      <div style="font-size: 3rem; margin-bottom: 1rem;">🗺️</div>
      <h3 style="color: #f1f5f9; margin-bottom: 0.5rem;">Map Preview</h3>
      <p style="font-size: 0.875rem; max-width: 300px;">
        Configure your Google Maps API key to see an interactive map with nearby healthy restaurants.
      </p>
    </div>
  `;
}

/**
 * Demo restaurants data
 */
function getDemoRestaurants() {
  return [
    {
      id: 'demo-1',
      name: 'Green Leaf Salad Bar',
      address: 'FC Road, Pune',
      rating: 4.5,
      totalRatings: 320,
      priceLevel: 2,
      isOpen: true,
      location: { lat: 18.5230, lng: 73.8400 },
      photo: null
    },
    {
      id: 'demo-2',
      name: 'Sattvic Kitchen — Pure Veg',
      address: 'Koregaon Park, Pune',
      rating: 4.3,
      totalRatings: 180,
      priceLevel: 2,
      isOpen: true,
      location: { lat: 18.5362, lng: 73.8935 },
      photo: null
    },
    {
      id: 'demo-3',
      name: 'Organic Express Health Cafe',
      address: 'Baner Road, Pune',
      rating: 4.6,
      totalRatings: 445,
      priceLevel: 3,
      isOpen: false,
      location: { lat: 18.5590, lng: 73.7868 },
      photo: null
    },
    {
      id: 'demo-4',
      name: 'Sproutlife Natural Foods',
      address: 'Aundh, Pune',
      rating: 4.2,
      totalRatings: 156,
      priceLevel: 2,
      isOpen: true,
      location: { lat: 18.5584, lng: 73.8075 },
      photo: null
    },
    {
      id: 'demo-5',
      name: 'Bowl & Bowl — Healthy Bowls',
      address: 'Viman Nagar, Pune',
      rating: 4.4,
      totalRatings: 278,
      priceLevel: 2,
      isOpen: true,
      location: { lat: 18.5679, lng: 73.9143 },
      photo: null
    }
  ];
}
