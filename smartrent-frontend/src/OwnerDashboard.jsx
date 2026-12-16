
import { useState } from 'react'

function OwnerDashboard({ user, properties, setProperties, onLogout }) {
  const [form, setForm] = useState({
    title: '',
    location: '',
    address: '',
    type: 'Apartment',
    rent: '',
    bedrooms: '',
    description: '',
    image: ''
  })

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function addProperty(e) {
    e.preventDefault()

    const property = {
      ...form,
      id: Date.now(),
      rent: Number(form.rent),
      bedrooms: Number(form.bedrooms),
      ownerName: user.name,
      ownerEmail: user.email,
      ownerMobile: user.mobile
    }

    setProperties([...properties, property])
    setForm({
      title: '', location: '', address: '', type: 'Apartment',
      rent: '', bedrooms: '', description: '', image: ''
    })
    alert('Property added successfully!')
  }

  const myProperties = properties.filter(p => p.ownerEmail === user.email)

  return (
    <div className="dashboard">
      <nav className="dashboard-nav">
        <h2>Smart<span>Rent</span> - Owner</h2>
        <div>Welcome, {user.name} <button onClick={onLogout}>Logout</button></div>
      </nav>

      <main className="dashboard-content">
        <h1>Owner Dashboard</h1>
        <p>Manage your rental properties here.</p>

        <section className="dashboard-panel">
          <h2>Add New Property</h2>
          <form className="property-form" onSubmit={addProperty}>
            <input name="title" value={form.title} onChange={update}
              placeholder="Property title" required />
            <input name="location" value={form.location} onChange={update}
              placeholder="Area (e.g. Whitefield)" required />
            <input name="address" value={form.address} onChange={update}
              placeholder="Full address in Bengaluru" required />

            <select name="type" value={form.type} onChange={update}>
              <option>Apartment</option>
              <option>Independent House</option>
              <option>PG / Hostel</option>
              <option>Single Room</option>
              <option>Shared Room</option>
            </select>

            <input name="rent" type="number" min="1" value={form.rent}
              onChange={update} placeholder="Monthly rent (₹)" required />
            <input name="bedrooms" type="number" min="0" value={form.bedrooms}
              onChange={update} placeholder="Number of bedrooms" required />
            <input name="image" type="url" value={form.image}
              onChange={update} placeholder="Property image URL (optional)" />
            <textarea name="description" value={form.description}
              onChange={update} placeholder="Property description" required />
            <button className="primary-button" type="submit">Add Property</button>
          </form>
        </section>

        <section className="dashboard-panel">
          <h2>My Properties ({myProperties.length})</h2>
          <div className="property-grid">
            {myProperties.map(p => (
              <article className="property-card" key={p.id}>
                {p.image && <img src={p.image} alt={p.title} />}
                <div className="property-info">
                  <h3>{p.title}</h3>
                  <p>{p.location}, Bengaluru</p>
                  <p>₹{p.rent.toLocaleString('en-IN')} / month</p>
                  <p>{p.type} · {p.bedrooms} bedrooms</p>
                  <button className="delete-button"
                    onClick={() => setProperties(properties.filter(x => x.id !== p.id))}>
                    Delete Property
                  </button>
                </div>
              </article>
            ))}
            {myProperties.length === 0 && <p>You have not added any properties yet.</p>}
          </div>
        </section>
      </main>
    </div>
  )
}

export default OwnerDashboard
