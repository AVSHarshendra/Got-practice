# Avu Hotel - Simple Booking Demo

A minimal Flask app demonstrating a hotel room booking flow. Includes a Bootstrap frontend, jQuery form validation, and an SQLite backend.

Quick start (Windows PowerShell):

```powershell
python -m venv .venv; .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

Open http://127.0.0.1:5000 in your browser.

Files:
- `app.py` - Flask application
- `templates/` - HTML templates
- `static/` - CSS, JS, images
- `bookings.db` will be created on first run

Optional improvements:
- Add user accounts and authentication for admin
- Make rooms persistent in DB
- Add availability checks and payment integration
