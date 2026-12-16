
import { useState } from 'react'
import BangaloreMap from './BangaloreMap'

function UserDashboard({ user, properties, onLogout }) {
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')

  const filtered = properties.filter(p =>
    p.location.toLowerCase().includes(search.toLowerCase()) &&
    (!type || p.type === type)
  )

  return (
    <div className="dashboard">
      <nav className="dashboard-nav">
        <h2>Smart<span>Rent</span> - Tenant</h2>
        <div>Welcome, {user.name} <button onClick={onLogout}>Logout</button></div>
      </nav>

      <main className="dashboard-content">
        <h1>Find Your Perfect Home</h1>
        <p>Search rental homes across Bengaluru.</p>

        <div className="filter-bar">
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search area: Whitefield, Marathahalli..." />
          <select value={type} onChange={e => setType(e.target.value)}>
            <option value="">All Property Types</option>
            <option>Apartment</option>
            <option>Independent House</option>
            <option>PG / Hostel</option>
            <option>Single Room</option>
            <option>Shared Room</option>
          </select>
        </div>

        <BangaloreMap properties={filtered} />

        <section className="dashboard-panel">
          <h2>Available Rental Properties ({filtered.length})</h2>
          <div className="property-grid">
            {filtered.map(p => (
              <article className="property-card" key={p.id}>
                {p.image && <img src={p.image} alt={p.title} />}
                <div className="property-info">
                  <h3>{p.title}</h3>
                  <p>{p.location}, Bengaluru</p>
                  <p>{p.address}</p>
                  <h3>₹{p.rent.toLocaleString('en-IN')} / month</h3>
                  <p>{p.type} · {p.bedrooms} bedrooms</p>
                  <p>{p.description}</p>
                  <hr />
                  <h4>Owner Details</h4>
                  <p>Name: {p.ownerName}</p>
                  <p>Email: {p.ownerEmail}</p>
                  <p>Mobile: {p.ownerMobile}</p>
                  <a href={`tel:${p.ownerMobile}`} className="contact-owner">
                    Contact Owner
                  </a>
                </div>
              </article>
            ))}
          </div>
          {filtered.length === 0 && <p>No properties found. Try another area.</p>}
        </section>
      </main>
    </div>
  )
}

export default UserDashboard
