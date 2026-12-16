import { useCallback, useEffect, useMemo, useState } from "react";
import BangaloreMap, { AREA_COORDS } from "./BangaloreMap";
import PropertyDetailsModal from "./PropertyDetailsModal";
import {
  bookingApi,
  chatApi,
  complaintApi,
  notificationApi,
  paymentApi,
  propertyApi,
  savedApi,
  userApi,
  visitApi,
} from "./services/api";
import "./Dashboard.css";

const EMPTY_PROPERTY_FORM = {
  title: "",
  propertyType: "Apartment",
  area: "Whitefield",
  city: "Bengaluru",
  address: "",
  rent: "",
  securityDeposit: "",
  bhk: "2",
  bathrooms: "2",
  areaInSqft: "",
  furnishing: "Semi-Furnished",
  amenities: "WiFi, Parking, Power Backup",
  imageUrl: "",
  availableFrom: "",
  nearMetro: true,
  nearBusStop: true,
  description: "",
};

function Dashboard({ user, onUserUpdate, onLogout }) {
  const isOwner = user.role === "OWNER";
  const [activeTab, setActiveTab] = useState("overview");
  const [alertMsg, setAlertMsg] = useState({ type: "", text: "" });

  // Core data states
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [visits, setVisits] = useState([]);
  const [savedItems, setSavedItems] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [payments, setPayments] = useState([]);
  const [receivedMessages, setReceivedMessages] = useState([]);

  // Interactive detail states
  const [detailProperty, setDetailProperty] = useState(null);
  const [selectedBookingDetail, setSelectedBookingDetail] = useState(null);
  const [selectedBookingPayments, setSelectedBookingPayments] = useState([]);
  const [selectedVisitDetail, setSelectedVisitDetail] = useState(null);
  const [mapSelected, setMapSelected] = useState(null);

  // Explore filters
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [bhkFilter, setBhkFilter] = useState("");

  // Add/Edit property form
  const [propertyForm, setPropertyForm] = useState(EMPTY_PROPERTY_FORM);
  const [editingPropertyId, setEditingPropertyId] = useState(null);

  // Profile edit
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: user.name || "",
    phone: user.phone || "",
    address: user.address || "",
  });

  // Complaints form
  const [complaintForm, setComplaintForm] = useState({
    subject: "",
    category: "Maintenance",
    description: "",
  });

  // Chat states
  const [chatPartner, setChatPartner] = useState(null);
  const [chatThread, setChatThread] = useState([]);
  const [chatInput, setChatInput] = useState("");

  const notify = (type, text) => setAlertMsg({ type, text });

  const loadDashboardData = useCallback(async () => {
    if (!user?.id) return;

    const tasks = [
      isOwner ? propertyApi.getByOwner(user.id) : propertyApi.getAll(),
      isOwner
        ? bookingApi.getOwnerBookings(user.id)
        : bookingApi.getTenantBookings(user.id),
      isOwner
        ? visitApi.getOwnerVisits(user.id)
        : visitApi.getTenantVisits(user.id),
      notificationApi.getByUser(user.id),
      complaintApi.getByUser(user.id),
      chatApi.getReceived(user.id),
      isOwner ? paymentApi.getAll() : savedApi.getByUser(user.id),
    ];

    const [
      propRes,
      bookRes,
      visitRes,
      notifRes,
      compRes,
      msgRes,
      extraRes,
    ] = await Promise.allSettled(tasks);

    if (propRes.status === "fulfilled" && Array.isArray(propRes.value)) {
      setProperties(propRes.value);
    }
    if (bookRes.status === "fulfilled" && Array.isArray(bookRes.value)) {
      setBookings(bookRes.value);
    }
    if (visitRes.status === "fulfilled" && Array.isArray(visitRes.value)) {
      setVisits(visitRes.value);
    }
    if (notifRes.status === "fulfilled" && Array.isArray(notifRes.value)) {
      setNotifications(notifRes.value);
    }
    if (compRes.status === "fulfilled" && Array.isArray(compRes.value)) {
      setComplaints(compRes.value);
    }
    if (msgRes.status === "fulfilled" && Array.isArray(msgRes.value)) {
      setReceivedMessages(msgRes.value);
    }
    if (extraRes.status === "fulfilled" && Array.isArray(extraRes.value)) {
      if (isOwner) {
        setPayments(extraRes.value);
      } else {
        setSavedItems(extraRes.value);
      }
    }
  }, [user?.id, isOwner]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const savedPropertyIds = useMemo(
    () => new Set(savedItems.map((s) => s.property?.id).filter(Boolean)),
    [savedItems]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const ownerPayments = useMemo(() => {
    if (!isOwner) return [];
    const ownerBookingIds = new Set(bookings.map((b) => b.id));
    return payments.filter((p) => ownerBookingIds.has(p.booking?.id));
  }, [isOwner, bookings, payments]);

  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      const q = search.toLowerCase();
      const matchesQ =
        !q ||
        `${p.title || ""} ${p.area || ""} ${p.address || ""}`
          .toLowerCase()
          .includes(q);
      const matchesType =
        !typeFilter ||
        (p.propertyType || "").toLowerCase() === typeFilter.toLowerCase();
      const matchesBhk = !bhkFilter || Number(p.bhk) === Number(bhkFilter);
      return matchesQ && matchesType && matchesBhk;
    });
  }, [properties, search, typeFilter, bhkFilter]);

  const chatContacts = useMemo(() => {
    const map = new Map();
    const addContact = (u) => {
      if (u?.id && u.id !== user.id && !map.has(u.id)) {
        map.set(u.id, u);
      }
    };
    bookings.forEach((b) => addContact(isOwner ? b.tenant : b.property?.owner));
    visits.forEach((v) => addContact(isOwner ? v.tenant : v.property?.owner));
    receivedMessages.forEach((m) => addContact(m.sender));
    if (!isOwner) {
      properties.forEach((p) => addContact(p.owner));
    }
    return Array.from(map.values());
  }, [bookings, visits, receivedMessages, properties, isOwner, user.id]);

  async function openChatWith(partner) {
    setChatPartner(partner);
    setActiveTab("chat");
    try {
      const conv = await chatApi.getConversation(user.id, partner.id);
      setChatThread(Array.isArray(conv) ? conv : []);
    } catch {
      setChatThread([]);
    }
  }

  async function handleSendChat(e) {
    e.preventDefault();
    if (!chatPartner || !chatInput.trim()) return;
    try {
      const sent = await chatApi.send(user.id, chatPartner.id, chatInput.trim());
      setChatThread((prev) => [...prev, sent]);
      setChatInput("");
    } catch (err) {
      notify("err", err.message);
    }
  }

  async function handleToggleSave(propertyId) {
    try {
      const res = await savedApi.toggle(user.id, propertyId);
      notify("ok", res.saved ? "Saved to your wishlist!" : "Removed from saved houses.");
      loadDashboardData();
    } catch (err) {
      notify("err", err.message);
    }
  }

  async function openBookingDetails(booking) {
    setSelectedBookingDetail(booking);
    try {
      const list = await paymentApi.getByBooking(booking.id);
      setSelectedBookingPayments(Array.isArray(list) ? list : []);
    } catch {
      setSelectedBookingPayments([]);
    }
  }

  async function handleUpdateBookingStatus(id, status) {
    try {
      const updated = await bookingApi.updateStatus(id, status);
      notify("ok", `Booking #${id} marked as ${status}.`);
      setSelectedBookingDetail(updated);
      loadDashboardData();
    } catch (err) {
      notify("err", err.message);
    }
  }

  async function handlePayRent(booking) {
    try {
      const created = await paymentApi.create(booking.id, booking.rentAmount, "UPI");
      await paymentApi.updateStatus(created.id, "SUCCESS");
      notify("ok", `Payment successful! Receipt: ${created.receiptNumber}`);
      await loadDashboardData();
      openBookingDetails({ ...booking, paymentStatus: "PAID" });
    } catch (err) {
      notify("err", err.message);
    }
  }

  async function handleUpdateVisitStatus(id, status) {
    try {
      const updated = await visitApi.updateStatus(id, status);
      notify("ok", `Visit #${id} marked as ${status}.`);
      setSelectedVisitDetail(updated);
      loadDashboardData();
    } catch (err) {
      notify("err", err.message);
    }
  }

  function startEditProperty(prop) {
    setEditingPropertyId(prop.id);
    setPropertyForm({
      title: prop.title || "",
      propertyType: prop.propertyType || "Apartment",
      area: prop.area || "Whitefield",
      city: prop.city || "Bengaluru",
      address: prop.address || "",
      rent: prop.rent ?? "",
      securityDeposit: prop.securityDeposit ?? "",
      bhk: String(prop.bhk ?? 2),
      bathrooms: String(prop.bathrooms ?? 2),
      areaInSqft: prop.areaInSqft ?? "",
      furnishing: prop.furnishing || "Semi-Furnished",
      amenities: prop.amenities || "",
      imageUrl: prop.imageUrl || "",
      availableFrom: prop.availableFrom || "",
      nearMetro: Boolean(prop.nearMetro),
      nearBusStop: Boolean(prop.nearBusStop),
      description: prop.description || "",
    });
    setActiveTab("add-property");
  }

  async function handleSaveProperty(e) {
    e.preventDefault();
    const coords = AREA_COORDS[propertyForm.area.trim().toLowerCase()] || [12.9716, 77.5946];
    const payload = {
      title: propertyForm.title.trim(),
      propertyType: propertyForm.propertyType,
      area: propertyForm.area.trim(),
      city: propertyForm.city.trim() || "Bengaluru",
      address: propertyForm.address.trim(),
      rent: Number(propertyForm.rent),
      securityDeposit: propertyForm.securityDeposit ? Number(propertyForm.securityDeposit) : null,
      bhk: Number(propertyForm.bhk),
      bathrooms: Number(propertyForm.bathrooms),
      areaInSqft: propertyForm.areaInSqft ? Number(propertyForm.areaInSqft) : null,
      furnishing: propertyForm.furnishing,
      amenities: propertyForm.amenities.trim(),
      imageUrl:
        propertyForm.imageUrl.trim() ||
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
      availableFrom: propertyForm.availableFrom || null,
      nearMetro: propertyForm.nearMetro,
      nearBusStop: propertyForm.nearBusStop,
      description: propertyForm.description.trim(),
      latitude: coords[0],
      longitude: coords[1],
    };

    try {
      if (editingPropertyId) {
        await propertyApi.update(editingPropertyId, payload);
        notify("ok", "Property updated successfully!");
      } else {
        await propertyApi.add(user.id, payload);
        notify("ok", "New property listed successfully!");
      }
      setPropertyForm(EMPTY_PROPERTY_FORM);
      setEditingPropertyId(null);
      setActiveTab("properties");
      loadDashboardData();
    } catch (err) {
      notify("err", err.message);
    }
  }

  async function handleDeleteProperty(id) {
    try {
      await propertyApi.delete(id);
      notify("ok", "Property deleted.");
      loadDashboardData();
    } catch (err) {
      notify("err", err.message);
    }
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    try {
      const updated = await userApi.updateProfile(user.id, profileForm);
      onUserUpdate({ ...user, ...updated });
      setEditingProfile(false);
      notify("ok", "Profile updated!");
    } catch (err) {
      notify("err", err.message);
    }
  }

  async function handleCreateComplaint(e) {
    e.preventDefault();
    try {
      await complaintApi.create(
        user.id,
        complaintForm.subject.trim(),
        complaintForm.description.trim(),
        complaintForm.category
      );
      setComplaintForm({ subject: "", category: "Maintenance", description: "" });
      notify("ok", "Complaint submitted!");
      loadDashboardData();
    } catch (err) {
      notify("err", err.message);
    }
  }

  async function handleMarkRead(id) {
    try {
      await notificationApi.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    } catch (err) {
      notify("err", err.message);
    }
  }

  const navItems = isOwner
    ? [
        { id: "overview", label: "📊 Overview" },
        { id: "properties", label: `🏠 My Properties (${properties.length})` },
        { id: "add-property", label: editingPropertyId ? "✏️ Edit Property" : "➕ Add Property" },
        { id: "bookings", label: `📋 Booking Requests (${bookings.length})` },
        { id: "visits", label: `📅 Visit Requests (${visits.length})` },
        { id: "tenants", label: "👥 Tenant Details" },
        { id: "payments", label: `💳 Payments (${ownerPayments.length})` },
        { id: "chat", label: "💬 Messages" },
        { id: "complaints", label: "🛠 Complaints" },
        { id: "notifications", label: "🔔 Notifications", badge: unreadCount },
        { id: "profile", label: "👤 My Profile" },
      ]
    : [
        { id: "overview", label: "📊 Overview" },
        { id: "properties", label: `🔍 Explore Houses (${properties.length})` },
        { id: "bookings", label: `🏠 My Bookings (${bookings.length})` },
        { id: "visits", label: `📅 House Visits (${visits.length})` },
        { id: "saved", label: `❤️ Saved Houses (${savedItems.length})` },
        { id: "chat", label: "💬 Messages" },
        { id: "complaints", label: "🛠 Complaints" },
        { id: "notifications", label: "🔔 Notifications", badge: unreadCount },
        { id: "profile", label: "👤 My Profile" },
      ];

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2>
          Smart<span>Rent.</span>
        </h2>
        <p className="sidebar-role">
          {isOwner ? "OWNER PANEL" : "TENANT PANEL"}
        </p>

        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`sidebar-nav-btn ${activeTab === item.id ? "active" : ""}`}
            onClick={() => {
              if (item.id !== "add-property") setEditingPropertyId(null);
              setActiveTab(item.id);
            }}
          >
            <span>{item.label}</span>
            {item.badge > 0 && <span className="sidebar-badge">{item.badge}</span>}
          </button>
        ))}

        <button type="button" className="sidebar-logout" onClick={onLogout}>
          Logout
        </button>
      </aside>

      <main className="dashboard-main">
        <div className="dashboard-top">
          <div>
            <h1>{isOwner ? "Owner Dashboard" : "Tenant Dashboard"}</h1>
            <p>Welcome back, {user.name}! Click any card or menu item to inspect details.</p>
          </div>
          <div className="dashboard-top-right">
            <button
              type="button"
              className="sr-btn-outline"
              onClick={loadDashboardData}
            >
              ↻ Refresh
            </button>
            <div className="avatar">{user.name?.charAt(0).toUpperCase()}</div>
          </div>
        </div>

        {alertMsg.text && (
          <div
            className={`dash-alert ${
              alertMsg.type === "err" ? "dash-alert-err" : "dash-alert-ok"
            }`}
          >
            <span>{alertMsg.text}</span>
            <button type="button" onClick={() => setAlertMsg({ type: "", text: "" })}>
              ✕
            </button>
          </div>
        )}

        {/* OVERVIEW */}
        {activeTab === "overview" && (
          <>
            <div className="dashboard-cards">
              {isOwner ? (
                <>
                  <button
                    type="button"
                    className="stat-card"
                    onClick={() => setActiveTab("properties")}
                  >
                    <span>🏠</span>
                    <h2>My Properties</h2>
                    <p>{properties.length} Properties</p>
                    <small>Click to view & manage listings →</small>
                  </button>
                  <button
                    type="button"
                    className="stat-card"
                    onClick={() => setActiveTab("bookings")}
                  >
                    <span>📋</span>
                    <h2>Booking Requests</h2>
                    <p>{bookings.length} Requests</p>
                    <small>Click to approve or inspect details →</small>
                  </button>
                  <button
                    type="button"
                    className="stat-card"
                    onClick={() => setActiveTab("visits")}
                  >
                    <span>📅</span>
                    <h2>Scheduled Visits</h2>
                    <p>{visits.length} Visits</p>
                    <small>Click to manage visit slots →</small>
                  </button>
                  <button
                    type="button"
                    className="stat-card"
                    onClick={() => setActiveTab("payments")}
                  >
                    <span>💰</span>
                    <h2>Rent Collected</h2>
                    <p>
                      ₹
                      {ownerPayments
                        .filter((p) => p.paymentStatus === "SUCCESS")
                        .reduce((acc, p) => acc + (p.amount || 0), 0)
                        .toLocaleString("en-IN")}
                    </p>
                    <small>Click to view payment receipts →</small>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="stat-card"
                    onClick={() => setActiveTab("properties")}
                  >
                    <span>🔍</span>
                    <h2>Explore Houses</h2>
                    <p>{properties.length} Available</p>
                    <small>Click to browse & filter homes →</small>
                  </button>
                  <button
                    type="button"
                    className="stat-card"
                    onClick={() => setActiveTab("bookings")}
                  >
                    <span>🏠</span>
                    <h2>My Bookings</h2>
                    <p>{bookings.length} Bookings</p>
                    <small>Click to inspect status & pay rent →</small>
                  </button>
                  <button
                    type="button"
                    className="stat-card"
                    onClick={() => setActiveTab("visits")}
                  >
                    <span>📅</span>
                    <h2>House Visits</h2>
                    <p>{visits.length} Visits</p>
                    <small>Click to check visit approvals →</small>
                  </button>
                  <button
                    type="button"
                    className="stat-card"
                    onClick={() => setActiveTab("saved")}
                  >
                    <span>❤️</span>
                    <h2>Saved Houses</h2>
                    <p>{savedItems.length} Saved</p>
                    <small>Click to view your wishlist →</small>
                  </button>
                </>
              )}
            </div>

            <div className="dash-panel">
              <div className="dash-panel-head">
                <h2>Recent Notifications</h2>
                <button
                  type="button"
                  className="sr-btn-outline"
                  onClick={() => setActiveTab("notifications")}
                >
                  View All ({notifications.length})
                </button>
              </div>
              {notifications.length === 0 ? (
                <p className="sr-muted">No notifications yet.</p>
              ) : (
                <div className="dash-list">
                  {notifications.slice(0, 4).map((n) => (
                    <div className="dash-list-item" key={n.id}>
                      <div>
                        <h4>
                          {!n.read && "🔵 "}
                          {n.title}
                        </h4>
                        <p>{n.message}</p>
                      </div>
                      {!n.read && (
                        <button
                          type="button"
                          className="sr-btn-outline"
                          onClick={() => handleMarkRead(n.id)}
                        >
                          Mark Read
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* PROPERTIES (EXPLORE FOR TENANT / MANAGE FOR OWNER) */}
        {activeTab === "properties" && (
          <div className="dash-panel">
            <div className="dash-panel-head">
              <h2>{isOwner ? "My Listed Properties" : "Explore Rental Houses"}</h2>
              {isOwner && (
                <button
                  type="button"
                  className="sr-btn-primary"
                  onClick={() => {
                    setEditingPropertyId(null);
                    setPropertyForm(EMPTY_PROPERTY_FORM);
                    setActiveTab("add-property");
                  }}
                >
                  + Add New Property
                </button>
              )}
            </div>

            <div className="dash-filter-row">
              <input
                placeholder="Search by title, area, or address..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select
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
                value={bhkFilter}
                onChange={(e) => setBhkFilter(e.target.value)}
              >
                <option value="">Any BHK</option>
                <option value="1">1 BHK</option>
                <option value="2">2 BHK</option>
                <option value="3">3 BHK</option>
              </select>
            </div>

            <div className="dash-prop-grid">
              {filteredProperties.map((p) => (
                <article className="dash-prop-card" key={p.id}>
                  <img
                    src={
                      p.imageUrl ||
                      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800"
                    }
                    alt={p.title}
                    onClick={() => setDetailProperty(p)}
                  />
                  <div className="dash-prop-body">
                    <span className={`status-pill status-${p.availabilityStatus || "AVAILABLE"}`}>
                      {p.propertyType} • {p.availabilityStatus || "AVAILABLE"}
                    </span>
                    <h3>{p.title}</h3>
                    <p className="dash-prop-meta">
                      📍 {p.area}, {p.city || "Bengaluru"}
                    </p>
                    <p className="dash-prop-meta">
                      🛏 {p.bhk} BHK · 🚿 {p.bathrooms || 1} Bath · {p.furnishing || "Semi-Furnished"}
                    </p>
                    <div className="dash-prop-price">
                      ₹{Number(p.rent || 0).toLocaleString("en-IN")}/month
                    </div>

                    <div className="dash-prop-actions">
                      <button
                        type="button"
                        className="sr-btn-primary"
                        onClick={() => setDetailProperty(p)}
                      >
                        View Details
                      </button>
                      {isOwner ? (
                        <>
                          <button
                            type="button"
                            className="sr-btn-outline"
                            onClick={() => startEditProperty(p)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="sr-btn-danger"
                            onClick={() => handleDeleteProperty(p.id)}
                          >
                            Delete
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="sr-btn-outline"
                            onClick={() => handleToggleSave(p.id)}
                          >
                            {savedPropertyIds.has(p.id) ? "❤️ Saved" : "🤍 Save"}
                          </button>
                          <button
                            type="button"
                            className="sr-btn-outline"
                            onClick={() => setMapSelected(p)}
                          >
                            📍 Map
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {filteredProperties.length === 0 && (
              <p className="sr-muted">No properties match your filters.</p>
            )}

            {!isOwner && filteredProperties.length > 0 && (
              <div style={{ marginTop: 24 }}>
                <h3 style={{ marginBottom: 12, color: "#173c32" }}>
                  Interactive Property Map
                </h3>
                <BangaloreMap
                  properties={filteredProperties}
                  selected={mapSelected}
                  onSelect={(house) => {
                    setMapSelected(house);
                    setDetailProperty(house);
                  }}
                />
              </div>
            )}
          </div>
        )}

        {/* ADD / EDIT PROPERTY (OWNER) */}
        {activeTab === "add-property" && isOwner && (
          <div className="dash-panel">
            <div className="dash-panel-head">
              <h2>{editingPropertyId ? "Edit Property Details" : "Add New Rental Property"}</h2>
              {editingPropertyId && (
                <button
                  type="button"
                  className="sr-btn-outline"
                  onClick={() => {
                    setEditingPropertyId(null);
                    setPropertyForm(EMPTY_PROPERTY_FORM);
                  }}
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <form className="dash-form-grid" onSubmit={handleSaveProperty}>
              <label>
                Property Title
                <input
                  value={propertyForm.title}
                  onChange={(e) =>
                    setPropertyForm({ ...propertyForm, title: e.target.value })
                  }
                  placeholder="e.g. Spacious 2BHK near ITPL"
                  required
                />
              </label>

              <label>
                Property Type
                <select
                  value={propertyForm.propertyType}
                  onChange={(e) =>
                    setPropertyForm({ ...propertyForm, propertyType: e.target.value })
                  }
                >
                  <option>Apartment</option>
                  <option>Independent House</option>
                  <option>Single Room</option>
                  <option>PG / Hostel</option>
                </select>
              </label>

              <label>
                Area / Locality
                <input
                  value={propertyForm.area}
                  onChange={(e) =>
                    setPropertyForm({ ...propertyForm, area: e.target.value })
                  }
                  placeholder="Whitefield, HSR Layout, Koramangala..."
                  required
                />
              </label>

              <label>
                Full Address
                <input
                  value={propertyForm.address}
                  onChange={(e) =>
                    setPropertyForm({ ...propertyForm, address: e.target.value })
                  }
                  placeholder="Street, Landmark, Bengaluru"
                  required
                />
              </label>

              <label>
                Monthly Rent (₹)
                <input
                  type="number"
                  min="1000"
                  value={propertyForm.rent}
                  onChange={(e) =>
                    setPropertyForm({ ...propertyForm, rent: e.target.value })
                  }
                  required
                />
              </label>

              <label>
                Security Deposit (₹)
                <input
                  type="number"
                  min="0"
                  value={propertyForm.securityDeposit}
                  onChange={(e) =>
                    setPropertyForm({
                      ...propertyForm,
                      securityDeposit: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                BHK
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={propertyForm.bhk}
                  onChange={(e) =>
                    setPropertyForm({ ...propertyForm, bhk: e.target.value })
                  }
                  required
                />
              </label>

              <label>
                Bathrooms
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={propertyForm.bathrooms}
                  onChange={(e) =>
                    setPropertyForm({ ...propertyForm, bathrooms: e.target.value })
                  }
                  required
                />
              </label>

              <label>
                Area (Sq.ft)
                <input
                  type="number"
                  value={propertyForm.areaInSqft}
                  onChange={(e) =>
                    setPropertyForm({ ...propertyForm, areaInSqft: e.target.value })
                  }
                />
              </label>

              <label>
                Furnishing
                <select
                  value={propertyForm.furnishing}
                  onChange={(e) =>
                    setPropertyForm({ ...propertyForm, furnishing: e.target.value })
                  }
                >
                  <option>Fully Furnished</option>
                  <option>Semi-Furnished</option>
                  <option>Unfurnished</option>
                </select>
              </label>

              <label>
                Available From
                <input
                  type="date"
                  value={propertyForm.availableFrom}
                  onChange={(e) =>
                    setPropertyForm({ ...propertyForm, availableFrom: e.target.value })
                  }
                />
              </label>

              <label>
                Image URL
                <input
                  type="url"
                  value={propertyForm.imageUrl}
                  onChange={(e) =>
                    setPropertyForm({ ...propertyForm, imageUrl: e.target.value })
                  }
                  placeholder="https://..."
                />
              </label>

              <label className="dash-form-full">
                Amenities (comma separated)
                <input
                  value={propertyForm.amenities}
                  onChange={(e) =>
                    setPropertyForm({ ...propertyForm, amenities: e.target.value })
                  }
                  placeholder="WiFi, Lift, Covered Parking, Power Backup"
                />
              </label>

              <div className="dash-form-full dash-checkbox-row">
                <label>
                  <input
                    type="checkbox"
                    checked={propertyForm.nearMetro}
                    onChange={(e) =>
                      setPropertyForm({ ...propertyForm, nearMetro: e.target.checked })
                    }
                  />
                  Near Metro Station
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={propertyForm.nearBusStop}
                    onChange={(e) =>
                      setPropertyForm({ ...propertyForm, nearBusStop: e.target.checked })
                    }
                  />
                  Near Bus Stop
                </label>
              </div>

              <label className="dash-form-full">
                Description
                <textarea
                  rows="3"
                  value={propertyForm.description}
                  onChange={(e) =>
                    setPropertyForm({ ...propertyForm, description: e.target.value })
                  }
                  required
                />
              </label>

              <div className="dash-form-full">
                <button type="submit" className="sr-btn-primary">
                  {editingPropertyId ? "Save Changes" : "Publish Property"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* BOOKINGS */}
        {activeTab === "bookings" && (
          <div className="dash-panel">
            <div className="dash-panel-head">
              <h2>{isOwner ? "Tenant Booking Requests" : "My Bookings"}</h2>
            </div>

            {selectedBookingDetail && (
              <div className="detail-drawer">
                <div className="dash-panel-head">
                  <h3>Booking #{selectedBookingDetail.id} Details</h3>
                  <button
                    type="button"
                    className="sr-btn-outline"
                    onClick={() => setSelectedBookingDetail(null)}
                  >
                    Close Details
                  </button>
                </div>

                <div className="detail-grid">
                  <div>
                    <span>Property</span>
                    <b>{selectedBookingDetail.property?.title}</b>
                  </div>
                  <div>
                    <span>Location</span>
                    <b>{selectedBookingDetail.property?.area}</b>
                  </div>
                  <div>
                    <span>Monthly Rent</span>
                    <b>₹{Number(selectedBookingDetail.rentAmount || 0).toLocaleString("en-IN")}</b>
                  </div>
                  <div>
                    <span>Move-in Date</span>
                    <b>{selectedBookingDetail.moveInDate}</b>
                  </div>
                  <div>
                    <span>Booking Status</span>
                    <b>{selectedBookingDetail.status}</b>
                  </div>
                  <div>
                    <span>Payment Status</span>
                    <b>{selectedBookingDetail.paymentStatus}</b>
                  </div>
                  <div>
                    <span>{isOwner ? "Tenant Name" : "Owner Name"}</span>
                    <b>
                      {isOwner
                        ? selectedBookingDetail.tenant?.name
                        : selectedBookingDetail.property?.owner?.name}
                    </b>
                  </div>
                  <div>
                    <span>{isOwner ? "Tenant Contact" : "Owner Contact"}</span>
                    <b>
                      {isOwner
                        ? `${selectedBookingDetail.tenant?.phone || ""} (${
                            selectedBookingDetail.tenant?.email || ""
                          })`
                        : `${selectedBookingDetail.property?.owner?.phone || ""} (${
                            selectedBookingDetail.property?.owner?.email || ""
                          })`}
                    </b>
                  </div>
                </div>

                {selectedBookingPayments.length > 0 && (
                  <div style={{ marginBottom: 12 }}>
                    <h4 style={{ marginBottom: 6 }}>Payment Receipts</h4>
                    {selectedBookingPayments.map((pay) => (
                      <p key={pay.id} style={{ fontSize: 13 }}>
                        Receipt: <b>{pay.receiptNumber}</b> • ₹{pay.amount} •{" "}
                        {pay.paymentMethod} • <b>{pay.paymentStatus}</b>
                      </p>
                    ))}
                  </div>
                )}

                <div className="dash-list-actions">
                  <button
                    type="button"
                    className="sr-btn-outline"
                    onClick={() => setDetailProperty(selectedBookingDetail.property)}
                  >
                    View Property Specs
                  </button>
                  <button
                    type="button"
                    className="sr-btn-outline"
                    onClick={() =>
                      openChatWith(
                        isOwner
                          ? selectedBookingDetail.tenant
                          : selectedBookingDetail.property?.owner
                      )
                    }
                  >
                    💬 Message {isOwner ? "Tenant" : "Owner"}
                  </button>
                  {!isOwner &&
                    selectedBookingDetail.status === "APPROVED" &&
                    selectedBookingDetail.paymentStatus !== "PAID" && (
                      <button
                        type="button"
                        className="sr-btn-primary"
                        onClick={() => handlePayRent(selectedBookingDetail)}
                      >
                        💳 Pay Rent Now (Demo UPI)
                      </button>
                    )}
                </div>
              </div>
            )}

            {bookings.length === 0 ? (
              <p className="sr-muted">No bookings found yet.</p>
            ) : (
              <div className="dash-list">
                {bookings.map((b) => (
                  <div className="dash-list-item" key={b.id}>
                    <div>
                      <h4>{b.property?.title}</h4>
                      <p>
                        📍 {b.property?.area} • Move-in: <b>{b.moveInDate}</b> • Rent:{" "}
                        <b>₹{Number(b.rentAmount || 0).toLocaleString("en-IN")}</b>
                      </p>
                      <p>
                        {isOwner
                          ? `Tenant: ${b.tenant?.name} (${b.tenant?.phone || b.tenant?.email})`
                          : `Owner: ${b.property?.owner?.name} (${
                              b.property?.owner?.phone || b.property?.owner?.email
                            })`}
                      </p>
                    </div>
                    <div className="dash-list-actions">
                      <span className={`status-pill status-${b.status}`}>{b.status}</span>
                      <span className={`status-pill status-${b.paymentStatus}`}>
                        {b.paymentStatus}
                      </span>
                      <button
                        type="button"
                        className="sr-btn-primary"
                        onClick={() => openBookingDetails(b)}
                      >
                        View Details
                      </button>
                      {isOwner && b.status === "PENDING" && (
                        <>
                          <button
                            type="button"
                            className="sr-btn-secondary"
                            onClick={() => handleUpdateBookingStatus(b.id, "APPROVED")}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="sr-btn-danger"
                            onClick={() => handleUpdateBookingStatus(b.id, "REJECTED")}
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {!isOwner && b.status === "PENDING" && (
                        <button
                          type="button"
                          className="sr-btn-danger"
                          onClick={() => handleUpdateBookingStatus(b.id, "CANCELLED")}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* VISITS */}
        {activeTab === "visits" && (
          <div className="dash-panel">
            <div className="dash-panel-head">
              <h2>{isOwner ? "House Visit Requests" : "My Scheduled Visits"}</h2>
            </div>

            {selectedVisitDetail && (
              <div className="detail-drawer">
                <div className="dash-panel-head">
                  <h3>Visit #{selectedVisitDetail.id} Details</h3>
                  <button
                    type="button"
                    className="sr-btn-outline"
                    onClick={() => setSelectedVisitDetail(null)}
                  >
                    Close
                  </button>
                </div>
                <div className="detail-grid">
                  <div>
                    <span>Property</span>
                    <b>{selectedVisitDetail.property?.title}</b>
                  </div>
                  <div>
                    <span>Visit Date & Time</span>
                    <b>
                      {selectedVisitDetail.visitDate} • {selectedVisitDetail.visitTime}
                    </b>
                  </div>
                  <div>
                    <span>Status</span>
                    <b>{selectedVisitDetail.status}</b>
                  </div>
                  <div>
                    <span>{isOwner ? "Tenant" : "Owner"}</span>
                    <b>
                      {isOwner
                        ? `${selectedVisitDetail.tenant?.name} (${
                            selectedVisitDetail.tenant?.phone || selectedVisitDetail.tenant?.email
                          })`
                        : `${selectedVisitDetail.property?.owner?.name} (${
                            selectedVisitDetail.property?.owner?.phone ||
                            selectedVisitDetail.property?.owner?.email
                          })`}
                    </b>
                  </div>
                </div>
                <button
                  type="button"
                  className="sr-btn-primary"
                  onClick={() => setDetailProperty(selectedVisitDetail.property)}
                >
                  Open Property Details
                </button>
              </div>
            )}

            {visits.length === 0 ? (
              <p className="sr-muted">No house visits scheduled yet.</p>
            ) : (
              <div className="dash-list">
                {visits.map((v) => (
                  <div className="dash-list-item" key={v.id}>
                    <div>
                      <h4>{v.property?.title}</h4>
                      <p>
                        📅 {v.visitDate} at <b>{v.visitTime}</b> • 📍 {v.property?.area}
                      </p>
                      <p>
                        {isOwner
                          ? `Visitor: ${v.tenant?.name} (${v.tenant?.phone || v.tenant?.email})`
                          : `Owner: ${v.property?.owner?.name}`}
                      </p>
                    </div>
                    <div className="dash-list-actions">
                      <span className={`status-pill status-${v.status}`}>{v.status}</span>
                      <button
                        type="button"
                        className="sr-btn-primary"
                        onClick={() => setSelectedVisitDetail(v)}
                      >
                        View Details
                      </button>
                      {isOwner && v.status === "PENDING" && (
                        <>
                          <button
                            type="button"
                            className="sr-btn-secondary"
                            onClick={() => handleUpdateVisitStatus(v.id, "APPROVED")}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="sr-btn-danger"
                            onClick={() => handleUpdateVisitStatus(v.id, "REJECTED")}
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {!isOwner && v.status === "PENDING" && (
                        <button
                          type="button"
                          className="sr-btn-danger"
                          onClick={() => handleUpdateVisitStatus(v.id, "CANCELLED")}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SAVED HOUSES (TENANT) */}
        {activeTab === "saved" && !isOwner && (
          <div className="dash-panel">
            <div className="dash-panel-head">
              <h2>Saved Houses ({savedItems.length})</h2>
            </div>
            {savedItems.length === 0 ? (
              <p className="sr-muted">
                You haven't saved any houses yet. Explore properties and click Save!
              </p>
            ) : (
              <div className="dash-prop-grid">
                {savedItems.map((item) => {
                  const p = item.property;
                  if (!p) return null;
                  return (
                    <article className="dash-prop-card" key={item.id}>
                      <img
                        src={
                          p.imageUrl ||
                          "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800"
                        }
                        alt={p.title}
                        onClick={() => setDetailProperty(p)}
                      />
                      <div className="dash-prop-body">
                        <h3>{p.title}</h3>
                        <p className="dash-prop-meta">📍 {p.area}</p>
                        <div className="dash-prop-price">
                          ₹{Number(p.rent || 0).toLocaleString("en-IN")}/month
                        </div>
                        <div className="dash-prop-actions">
                          <button
                            type="button"
                            className="sr-btn-primary"
                            onClick={() => setDetailProperty(p)}
                          >
                            View Details
                          </button>
                          <button
                            type="button"
                            className="sr-btn-danger"
                            onClick={() => handleToggleSave(p.id)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TENANT DETAILS (OWNER) */}
        {activeTab === "tenants" && isOwner && (
          <div className="dash-panel">
            <div className="dash-panel-head">
              <h2>Tenant Details</h2>
            </div>
            {bookings.length === 0 ? (
              <p className="sr-muted">No tenant booking details available yet.</p>
            ) : (
              <div className="dash-list">
                {bookings.map((b) => (
                  <div className="dash-list-item" key={b.id}>
                    <div>
                      <h4>{b.tenant?.name}</h4>
                      <p>
                        📧 {b.tenant?.email} • 📞 {b.tenant?.phone || "Not provided"}
                      </p>
                      <p>
                        Property: <b>{b.property?.title}</b> • Move-in: {b.moveInDate} • Rent: ₹
                        {Number(b.rentAmount || 0).toLocaleString("en-IN")}
                      </p>
                    </div>
                    <div className="dash-list-actions">
                      <span className={`status-pill status-${b.status}`}>{b.status}</span>
                      <span className={`status-pill status-${b.paymentStatus}`}>
                        {b.paymentStatus}
                      </span>
                      <button
                        type="button"
                        className="sr-btn-primary"
                        onClick={() => openBookingDetails(b) || setActiveTab("bookings")}
                      >
                        Full Details
                      </button>
                      <button
                        type="button"
                        className="sr-btn-outline"
                        onClick={() => openChatWith(b.tenant)}
                      >
                        💬 Message
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PAYMENTS (OWNER) */}
        {activeTab === "payments" && isOwner && (
          <div className="dash-panel">
            <div className="dash-panel-head">
              <h2>Rent Payments & Receipts</h2>
            </div>
            {ownerPayments.length === 0 ? (
              <p className="sr-muted">No rent payments recorded yet.</p>
            ) : (
              <div className="dash-list">
                {ownerPayments.map((pay) => (
                  <div className="dash-list-item" key={pay.id}>
                    <div>
                      <h4>Receipt #{pay.receiptNumber}</h4>
                      <p>
                        Property: <b>{pay.booking?.property?.title}</b> • Tenant:{" "}
                        {pay.booking?.tenant?.name}
                      </p>
                      <p>
                        Amount: <b>₹{Number(pay.amount || 0).toLocaleString("en-IN")}</b> • Method:{" "}
                        {pay.paymentMethod} • Txn: {pay.transactionId}
                      </p>
                    </div>
                    <span className={`status-pill status-${pay.paymentStatus}`}>
                      {pay.paymentStatus}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* MESSAGES / CHAT */}
        {activeTab === "chat" && (
          <div className="dash-panel">
            <div className="dash-panel-head">
              <h2>Messages</h2>
            </div>
            <div className="chat-layout">
              <div className="chat-contacts">
                {chatContacts.length === 0 ? (
                  <p className="sr-muted">No contacts available yet.</p>
                ) : (
                  chatContacts.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className={`chat-contact-btn ${
                        chatPartner?.id === c.id ? "active" : ""
                      }`}
                      onClick={() => openChatWith(c)}
                    >
                      <b>{c.name}</b>
                      <small>{c.role || c.email}</small>
                    </button>
                  ))
                )}
              </div>

              <div className="chat-thread">
                {!chatPartner ? (
                  <p className="sr-muted">
                    Select a contact on the left to view conversation details.
                  </p>
                ) : (
                  <>
                    <div>
                      <h4 style={{ marginBottom: 12, color: "#173c32" }}>
                        Conversation with {chatPartner.name} ({chatPartner.email})
                      </h4>
                      <div className="chat-messages">
                        {chatThread.length === 0 ? (
                          <p className="sr-muted">No messages yet. Say hello!</p>
                        ) : (
                          chatThread.map((m) => {
                            const isMine = m.sender?.id === user.id;
                            return (
                              <div
                                key={m.id}
                                className={`chat-bubble ${isMine ? "me" : "them"}`}
                              >
                                <div>{m.message}</div>
                                <small>{isMine ? "You" : m.sender?.name}</small>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                    <form className="sr-inline-row" onSubmit={handleSendChat}>
                      <input
                        placeholder="Type your message..."
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        required
                      />
                      <button type="submit" className="sr-btn-primary">
                        Send
                      </button>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* COMPLAINTS */}
        {activeTab === "complaints" && (
          <div className="dash-panel">
            <div className="dash-panel-head">
              <h2>Support & Maintenance Complaints</h2>
            </div>

            <form
              className="dash-form-grid"
              style={{ marginBottom: 24 }}
              onSubmit={handleCreateComplaint}
            >
              <label>
                Subject
                <input
                  value={complaintForm.subject}
                  onChange={(e) =>
                    setComplaintForm({ ...complaintForm, subject: e.target.value })
                  }
                  placeholder="e.g. Plumbing leak or billing query"
                  required
                />
              </label>
              <label>
                Category
                <select
                  value={complaintForm.category}
                  onChange={(e) =>
                    setComplaintForm({ ...complaintForm, category: e.target.value })
                  }
                >
                  <option>Maintenance</option>
                  <option>Payment</option>
                  <option>Owner Issue</option>
                  <option>General</option>
                </select>
              </label>
              <label className="dash-form-full">
                Description
                <textarea
                  rows="2"
                  value={complaintForm.description}
                  onChange={(e) =>
                    setComplaintForm({ ...complaintForm, description: e.target.value })
                  }
                  required
                />
              </label>
              <div>
                <button type="submit" className="sr-btn-primary">
                  Submit Complaint
                </button>
              </div>
            </form>

            {complaints.length === 0 ? (
              <p className="sr-muted">No complaints filed.</p>
            ) : (
              <div className="dash-list">
                {complaints.map((c) => (
                  <div className="dash-list-item" key={c.id}>
                    <div>
                      <h4>
                        {c.subject} ({c.category})
                      </h4>
                      <p>{c.description}</p>
                      {c.adminResponse && (
                        <p>
                          <b>Admin Response:</b> {c.adminResponse}
                        </p>
                      )}
                    </div>
                    <span className={`status-pill status-${c.status || "OPEN"}`}>
                      {c.status || "OPEN"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* NOTIFICATIONS */}
        {activeTab === "notifications" && (
          <div className="dash-panel">
            <div className="dash-panel-head">
              <h2>All Notifications</h2>
            </div>
            {notifications.length === 0 ? (
              <p className="sr-muted">You're all caught up!</p>
            ) : (
              <div className="dash-list">
                {notifications.map((n) => (
                  <div className="dash-list-item" key={n.id}>
                    <div>
                      <h4>
                        {!n.read && "🔵 "}
                        {n.title}
                      </h4>
                      <p>{n.message}</p>
                    </div>
                    <div className="dash-list-actions">
                      <span className="sr-chip">{n.type}</span>
                      {!n.read && (
                        <button
                          type="button"
                          className="sr-btn-primary"
                          onClick={() => handleMarkRead(n.id)}
                        >
                          Mark as Read
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PROFILE */}
        {activeTab === "profile" && (
          <div className="profile-card">
            <div className="dash-panel-head">
              <h2>My Profile</h2>
              <button
                type="button"
                className="sr-btn-outline"
                onClick={() => {
                  setProfileForm({
                    name: user.name || "",
                    phone: user.phone || "",
                    address: user.address || "",
                  });
                  setEditingProfile(!editingProfile);
                }}
              >
                {editingProfile ? "Cancel" : "Edit Profile"}
              </button>
            </div>

            {!editingProfile ? (
              <>
                <p>
                  <b>Name:</b> {user.name}
                </p>
                <p>
                  <b>Email:</b> {user.email}
                </p>
                <p>
                  <b>Phone:</b> {user.phone || "Not provided"}
                </p>
                <p>
                  <b>Address:</b> {user.address || "Not provided"}
                </p>
                <p>
                  <b>Account Type:</b> {isOwner ? "Property Owner" : "Tenant"}
                </p>
                <p>
                  <b>Verification Status:</b>{" "}
                  {user.verified ? "✓ Verified" : "Pending Verification"}
                </p>
              </>
            ) : (
              <form className="dash-form-grid" onSubmit={handleSaveProfile}>
                <label>
                  Full Name
                  <input
                    value={profileForm.name}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, name: e.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  Phone Number
                  <input
                    value={profileForm.phone}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, phone: e.target.value })
                    }
                  />
                </label>
                <label className="dash-form-full">
                  Address
                  <input
                    value={profileForm.address}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, address: e.target.value })
                    }
                  />
                </label>
                <div>
                  <button type="submit" className="sr-btn-primary">
                    Save Profile
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </main>

      {detailProperty && (
        <PropertyDetailsModal
          property={detailProperty}
          user={user}
          isSaved={savedPropertyIds.has(detailProperty.id)}
          onClose={() => setDetailProperty(null)}
          onToggleSave={handleToggleSave}
          onActionSuccess={loadDashboardData}
        />
      )}
    </div>
  );
}

export default Dashboard;
