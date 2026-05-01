import os
from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_cors import CORS
import jwt
import datetime
from functools import wraps
from dotenv import load_dotenv # NEW: Imports dotenv

# NEW: Load variables from .env file (This runs locally, Railway ignores it)
load_dotenv()

app = Flask(__name__)
CORS(app)

# NEW: Production Database Logic
# Railway provides a Postgres database URL, but SQLAlchemy requires a specific prefix format.
db_url = os.environ.get('DATABASE_URL', 'sqlite:///database.db')
if db_url.startswith("postgres://"):
    db_url = db_url.replace("postgres://", "postgresql://", 1)

app.config['SQLALCHEMY_DATABASE_URI'] = db_url
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# NEW: Secure Secret Key Logic
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'fallback_secret_if_env_fails')

db = SQLAlchemy(app)
bcrypt = Bcrypt(app)

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(60), nullable=False)
    role = db.Column(db.String(20), nullable=False, default='member')

class Project(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    created_by = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)

class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    status = db.Column(db.String(20), default='todo')
    project_id = db.Column(db.Integer, db.ForeignKey('project.id'), nullable=False)
    assigned_to = db.Column(db.String(255), nullable=True) 
    submission_notes = db.Column(db.Text, nullable=True)
    priority = db.Column(db.String(20), default='Medium Priority')

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'message': 'Token is missing'}), 401
        try:
            token = token.split(" ")[1]
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=["HS256"])
            current_user = User.query.filter_by(id=data['user_id']).first()
        except:
            return jsonify({'message': 'Token is invalid'}), 401
        return f(current_user, *args, **kwargs)
    return decorated

@app.route('/signup', methods=['POST'])
def signup():
    data = request.get_json()
    hashed_password = bcrypt.generate_password_hash(data['password']).decode('utf-8')
    new_user = User(
        name=data['name'], 
        email=data['email'], 
        password=hashed_password, 
        role='member'
    )
    db.session.add(new_user)
    db.session.commit()
    return jsonify({'message': 'User created successfully'}), 201

@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    user = User.query.filter_by(email=data['email']).first()
    if user and bcrypt.check_password_hash(user.password, data['password']):
        token = jwt.encode({'user_id': user.id, 'exp': datetime.datetime.now(datetime.UTC) + datetime.timedelta(hours=24)}, app.config['SECRET_KEY'], algorithm="HS256")
        return jsonify({'token': token, 'role': user.role, 'name': user.name})
    return jsonify({'message': 'Invalid credentials'}), 401

@app.route('/profile', methods=['GET', 'PUT'])
@token_required
def profile(current_user):
    if request.method == 'GET':
        return jsonify({'name': current_user.name, 'email': current_user.email, 'role': current_user.role})
    if request.method == 'PUT':
        data = request.get_json()
        if 'name' in data: current_user.name = data['name']
        if 'email' in data and data['email'] != current_user.email:
            if User.query.filter_by(email=data['email']).first():
                return jsonify({'message': 'Email already in use'}), 400
            current_user.email = data['email']
        if 'password' in data and data['password']:
            current_user.password = bcrypt.generate_password_hash(data['password']).decode('utf-8')
        db.session.commit()
        return jsonify({'message': 'Profile updated'})

@app.route('/users', methods=['GET'])
@token_required
def get_users(current_user):
    members = User.query.filter_by(role='member').all()
    return jsonify([{'id': u.id, 'name': u.name} for u in members])

@app.route('/projects', methods=['GET', 'POST'])
@token_required
def handle_projects(current_user):
    if request.method == 'GET':
        projects = Project.query.all()
        return jsonify([{'id': p.id, 'name': p.name} for p in projects])
    if request.method == 'POST':
        if current_user.role != 'admin': return jsonify({'message': 'Admin access required'}), 403
        data = request.get_json()
        new_project = Project(name=data['name'], created_by=current_user.id)
        db.session.add(new_project)
        db.session.commit()
        return jsonify({'message': 'Project created'}), 201

@app.route('/projects/<int:project_id>/tasks', methods=['GET', 'POST'])
@token_required
def handle_tasks(current_user, project_id):
    if request.method == 'GET':
        all_tasks = Task.query.filter_by(project_id=project_id).all()
        result = []
        for t in all_tasks:
            assigned_ids_list = []
            names = []
            if t.assigned_to:
                id_strings = t.assigned_to.split(',')
                for uid_str in id_strings:
                    if uid_str:
                        assigned_ids_list.append(int(uid_str))
                        u = User.query.get(int(uid_str))
                        if u: names.append(u.name)
            
            if current_user.role == 'member':
                if current_user.id not in assigned_ids_list:
                    continue

            result.append({
                'id': t.id, 
                'title': t.title, 
                'status': t.status, 
                'priority': t.priority, 
                'assigned_names': names, 
                'assigned_ids': assigned_ids_list, 
                'submission_notes': t.submission_notes
            })
        return jsonify(result)
    
    if request.method == 'POST':
        if current_user.role != 'admin': return jsonify({'message': 'Admin access required'}), 403
        data = request.get_json()
        assigned_ids = data.get('assigned_ids') or [] 
        
        new_task = Task(
            title=data['title'], 
            project_id=project_id, 
            assigned_to=",".join(map(str, assigned_ids)),
            priority=data.get('priority', 'Medium Priority')
        )
        db.session.add(new_task)
        db.session.commit()
        return jsonify({'message': 'Task created'}), 201

@app.route('/tasks/<int:task_id>/assignees', methods=['PUT'])
@token_required
def update_task_assignees(current_user, task_id):
    if current_user.role != 'admin': return jsonify({'message': 'Admin access required'}), 403
    task = Task.query.get_or_404(task_id)
    data = request.get_json()
    assigned_ids = data.get('assigned_ids') or []
    task.assigned_to = ",".join(map(str, assigned_ids))
    db.session.commit()
    return jsonify({'message': 'Assignees updated'})

@app.route('/tasks/<int:task_id>', methods=['PUT'])
@token_required
def update_task(current_user, task_id):
    task = Task.query.get_or_404(task_id)
    data = request.get_json()
    if 'status' in data: task.status = data['status']
    if 'submission_notes' in data: task.submission_notes = data['submission_notes']
    if 'priority' in data: task.priority = data['priority']
    db.session.commit()
    return jsonify({'message': 'Task updated'})

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        if not User.query.filter_by(email='admin@teamflow.com').first():
            hashed_pw = bcrypt.generate_password_hash('admin123').decode('utf-8')
            master_admin = User(name='Lead Instructor', email='admin@teamflow.com', password=hashed_pw, role='admin')
            db.session.add(master_admin)
            db.session.commit()
    
    # NEW: Dynamic port allocation required for Railway
    port = int(os.environ.get("PORT", 5000))
    app.run(host='0.0.0.0', port=port, debug=False)