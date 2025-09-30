from flask import Flask, render_template, request, redirect, url_for, flash
import sqlite3
import os
from datetime import datetime

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "bookings.db")

app = Flask(__name__)
app.secret_key = "dev-secret-key"


@app.context_processor
def inject_current_year():
    return {"current_year": datetime.utcnow().year}


@app.context_processor
def inject_current_year():
    # make current year available to all templates as `current_year`
    return {"current_year": datetime.utcnow().year}


def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db_connection()
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            phone TEXT,
            room_id INTEGER NOT NULL,
            room_name TEXT NOT NULL,
            checkin TEXT NOT NULL,
            checkout TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
        """
    )
    conn.commit()
    conn.close()


# Sample room definitions (could come from a DB in future)
ROOMS = [
    {"id": 1, "name": "Standard Room", "price": 80, "beds": 1, "desc": "Cozy room with all essentials."},
    {"id": 2, "name": "Deluxe Room", "price": 120, "beds": 2, "desc": "More space, city view, and minibar."},
    {"id": 3, "name": "Suite", "price": 220, "beds": 3, "desc": "Spacious suite with living area."},
]


# Initialize DB at import time so it's ready before the first request
init_db()


@app.route("/")
def index():
    return render_template("index.html", rooms=ROOMS)


@app.route('/rooms')
def rooms_page():
    # show rooms on their own page
    return render_template('rooms.html', rooms=ROOMS)


@app.route("/submit", methods=["POST"])
def submit():
    # Basic server-side validation
    name = request.form.get("name", "").strip()
    email = request.form.get("email", "").strip()
    phone = request.form.get("phone", "").strip()
    room_id = request.form.get("room_id")
    checkin = request.form.get("checkin")
    checkout = request.form.get("checkout")

    if not name or not email or not room_id or not checkin or not checkout:
        flash("Please fill all required fields.")
        return redirect(url_for("index"))

    try:
        room_id = int(room_id)
    except Exception:
        flash("Invalid room selection.")
        return redirect(url_for("index"))

    room = next((r for r in ROOMS if r["id"] == room_id), None)
    if not room:
        flash("Selected room not found.")
        return redirect(url_for("index"))

    # Simple email check
    if "@" not in email:
        flash("Please provide a valid email address.")
        return redirect(url_for("index"))

    # Check date ordering
    try:
        ci = datetime.fromisoformat(checkin)
        co = datetime.fromisoformat(checkout)
        if ci >= co:
            flash("Check-out must be after check-in.")
            return redirect(url_for("index"))
    except Exception:
        # If parsing fails, still proceed but warn
        pass

    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        "INSERT INTO bookings (name, email, phone, room_id, room_name, checkin, checkout, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        (name, email, phone, room_id, room["name"], checkin, checkout, datetime.utcnow().isoformat()),
    )
    conn.commit()
    booking_id = cur.lastrowid
    conn.close()

    return redirect(url_for("success", booking_id=booking_id))


@app.route("/success")
def success():
    booking_id = request.args.get("booking_id")
    if not booking_id:
        return redirect(url_for("index"))
    conn = get_db_connection()
    booking = conn.execute("SELECT * FROM bookings WHERE id = ?", (booking_id,)).fetchone()
    conn.close()
    if not booking:
        flash("Booking not found.")
        return redirect(url_for("index"))
    return render_template("success.html", booking=booking, hide_nav=True)


@app.route("/admin")
def admin():
    conn = get_db_connection()
    bookings = conn.execute("SELECT * FROM bookings ORDER BY created_at DESC").fetchall()
    conn.close()
    return render_template("admin.html", bookings=bookings)


if __name__ == "__main__":
    app.run(debug=True)
