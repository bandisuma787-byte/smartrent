import { useEffect, useState } from "react";
import BangaloreMap, { properties as fallbackProperties } from "./BangaloreMap";
import PropertyDetailsModal from "./PropertyDetailsModal";
import { propertyApi } from "./services/api";
import "./App.css";

function Home({ onLoginClick, onRegisterClick }) {
  const [houses, setHouses] = useState(fallbackProperties);
  const [selected, setSelected] = useState(null);
  const [detailHouse, setDetailHouse] = useState(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [bhkFilter, setBhkFilter] = useState("");
  const [maxRent, setMaxRent] = useState("");
  const [backendConnected, setBackendConnected] = useState(false);

  useEffect(() => {
    propertyApi
      .getAll()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setHouses(data);
          setBackendConnected(true);
        }
      })
      .catch(() => {
        setBackendConnected(false);
      });
  }, []);

  const filtered = houses.filter((house) => {
    const title = house.title || house.name || "";
    const area = house.area || house.location || "";
    const type = house.propertyType || house.type || "";
    const bhk = Number(house.bhk ?? house.beds ?? 0);
    const rent = Number(house.rent || 0);

    const matchesSearch = (area + " " + title + " " + (house.address || ""))
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesType =
      !typeFilter || type.toLowerCase() === typeFilter.toLowerCase();
    const matchesBhk = !bhkFilter || bhk === Number(bhkFilter);
    const matchesRent = !maxRent || rent <= Number(maxRent);

    return matchesSearch && matchesType && matchesBhk && matchesRent;
  });

  return (
    <div className="app">
      {/* NAVBAR */}
      <nav className="navbar">
        <a className="logo" href="#home">
          Smart<span>Rent.</span>
        </a>

        <div className="navlinks">
          <a href="#home">Home</a>
          <a href="#properties">Properties</a>
          <a href="#map">Explore Map</a>
          <a href="#about">About</a>
        </div>

        <div className="nav-buttons">
          <button type="button" className="nav-login-btn" onClick={onLoginClick}>
            Login
          </button>
          <button type="button" className="register nav-reg-btn" onClick={onRegisterClick}>
            Register
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero" id="home">
        <div className="hero-content">
          <span className="tag">
            FIND YOUR PERFECT HOME {backendConnected ? "• LIVE LISTINGS" : ""}
          </span>

          <h1>
            Find a place where
            <br />
            life feels <span>like home.</span>
          </h1>

          <p>
            Discover verified rental homes across Bangalore. Explore interactive
            maps, compare amenities, schedule visits, and connect directly with
            property owners.
          </p>

          <a href="#properties" className="primary-btn">
            Explore Properties →
          </a>
        </div>
      </section>

      {/* PROPERTIES */}
      <section className="properties section" id="properties">
        <div className="section-heading">
          <span>OUR COLLECTION</span>
          <h2>Explore Our Properties</h2>
          <p>Click any property to inspect full details, amenities, and owner contact.</p>
        </div>

        <div className="home-filter-bar">
          <input
            className="search"
            placeholder="Search house name, area, or address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="home-filter-select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="">All Types</option>
            <option value="Apartment">Apartment</option>
            <option value="Independent House">Independent House</option>
            <option value="Single Room">Single Room</option>
            <option value="PG / Hostel">PG / Hostel</option>
          </select>
          <select
            className="home-filter-select"
            value={bhkFilter}
            onChange={(e) => setBhkFilter(e.target.value)}
          >
            <option value="">Any BHK</option>
            <option value="1">1 BHK</option>
            <option value="2">2 BHK</option>
            <option value="3">3 BHK</option>
          </select>
          <select
            className="home-filter-select"
            value={maxRent}
            onChange={(e) => setMaxRent(e.target.value)}
          >
            <option value="">Any Budget</option>
            <option value="15000">Up to ₹15,000</option>
            <option value="25000">Up to ₹25,000</option>
            <option value="35000">Up to ₹35,000</option>
          </select>
        </div>

        <div className="house-grid">
          {filtered.map((house) => {
            const title = house.title || house.name;
            const area = house.area || house.location;
            const type = house.propertyType || house.type || "Apartment";
            const beds = house.bhk ?? house.beds ?? 2;
            const baths = house.bathrooms ?? house.baths ?? 2;
            const img =
              house.imageUrl ||
              house.image ||
              "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800";

            return (
              <article className="house-card" key={house.id}>
                <img
                  src={img}
                  alt={title}
                  onClick={() => setDetailHouse(house)}
                  style={{ cursor: "pointer" }}
                />

                <div className="house-info">
                  <span className="house-type">{type}</span>

                  <h3>{title}</h3>

                  <p>📍 {area}, Bangalore</p>

                  <div className="features">
                    <span>🛏 {beds} BHK</span>
                    <span>🚿 {baths} Baths</span>
                    {house.nearMetro && <span>🚇 Metro</span>}
                  </div>

                  <div className="card-bottom">
                    <strong>
                      ₹{Number(house.rent || 0).toLocaleString("en-IN")}
                      <small>/month</small>
                    </strong>

                    <div className="card-btn-group">
                      <button
                        type="button"
                        className="btn-details"
                        onClick={() => setDetailHouse(house)}
                      >
                        View Details
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(house);
                          document
                            .getElementById("map")
                            .scrollIntoView({ behavior: "smooth" });
                        }}
                      >
                        Map
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {filtered.length === 0 && <p className="empty">No properties found.</p>}
      </section>

      {/* BANGALORE MAP */}
      <section className="map-section section" id="map">
        <div className="section-heading">
          <span>EXPLORE LOCATIONS</span>
          <h2>Find Homes Across Bangalore</h2>
          <p>Click any location or pin to view property details on the map.</p>
        </div>

        <div className="map-layout">
          <div className="map-details">
            <h3>Available Locations</h3>

            {filtered.map((house) => (
              <button
                className="location-item"
                key={house.id}
                onClick={() => setSelected(house)}
              >
                <span>🏠</span>

                <span>
                  <strong>{house.area || house.location}</strong>
                  <small>{house.title || house.name}</small>
                </span>

                <b>₹{Number(house.rent || 0).toLocaleString("en-IN")}</b>
              </button>
            ))}
          </div>

          <div className="map-wrapper">
            <BangaloreMap
              properties={filtered}
              selected={selected}
              onSelect={setSelected}
            />
          </div>
        </div>

        {selected && (
          <div className="selected-house">
            <div>
              <h3>{selected.title || selected.name}</h3>
              <p>📍 {selected.area || selected.location}, Bangalore</p>
              <strong>
                ₹{Number(selected.rent || 0).toLocaleString("en-IN")} / month
              </strong>
            </div>
            <button
              type="button"
              className="primary-btn"
              style={{ border: "none" }}
              onClick={() => setDetailHouse(selected)}
            >
              View Full Details →
            </button>
          </div>
        )}
      </section>

      {/* ABOUT */}
      <section className="about section" id="about">
        <div>
          <span>WHO WE ARE</span>

          <h2>Making house hunting simple and smarter.</h2>

          <p>
            SmartRent connects property owners and tenants seamlessly. Explore
            verified listings, schedule house visits, book rentals online, track
            payments, and chat directly inside your dashboard.
          </p>

          <a href="#properties" className="primary-btn">
            Discover More →
          </a>
        </div>

        <div className="about-image">
          <img
            src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=900"
            alt="Modern SmartRent Home"
          />
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <h2>
          Smart<span>Rent.</span>
        </h2>

        <p>Your next home is just one click away.</p>

        <p>© 2026 SmartRent. All rights reserved.</p>
      </footer>

      {detailHouse && (
        <PropertyDetailsModal
          property={detailHouse}
          onClose={() => setDetailHouse(null)}
          onRequireLogin={() => {
            setDetailHouse(null);
            onLoginClick();
          }}
        />
      )}
    </div>
  );
}

export default Home;
