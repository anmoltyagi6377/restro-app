from flask import Flask, render_template, request, redirect, url_for, session, jsonify
import json, os
from datetime import datetime
from authlib.integrations.flask_client import OAuth
from werkzeug.utils import secure_filename


def allowed_file(filename):
    allowed_extensions = {'png', 'jpg', 'jpeg', 'gif'}
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in allowed_extensions


app = Flask(__name__)
app.secret_key = "your_secret_key_here"

# File upload configuration
UPLOAD_FOLDER = os.path.join('static', 'images', 'avatars')
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# Create upload folder if it doesn't exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

def load_users():
    try:
        with open("users.json", "r") as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return {}

def save_users(users):
    with open("users.json", "w") as f:
        json.dump(users, f, indent=4)

# Profile route

oauth = OAuth(app)

google = oauth.register(
    name='google',
    client_id='YOUR_GOOGLE_CLIENT_ID',
    client_secret='YOUR_GOOGLE_CLIENT_SECRET',
    access_token_url='https://oauth2.googleapis.com/token',
    authorize_url='https://accounts.google.com/o/oauth2/auth',
    api_base_url='https://www.googleapis.com/oauth2/v1/',
    client_kwargs={'scope': 'openid email profile'}
)


@app.route("/")
def index():
    return render_template("index.html", 
                         username=session.get("username"),
                         email=session.get("email"))

@app.route("/orders")
def orders():
    if "username" not in session:
        return redirect(url_for("login"))
    # Here you would normally fetch orders from a database
    # For now, we'll return an empty list
    orders = []
    return render_template("orders.html", orders=orders)

@app.route("/login", methods=["GET", "POST"])
def login():
    message = ""
    if request.method == "POST":
        identifier = request.form.get("identifier")
        password = request.form.get("password")
        users = load_users()

        for email, data in users.items():
            if identifier == email or identifier == data.get("username"):
                if password == data.get("password"):
                    session["username"] = data.get("username")
                    session["email"] = email
                    return redirect(url_for("index"))
                else:
                    message = "❌ Incorrect password."
                    break
        else:
            message = "❌ User not found."

    return render_template("login.html", message=message)

@app.route("/signup", methods=["POST"])
def signup():
    message = ""
    username = request.form.get("username")
    email = request.form.get("email")
    password = request.form.get("password")
    confirm = request.form.get("confirm")

    users = load_users()

    if email in users or any(u["username"] == username for u in users.values()):
        message = "❌ User already exists."
    elif password != confirm:
        message = "❌ Passwords do not match."
    else:
        users[email] = {"username": username, "password": password}
        save_users(users)
        session["username"] = username
        return redirect(url_for("index"))

    return render_template("login.html", message=message)

@app.route("/order")
def order():
    if "username" not in session:
        return redirect(url_for("login"))
    return f"<h2>Order placed by {session['username']}</h2>"

@app.route("/forgot", methods=["GET", "POST"])
def forgot():
    message = ""
    if request.method == "POST":
        email = request.form.get("email")
        users = load_users()
        if email in users:
            message = "✅ Password reset link sent to your email (demo only)."
        else:
            message = "❌ Email not found."

    return render_template("forgot.html", message=message)


@app.route("/google_login")
def google_login():
    redirect_uri = url_for("google_callback", _external=True)
    return google.authorize_redirect(redirect_uri)

@app.route("/google_callback")
def google_callback():
    token = google.authorize_access_token()
    resp = google.get("userinfo")
    user_info = resp.json()
    email = user_info["email"]
    username = user_info.get("name", email.split("@")[0])

    users = load_users()
    if email not in users:
        # Auto-signup if user doesn't exist
        users[email] = {"username": username, "password": None}
        save_users(users)

    session["username"] = users[email]["username"]
    return redirect(url_for("index"))

@app.route("/profile", methods=["GET", "POST"])
def profile():
    if "username" not in session:
        return redirect(url_for("login"))
    
    users = load_users()
    user_email = None
    for email, data in users.items():
        if data.get("username") == session["username"]:
            user_email = email
            break
    
    if not user_email:
        return redirect(url_for("login"))
    
    user_data = users[user_email]
    
    if request.method == "POST":
        if 'avatar' in request.files:
            file = request.files['avatar']
            if file and allowed_file(file.filename):
                filename = secure_filename(f"{session['username']}_{datetime.now().strftime('%Y%m%d%H%M%S')}.{file.filename.rsplit('.', 1)[1].lower()}")
                file.save(os.path.join(app.config['UPLOAD_FOLDER'], filename))
                user_data['avatar'] = filename
                save_users(users)
                return jsonify({"success": True, "avatar_url": url_for('static', filename=f'images/avatars/{filename}')})
        
        return jsonify({"success": False, "message": "Invalid file"})
    
    return render_template("profile.html",
                        username=session["username"],
                        email=user_email,
                        phone=user_data.get("phone", ""),
                        user_avatar=user_data.get("avatar"))

@app.route("/logout")
def logout():
    session.pop("username", None)
    session.pop("email", None)
    return redirect(url_for("index"))
    user_email = None
    for email, data in users.items():
        if data.get("username") == session["username"]:
            user_email = email
            break
    
    if user_email:
        user_data = users[user_email]
        return render_template("profile.html",
                            username=session["username"],
                            email=user_email,
                            phone=user_data.get("phone", ""))
    return redirect(url_for("login"))

@app.route("/update_profile", methods=["POST"])
def update_profile():
    if "username" not in session:
        return jsonify({"success": False, "message": "Please login first"})
    
    users = load_users()
    old_username = session["username"]
    user_email = None
    
    # Find the user's email from their username
    for email, data in users.items():
        if data.get("username") == old_username:
            user_email = email
            break
    
    if not user_email:
        return jsonify({"success": False, "message": "User not found"})
    
    # Update user data
    new_username = request.form.get("username")
    phone = request.form.get("phone")
    
    users[user_email]["username"] = new_username
    users[user_email]["phone"] = phone
    
    save_users(users)
    session["username"] = new_username
    
    return jsonify({"success": True, "message": "Profile updated successfully"})

if __name__ == "__main__":
    app.run(debug=True)