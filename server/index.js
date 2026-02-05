import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';

const app = express();

app.use(cors());
app.use(express.json());

saltRounds = 10;

app.post('/api/login', (req, res) => {
  const { email, password } = req.body; 

  console.log(`Login attempt for: ${email}`);

  const hashedPassword = bcrypt.hashSync(password, saltRounds);
  const isMatch = bcrypt.compareSync(password, hashedPassword);

  // Basic logic example
  if (email === "admin@test.com" && password === "1234") {
    res.status(200).json({ message: "Welcome back!", token: "abc-123" });
  } else {
    res.status(401).json({ message: "Invalid credentials" });
  }
});

app.listen(5000, () => console.log('Server running on port 5000'));