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

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await db.query("SELECT * FROM users WHERE email = $1", [email]);

    if (result.rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const user = result.rows[0];

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    )

    res.json(
      {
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
  const { fName, email, password } = req.body;

  const hashedPassword = await bcrypt.hash(password, saltRounds);

  const result = await db.query(
    "INSERT INTO users (full_name, email, password) VALUES ($1, $2, $3) RETURNING *",
    [fName, email, hashedPassword]
  );

  res.status(201).json({ message: "User registered successfully", user: result.rows[0] });
});



app.listen(port, () => console.log(`Server running on port ${port}`));