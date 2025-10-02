import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { validateUserRegistration, validateUserLogin } from "../middleware/validationMiddleware.js";
import { auditLog } from "../middleware/auditMiddleware.js";

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });
};

export const registerUser = [
  validateUserRegistration,
  async (req, res) => {
    const { username, email, password } = req.body;

    try {
      const userExists = await User.findOne({ 
        $or: [{ email }, { username }] 
      });

      if (userExists) {
        return res.status(400).json({ 
          message: "User with this email or username already exists" 
        });
      }

      const user = await User.create({ username, email, password });

      if (user) {
        const token = generateToken(user._id);

        res.cookie("token", token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict",
          maxAge: 3600000,
        });

        res.status(201).json({ 
          id: user.id, 
          username: user.username, 
          email: user.email,
          role: user.role 
        });
      } else {
        res.status(400).json({ message: "Invalid user data" });
      }
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
];

export const loginUser = [
  validateUserLogin,
  async (req, res) => {
    const { email, password } = req.body;

    try {
      const user = await User.findOne({ email });

      if (user && (await user.matchPassword(password))) {
        if (!user.isActive) {
          return res.status(401).json({ message: "Account is deactivated" });
        }

        // Update last login
        user.lastLogin = new Date();
        await user.save();

        const token = generateToken(user._id);

        res.cookie("token", token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict",
          maxAge: 3600000,
        });

        res.json({ 
          id: user.id, 
          username: user.username, 
          email: user.email,
          role: user.role 
        });
      } else {
        res.status(401).json({ message: "Invalid email or password" });
      }
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
];

export const logoutUser = (req, res) => {
  res.cookie("token", "", { httpOnly: true, expires: new Date(0) });
  res.status(200).json({ message: "Logged out successfully" });
};

export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: "User not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
