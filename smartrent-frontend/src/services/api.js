const API_URL = "http://localhost:8081";

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    const message =
      (data && typeof data === "object" && (data.error || data.message)) ||
      (typeof data === "string" && data) ||
      `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data;
}

export const propertyApi = {
  getAll: () => apiRequest("/api/properties/all"),
  getById: (id) => apiRequest(`/api/properties/${id}`),
  getByOwner: (ownerId) => apiRequest(`/api/properties/owner/${ownerId}`),
  add: (ownerId, payload) =>
    apiRequest(`/api/properties/add/${ownerId}`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: (id, payload) =>
    apiRequest(`/api/properties/update/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  delete: (id) =>
    apiRequest(`/api/properties/delete/${id}`, {
      method: "DELETE",
    }),
};

export const bookingApi = {
  create: (payload) =>
    apiRequest("/api/bookings/create", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getTenantBookings: (tenantId) =>
    apiRequest(`/api/bookings/tenant/${tenantId}`),
  getOwnerBookings: (ownerId) =>
    apiRequest(`/api/bookings/owner/${ownerId}`),
  updateStatus: (id, status) =>
    apiRequest(`/api/bookings/${id}/status?status=${encodeURIComponent(status)}`, {
      method: "PUT",
    }),
};

export const visitApi = {
  book: (tenantId, propertyId, visitDate, visitTime) =>
    apiRequest(
      `/api/visits/book?tenantId=${tenantId}&propertyId=${propertyId}&visitDate=${encodeURIComponent(
        visitDate
      )}&visitTime=${encodeURIComponent(visitTime)}`,
      { method: "POST" }
    ),
  getTenantVisits: (tenantId) => apiRequest(`/api/visits/tenant/${tenantId}`),
  getOwnerVisits: (ownerId) => apiRequest(`/api/visits/owner/${ownerId}`),
  updateStatus: (id, status) =>
    apiRequest(`/api/visits/${id}/status?status=${encodeURIComponent(status)}`, {
      method: "PUT",
    }),
};

export const paymentApi = {
  create: (bookingId, amount, method) =>
    apiRequest(
      `/api/payments/create?bookingId=${bookingId}&amount=${amount}&method=${encodeURIComponent(
        method
      )}`,
      { method: "POST" }
    ),
  updateStatus: (id, status) =>
    apiRequest(`/api/payments/${id}/status?status=${encodeURIComponent(status)}`, {
      method: "PUT",
    }),
  getByBooking: (bookingId) => apiRequest(`/api/payments/booking/${bookingId}`),
  getAll: () => apiRequest("/api/payments/all"),
};

export const reviewApi = {
  add: (userId, propertyId, rating, comment) =>
    apiRequest(
      `/api/reviews/add?userId=${userId}&propertyId=${propertyId}&rating=${rating}&comment=${encodeURIComponent(
        comment
      )}`,
      { method: "POST" }
    ),
  getByProperty: (propertyId) => apiRequest(`/api/reviews/property/${propertyId}`),
  getByUser: (userId) => apiRequest(`/api/reviews/user/${userId}`),
};

export const savedApi = {
  toggle: (userId, propertyId) =>
    apiRequest(`/api/saved/toggle?userId=${userId}&propertyId=${propertyId}`, {
      method: "POST",
    }),
  getByUser: (userId) => apiRequest(`/api/saved/user/${userId}`),
};

export const complaintApi = {
  create: (userId, subject, description, category) =>
    apiRequest(
      `/api/complaints/create?userId=${userId}&subject=${encodeURIComponent(
        subject
      )}&description=${encodeURIComponent(description)}&category=${encodeURIComponent(
        category
      )}`,
      { method: "POST" }
    ),
  getByUser: (userId) => apiRequest(`/api/complaints/user/${userId}`),
  getAll: () => apiRequest("/api/complaints/all"),
};

export const chatApi = {
  send: (senderId, receiverId, message) =>
    apiRequest(
      `/api/chat/send?senderId=${senderId}&receiverId=${receiverId}&message=${encodeURIComponent(
        message
      )}`,
      { method: "POST" }
    ),
  getConversation: (senderId, receiverId) =>
    apiRequest(`/api/chat/conversation?senderId=${senderId}&receiverId=${receiverId}`),
  getReceived: (userId) => apiRequest(`/api/chat/received/${userId}`),
};

export const notificationApi = {
  getByUser: (userId) => apiRequest(`/api/notifications/user/${userId}`),
  getUnread: (userId) => apiRequest(`/api/notifications/unread/${userId}`),
  markAsRead: (id) =>
    apiRequest(`/api/notifications/${id}/read`, { method: "PUT" }),
};

export const userApi = {
  getMe: () => apiRequest("/api/users/me"),
  updateProfile: (id, payload) =>
    apiRequest(`/api/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
};

export { API_URL };
