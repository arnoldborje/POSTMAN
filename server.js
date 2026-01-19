const express = require("express");
const bcrypt = require("bcryptjs");

const app = express();
app.use(express.json());

// In-memory database (for testing only)
const users = [];

/**
 * Health check route
 * Lets you know the server is running
 */
app.get("/", (req, res) => {
  res.status(200).send("API is running");
});

/**
 * Register user
 * - Accepts username, email, password
 * - Hashes password
 * - Does NOT log or return password
 */
app.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validate input
    if (!username || !email || !password) {
      return res.status(400).json({
        message: "Username, email, and password are required",
      });
    }

    // Check if email already exists
    const existingUser = users.find((u) => u.email === email);
    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    // Hash password (secure)
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      id: users.length + 1,
      username,
      email,
      password: hashedPassword, // stored but never exposed
    };

    users.push(newUser);

    // SAFE log (no password)
    console.log("New user registered:", {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
    });

    // Send safe response
    return res.status(201).json({
      message: "User registered successfully",
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
      },
    });
  } catch (error) {
    console.error("Register error:", error.message);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
