import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./BangaloreMap.css";

const AREA_COORDS = {
  whitefield: [12.9698, 77.75],
  "electronic city": [12.8399, 77.677],
  marathahalli: [12.9591, 77.6974],
  "hsr layout": [12.9116, 77.6389],
  koramangala: [12.9352, 77.6245],
  indiranagar: [12.9784, 77.6408],
  "btm layout": [12.9166, 77.6101],
  jayanagar: [12.9308, 77.5838],
  hebbal: [13.0358, 77.597],
  bellandur: [12.9279, 77.6762],
  yelahanka: [13.1007, 77.5963],
  "mg road": [12.9756, 77.6066],
};

const properties = [
  {
    id: 1,
    name: "Modern 2BHK House",
    title: "Modern 2BHK House",
    location: "Whitefield",
    area: "Whitefield",
    rent: 18000,
    bhk: 2,
    bathrooms: 2,
    propertyType: "Apartment",
    furnishing: "Semi-Furnished",
    areaInSqft: 1150,
    securityDeposit: 50000,
    nearMetro: true,
    nearBusStop: true,
    amenities: "WiFi, Covered Parking, Power Backup, Lift, CCTV",
    description:
      "Spacious sunlit 2BHK with balcony, modular kitchen, and 24/7 power backup close to ITPL tech parks.",
    imageUrl:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
    position: [12.9698, 77.75],
  },
  {
    id: 2,
    name: "Luxury 3BHK Apartment",
    title: "Luxury 3BHK Apartment",
    location: "Electronic City",
    area: "Electronic City",
    rent: 28000,
    bhk: 3,
    bathrooms: 2,
    propertyType: "Apartment",
    furnishing: "Fully Furnished",
    areaInSqft: 1520,
    securityDeposit: 80000,
    nearMetro: false,
    nearBusStop: true,
    amenities: "Gym, Pool, Clubhouse, WiFi, 2 Car Parking, Security",
    description:
      "Gated community 3BHK overlooking landscaped gardens with clubhouse, gym, and swimming pool access.",
    imageUrl:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800",
    position: [12.8399, 77.677],
  },
  {
    id: 3,
    name: "Independent House",
    title: "Independent House",
    location: "Marathahalli",
    area: "Marathahalli",
    rent: 22000,
    bhk: 2,
    bathrooms: 2,
    propertyType: "Independent House",
    furnishing: "Semi-Furnished",
    areaInSqft: 1300,
    securityDeposit: 60000,
    nearMetro: false,
    nearBusStop: true,
    amenities: "Private Terrace, Bike Parking, Borewell + Cauvery Water",
    description:
      "Quiet residential independent house with private terrace, solar water heater, and spacious rooms.",
    imageUrl:
      "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800",
    position: [12.9591, 77.6974],
  },
  {
    id: 4,
    name: "Studio Apartment",
    title: "Studio Apartment",
    location: "HSR Layout",
    area: "HSR Layout",
    rent: 12000,
    bhk: 1,
    bathrooms: 1,
    propertyType: "Single Room",
    furnishing: "Fully Furnished",
    areaInSqft: 520,
    securityDeposit: 30000,
    nearMetro: true,
    nearBusStop: true,
    amenities: "AC, Bed, Wardrobe, High-Speed WiFi, Washing Machine",
    description:
      "Compact fully furnished studio ideal for working professionals, walking distance from cafes.",
    imageUrl:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800",
    position: [12.9116, 77.6389],
  },
  {
    id: 5,
    name: "Premium Family House",
    title: "Premium Family House",
    location: "Koramangala",
    area: "Koramangala",
    rent: 25000,
    bhk: 3,
    bathrooms: 2,
    propertyType: "Independent House",
    furnishing: "Fully Furnished",
    areaInSqft: 1650,
    securityDeposit: 75000,
    nearMetro: true,
    nearBusStop: true,
    amenities: "Modular Kitchen, Study Room, Parking, Power Backup",
    description:
      "Elegant 3BHK family residence in prime Koramangala with wooden flooring and dedicated study corner.",
    imageUrl:
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800",
    position: [12.9352, 77.6245],
  },
];

export function resolvePosition(house) {
  if (house?.latitude && house?.longitude) {
    return [house.latitude, house.longitude];
  }
  if (Array.isArray(house?.position) && house.position.length === 2) {
    return house.position;
  }
  const key = (house?.area || house?.location || "").trim().toLowerCase();
  return AREA_COORDS[key] || [12.9716, 77.5946];
}

const houseIcon = new L.DivIcon({
  className: "house-marker",
  html: "<div>🏠</div>",
  iconSize: [38, 38],
  iconAnchor: [19, 19],
});

function MapFocus({ selected }) {
  const map = useMap();

  useEffect(() => {
    if (selected) {
      map.flyTo(resolvePosition(selected), 14, { duration: 0.9 });
    }
  }, [selected, map]);

  return null;
}

function BangaloreMap({ properties: inputProperties, selected, onSelect }) {
  const list = inputProperties && inputProperties.length > 0 ? inputProperties : properties;

  return (
    <MapContainer
      center={[12.9716, 77.5946]}
      zoom={11}
      scrollWheelZoom={true}
      className="bangalore-map"
    >
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {list.map((house) => {
        const position = resolvePosition(house);
        const title = house.title || house.name;
        const area = house.area || house.location;
        return (
          <Marker
            key={house.id}
            position={position}
            icon={houseIcon}
            eventHandlers={{
              click: () => onSelect && onSelect(house),
            }}
          >
            <Popup>
              <strong>{title}</strong>
              <br />
              {area}
              <br />₹{Number(house.rent || 0).toLocaleString("en-IN")}/month
            </Popup>
          </Marker>
        );
      })}

      <MapFocus selected={selected} />
    </MapContainer>
  );
}

export { AREA_COORDS, properties };
export default BangaloreMap;
