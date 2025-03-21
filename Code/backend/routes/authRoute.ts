import { Router, Request, Response, NextFunction, RequestHandler } from "express";
import { User, UserRole } from "../entities/User";
import { AppDataSource } from "../db/connection";
import * as jwt from "jsonwebtoken";
import * as bcrypt from "bcrypt";

const router = Router();
const userRepository = AppDataSource.getRepository(User);

// Register handler with the correct typing
const registerHandler: RequestHandler = async (req, res, next) => {
  try {
    const { email, firstName, lastName, password, role } = req.body;

    // Validate inputs
    if (!email || !firstName || !lastName || !password) {
      res.status(400).json({ message: "All fields are required" });
      return;
    }

    // Check if user already exists
    const existingUser = await userRepository.findOne({ where: { email } });
    if (existingUser) {
      res.status(400).json({ message: "User already exists" });
      return;
    }

    // Create new user
    const user = new User();
    user.email = email;
    user.firstName = firstName;
    user.lastName = lastName;
    user.role = role || UserRole.EMPLOYEE; // Default role
    await user.setPassword(password);

    await userRepository.save(user);

    res.status(201).json({
      message: "User registered successfully",
      userId: user.id
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Login handler with the correct typing
const loginHandler: RequestHandler = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate inputs
    if (!email || !password) {
      res.status(400).json({ message: "Email and password are required" });
      return;
    }

    const user = await userRepository.findOne({ where: { email } });

    // Check if user exists
    if (!user) {
      res.status(401).json({ message: "Invalid credentials" });
      return;
    }

    // Validate password
    const validPassword = await user.validatePassword(password);
    if (!validPassword) {
      res.status(401).json({ message: "Invalid credentials" });
      return;
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "default_secret",
      { expiresIn: "1h" }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Register the routes with the handlers
router.post("/register", registerHandler);
router.post("/login", loginHandler);

export default router;