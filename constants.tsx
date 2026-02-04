
import { User, UserRole, Bug, BugPriority, BugStatus } from './types';

export const MOCK_USERS: User[] = [
  { 
    id: 1, 
    fullName: 'admin', 
    role: UserRole.ADMIN, 
    designation: 'System Administrator',
    password: 'admin123',
    isApproved: true, 
    createdAt: new Date().toISOString() 
  },
  { 
    id: 2, 
    fullName: 'Alice Johnson', 
    role: UserRole.TESTER, 
    designation: 'QA Lead',
    password: 'password123',
    isApproved: true, 
    createdAt: new Date().toISOString() 
  },
  { 
    id: 3, 
    fullName: 'Bob Smith', 
    role: UserRole.DEVELOPER, 
    designation: 'Senior Frontend Dev',
    password: 'password123',
    isApproved: true, 
    createdAt: new Date().toISOString() 
  },
];

export const INITIAL_BUGS: Bug[] = [
  {
    id: 1,
    title: 'Database connection timeout',
    description: 'Sporadic 504 errors when querying the bugs table under load.',
    priority: BugPriority.HIGH,
    status: BugStatus.OPEN,
    createdAt: new Date().toISOString(),
    testerId: 2,
    developerId: null,
    testerName: 'Alice Johnson'
  }
];

export const BACKEND_FILES = {
  models_py: `import sqlite3
from flask_sqlalchemy import SQLAlchemy
from enum import Enum
from datetime import datetime

db = SQLAlchemy()

class UserRole(Enum):
    ADMIN = 'Admin'
    TESTER = 'Tester'
    DEVELOPER = 'Developer'

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    employee_name = db.Column(db.String(120), nullable=False)
    password_hash = db.Column(db.String(128), nullable=False) # Secure Password Storage
    role = db.Column(db.Enum(UserRole), default=UserRole.TESTER)
    designation = db.Column(db.String(100), nullable=True)
    is_approved = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Bug(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    priority = db.Column(db.String(20), default='Medium')
    status = db.Column(db.String(20), default='Open')
    tester_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    developer_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)

class Comment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    bug_id = db.Column(db.Integer, db.ForeignKey('bug.id'))
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    content = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)`,

  app_py: `from flask import Flask, request, jsonify
from models import db, User, Bug, UserRole
from werkzeug.security import generate_password_hash, check_password_hash
import os

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///tracker.db'
db.init_app(app)

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    user = User.query.filter_by(employee_name=data['fullName']).first()
    if user and check_password_hash(user.password_hash, data['password']):
        return jsonify({"status": "success", "role": user.role.value})
    return jsonify({"status": "error", "message": "Invalid credentials"}), 401

@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    new_user = User(
        employee_name=data['fullName'],
        password_hash=generate_password_hash(data['password']),
        is_approved=False
    )
    db.session.add(new_user)
    db.session.commit()
    return jsonify({"message": "Account created. Awaiting admin approval."})`,

  schema_sql: `-- Raw SQL for SQLite3 initialization
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fullName TEXT NOT NULL,
    password TEXT NOT NULL, -- New field for security
    role TEXT CHECK(role IN ('Admin', 'Tester', 'Developer')),
    designation TEXT,
    isApproved BOOLEAN DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);`
};
