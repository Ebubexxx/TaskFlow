import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const app = express();

app.use(cors());
app.use(express.json());

const saltRounds = 10;

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body; 
    console.log(`Login attempt for: ${email}`);

    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    const isMatch = await bcrypt.compare(password, hashedPassword);

    const token = jwt.sign(
        { email: email}, process.env.JWT_SECRET, { expiresIn: '1h' })

    if (email === "admin@test.com" && isMatch) {
      res.status(200).json({ message: "Welcome back!", token: token });
    } else {
      res.status(401).json({ message: "Invalid credentials" });
    }
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});



app.listen(5000, () => console.log('Server running on port 5000'));