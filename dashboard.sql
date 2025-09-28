CREATE DATABASE student_tasks_db;

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE tasks (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'done')),
    created_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO users (name, email, password) VALUES 
('Juan Pérez', 'juan@example.com', 'password123'),
('María García', 'maria@example.com', 'password123');

INSERT INTO tasks (user_id, title, description, status) VALUES 
(1, 'Estudiar Node.js', 'Completar el laboratorio de desarrollo web', 'pending'),
(1, 'Preparar presentación', 'Preparar slides para la exposición', 'in_progress'),
(2, 'Investigar PostgreSQL', 'Leer documentación oficial', 'done');