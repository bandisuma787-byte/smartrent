import { useEffect, useState } from "react";
import {
  bookingApi,
  chatApi,
  reviewApi,
  savedApi,
  visitApi,
} from "./services/api";

function PropertyDetailsModal({
  property,
  user,
  isSaved = false,
  onClose,
  onRequireLogin,
  onToggleSave,
  onActionSuccess,
}) {
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  const [activeAction, setActiveAction] = useState(null); // "visit" | "book" | "message" | "review"
  const [visitDate, setVisitDate] = useState("");
  const [visitTime, setVisitTime] = useState("10:00 AM");
  const [moveInDate, setMoveInDate] = useState("");
  const [messageText, setMessageText] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!property?.id) return;
    setLoadingReviews(true);
    reviewApi
      .getByProperty(property.id)
      .then((data) => setReviews(Array.isArray(data) ? data : []))
      .catch(() => setReviews([]))
      .finally(() => setLoadingReviews(false));
  }, [property?.id]);

  if (!property) return null;

  const title = property.title || property.name;
  const area = property.area || property.location;
  const image =
    property.imageUrl ||
    property.image ||
    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800";
  const amenitiesList = (property.amenities || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const today = new Date().toISOString().split("T")[0];
  const isTenant = user?.role === "TENANT";
  const isOwnerOfThis = user?.id && property.owner?.id === user.id;

  function ensureLoggedIn(actionName) {
    if (!user?.id) {
      if (onRequireLogin) {
        onRequireLogin();
      } else {
        setFeedback({
          type: "error",
          text: `Please login to ${actionName}.`,
        });
      }
      return false;
    }
    return true;
  }

  async function handleBookVisit(e) {
    e.preventDefault();
    if (!ensureLoggedIn("book a visit")) return;
    setSubmitting(true);
    setFeedback({ type: "", text: "" });
    try {
      await visitApi.book(user.id, property.id, visitDate, visitTime);
      setFeedback({
        type: "success",
        text: "House visit scheduled! Owner has been notified.",
      });
      setActiveAction(null);
      if (onActionSuccess) onActionSuccess();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleBookProperty(e) {
    e.preventDefault();
    if (!ensureLoggedIn("book this property")) return;
    setSubmitting(true);
    setFeedback({ type: "", text: "" });
    try {
      await bookingApi.create({
        tenantId: user.id,
        propertyId: property.id,
        moveInDate,
      });
      setFeedback({
        type: "success",
        text: "Booking request sent! Track it in My Bookings.",
      });
      setActiveAction(null);
      if (onActionSuccess) onActionSuccess();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSendMessage(e) {
    e.preventDefault();
    if (!ensureLoggedIn("message the owner")) return;
    if (!property.owner?.id) {
      setFeedback({ type: "error", text: "Owner contact ID unavailable for this demo item." });
      return;
    }
    setSubmitting(true);
    setFeedback({ type: "", text: "" });
    try {
      await chatApi.send(user.id, property.owner.id, messageText.trim());
      setFeedback({
        type: "success",
        text: `Message sent to ${property.owner.name}!`,
      });
      setMessageText("");
      setActiveAction(null);
      if (onActionSuccess) onActionSuccess();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAddReview(e) {
    e.preventDefault();
    if (!ensureLoggedIn("submit a review")) return;
    setSubmitting(true);
    setFeedback({ type: "", text: "" });
    try {
      const created = await reviewApi.add(
        user.id,
        property.id,
        Number(rating),
        comment.trim()
      );
      setReviews((prev) => [created, ...prev]);
      setComment("");
      setRating(5);
      setActiveAction(null);
      setFeedback({ type: "success", text: "Review published!" });
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSaveClick() {
    if (!ensureLoggedIn("save properties")) return;
    if (onToggleSave) {
      onToggleSave(property.id);
    } else {
      try {
        await savedApi.toggle(user.id, property.id);
      } catch (err) {
        setFeedback({ type: "error", text: err.message });
      }
    }
  }

  return (
    <div className="sr-modal-backdrop" onClick={onClose}>
      <div className="sr-modal" onClick={(e) => e.stopPropagation()}>
        <button className="sr-modal-close" onClick={onClose} aria-label="Close">
          ✕
        </button>

        <div className="sr-modal-hero">
          <img src={image} alt={title} />
          <div className="sr-modal-badges">
            <span className="sr-badge sr-badge-primary">
              {property.propertyType || property.type || "Apartment"}
            </span>
            <span className="sr-badge sr-badge-status">
              {property.availabilityStatus || "AVAILABLE"}
            </span>
            {property.verified && (
              <span className="sr-badge sr-badge-verified">✓ Verified</span>
            )}
          </div>
        </div>

        <div className="sr-modal-body">
          <div className="sr-modal-header">
            <div>
              <h2>{title}</h2>
              <p className="sr-modal-loc">
                📍 {property.address ? `${property.address}, ` : ""}
                {area}, {property.city || "Bengaluru"}
              </p>
            </div>
            <div className="sr-modal-price">
              <strong>₹{Number(property.rent || 0).toLocaleString("en-IN")}</strong>
              <span>/month</span>
              {property.securityDeposit ? (
                <small>
                  Deposit: ₹{Number(property.securityDeposit).toLocaleString("en-IN")}
                </small>
              ) : null}
            </div>
          </div>

          <div className="sr-spec-grid">
            <div className="sr-spec-box">
              <span>🛏 Bedrooms</span>
              <b>{property.bhk ?? property.beds ?? 2} BHK</b>
            </div>
            <div className="sr-spec-box">
              <span>🚿 Bathrooms</span>
              <b>{property.bathrooms ?? property.baths ?? 2}</b>
            </div>
            <div className="sr-spec-box">
              <span>📐 Area</span>
              <b>{property.areaInSqft ? `${property.areaInSqft} sqft` : "1,200 sqft"}</b>
            </div>
            <div className="sr-spec-box">
              <span>🛋 Furnishing</span>
              <b>{property.furnishing || "Semi-Furnished"}</b>
            </div>
          </div>

          <div className="sr-proximity-row">
            {property.nearMetro && <span className="sr-chip">🚇 Near Metro</span>}
            {property.nearBusStop && <span className="sr-chip">🚌 Near Bus Stop</span>}
            {property.availableFrom && (
              <span className="sr-chip">📅 Available from {property.availableFrom}</span>
            )}
          </div>

          {property.description && (
            <div className="sr-section-block">
              <h4>About This Property</h4>
              <p>{property.description}</p>
            </div>
          )}

          {amenitiesList.length > 0 && (
            <div className="sr-section-block">
              <h4>Amenities</h4>
              <div className="sr-amenities-list">
                {amenitiesList.map((item) => (
                  <span className="sr-amenity-tag" key={item}>
                    ✓ {item}
                  </span>
                ))}
              </div>
            </div>
          )}

          {property.owner && (
            <div className="sr-owner-card">
              <div>
                <h4>Owner Details</h4>
                <p>
                  <b>{property.owner.name}</b>{" "}
                  {property.owner.verified ? "✓ Verified Owner" : ""}
                </p>
                <p>📧 {property.owner.email}</p>
                <p>📞 {property.owner.phone || "Not shared"}</p>
              </div>
              {!isOwnerOfThis && (
                <button
                  type="button"
                  className="sr-btn-outline"
                  onClick={() =>
                    ensureLoggedIn("message the owner") &&
                    setActiveAction(activeAction === "message" ? null : "message")
                  }
                >
                  💬 Message Owner
                </button>
              )}
            </div>
          )}

          {feedback.text && (
            <div
              className={`sr-feedback ${
                feedback.type === "error" ? "sr-feedback-err" : "sr-feedback-ok"
              }`}
            >
              {feedback.text}
            </div>
          )}

          {!isOwnerOfThis && (
            <div className="sr-modal-actions">
              {(!user || isTenant) && (
                <>
                  <button
                    type="button"
                    className="sr-btn-primary"
                    onClick={() =>
                      ensureLoggedIn("book this property") &&
                      setActiveAction(activeAction === "book" ? null : "book")
                    }
                  >
                    🏠 Book Property
                  </button>
                  <button
                    type="button"
                    className="sr-btn-secondary"
                    onClick={() =>
                      ensureLoggedIn("schedule a visit") &&
                      setActiveAction(activeAction === "visit" ? null : "visit")
                    }
                  >
                    📅 Schedule Visit
                  </button>
                </>
              )}
              <button
                type="button"
                className="sr-btn-outline"
                onClick={handleSaveClick}
              >
                {isSaved ? "❤️ Saved" : "🤍 Save House"}
              </button>
              <button
                type="button"
                className="sr-btn-outline"
                onClick={() =>
                  ensureLoggedIn("write a review") &&
                  setActiveAction(activeAction === "review" ? null : "review")
                }
              >
                ⭐ Add Review
              </button>
            </div>
          )}

          {activeAction === "visit" && (
            <form className="sr-inline-form" onSubmit={handleBookVisit}>
              <h4>Schedule a House Visit</h4>
              <div className="sr-inline-row">
                <input
                  type="date"
                  min={today}
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  required
                />
                <select
                  value={visitTime}
                  onChange={(e) => setVisitTime(e.target.value)}
                >
                  <option>10:00 AM</option>
                  <option>12:00 PM</option>
                  <option>03:00 PM</option>
                  <option>05:30 PM</option>
                </select>
                <button type="submit" className="sr-btn-primary" disabled={submitting}>
                  {submitting ? "Booking..." : "Confirm Visit"}
                </button>
              </div>
            </form>
          )}

          {activeAction === "book" && (
            <form className="sr-inline-form" onSubmit={handleBookProperty}>
              <h4>Request Property Booking</h4>
              <div className="sr-inline-row">
                <input
                  type="date"
                  min={today}
                  value={moveInDate}
                  onChange={(e) => setMoveInDate(e.target.value)}
                  required
                />
                <button type="submit" className="sr-btn-primary" disabled={submitting}>
                  {submitting ? "Sending..." : "Send Booking Request"}
                </button>
              </div>
            </form>
          )}

          {activeAction === "message" && (
            <form className="sr-inline-form" onSubmit={handleSendMessage}>
              <h4>Message {property.owner?.name}</h4>
              <div className="sr-inline-row">
                <input
                  placeholder="Ask about availability, deposit, or visit..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  required
                />
                <button type="submit" className="sr-btn-primary" disabled={submitting}>
                  {submitting ? "Sending..." : "Send"}
                </button>
              </div>
            </form>
          )}

          {activeAction === "review" && (
            <form className="sr-inline-form" onSubmit={handleAddReview}>
              <h4>Write a Review</h4>
              <div className="sr-inline-row">
                <select
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                >
                  <option value={5}>★★★★★ (5)</option>
                  <option value={4}>★★★★☆ (4)</option>
                  <option value={3}>★★★☆☆ (3)</option>
                  <option value={2}>★★☆☆☆ (2)</option>
                  <option value={1}>★☆☆☆☆ (1)</option>
                </select>
                <input
                  placeholder="Share your experience..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                />
                <button type="submit" className="sr-btn-primary" disabled={submitting}>
                  {submitting ? "Posting..." : "Post Review"}
                </button>
              </div>
            </form>
          )}

          <div className="sr-section-block">
            <h4>Reviews ({reviews.length})</h4>
            {loadingReviews ? (
              <p className="sr-muted">Loading reviews...</p>
            ) : reviews.length === 0 ? (
              <p className="sr-muted">No reviews yet. Be the first to review!</p>
            ) : (
              <div className="sr-review-list">
                {reviews.map((r) => (
                  <div className="sr-review-item" key={r.id}>
                    <div className="sr-review-head">
                      <b>{r.user?.name || "Tenant"}</b>
                      <span>{"★".repeat(r.rating || 5)}</span>
                    </div>
                    <p>{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PropertyDetailsModal;
