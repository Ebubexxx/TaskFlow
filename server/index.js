import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import env from 'dotenv';
import pg from 'pg';

env.config();

const app = express();

app.use(cors());
app.use(express.json());

const saltRounds = 10;
const port = process.env.PORT || 5000;

const db = new pg.Client({
  host: process.env.PB_HOST,
  port: process.env.PB_PORT,
  database: process.env.PB_DATABASE,
  user: process.env.PB_USER,
  password: process.env.PB_PASSWORD,
})

db.connect();

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: "No token, authorization denied" });
  }

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;
    next(); 
  } catch (err) {
    res.status(403).json({ message: "Token is not valid or expired" });
  }
};

app.post('/api/login', async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body;
    const result = await db.query("SELECT * FROM users WHERE email = $1", [email]);

    if (result.rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const expiration = rememberMe ? '7d' : '10h';
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: expiration }
    )

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.post('/api/register', async (req, res) => {
  try {
    const { fName, email, password } = req.body;
    const checkUser = await db.query("SELECT * FROM users WHERE email = $1", [email]);

    if (checkUser.rows.length > 0) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, saltRounds);
    const result = await db.query(
      "INSERT INTO users (full_name, email, password) VALUES ($1, $2, $3) RETURNING *",
      [fName, email, hashedPassword]
    );

    res.status(201).json({ message: "User registered successfully", user: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error during registration" });
  }
});

app.get('/api/user/profile', authenticateToken, async (req, res) => {
  try {
    const user = await db.query(
      "SELECT full_name, email, role FROM users WHERE id = $1",
      [req.user.id]
    );

    if (user.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user.rows[0]); 
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const statsQuery = await db.query(`
      SELECT 
        (SELECT COUNT(*) FROM project_members WHERE user_id = $1) as total_projects,
        (SELECT COUNT(*) FROM tasks WHERE assigned_to = $1 AND status != 'Done') as pending_tasks,
        (SELECT COUNT(*) FROM tasks WHERE assigned_to = $1 AND due_date < CURRENT_DATE AND status != 'Done') as overdue_tasks
    `, [userId]);

    res.json(statsQuery.rows[0]);
  } catch (err) {
    console.error("Stats Fetch Error:", err);
    res.status(500).json({ message: "Error loading stats" });
  }
});

app.get('/api/projects', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(`
      SELECT p.*, pm.role AS user_role, pm.joined_at 
      FROM projects p 
      JOIN project_members pm ON p.id = pm.project_id 
      WHERE pm.user_id = $1
      ORDER BY p.created_at DESC`, 
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: "Error fetching projects" });
  }
});

app.post('/api/projects', authenticateToken, async (req, res) => {
  const { name, description } = req.body;
  try {
    await db.query('BEGIN');
    
    const projectResult = await db.query(
      "INSERT INTO projects (name, description, owner_id) VALUES ($1, $2, $3) RETURNING *",
      [name, description, req.user.id]
    );
    
    const newProjectId = projectResult.rows[0].id;

    await db.query(
      "INSERT INTO project_members (project_id, user_id, role) VALUES ($1, $2, 'admin')",
      [newProjectId, req.user.id]
    );

    await db.query('COMMIT'); 
    res.status(201).json(projectResult.rows[0]);
  } catch (err) {
    await db.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ message: "Error creating project" });
  }
});

app.listen(port, () => console.log(`Server running on port ${port}`));