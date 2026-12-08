import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function createToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role
  };
}

export async function register(request, response, next) {
  try {
    const { name, email, password, phone } = request.body;
    if (!name || !email || !password || !phone) {
      return response.status(400).json({
        success: false,
        message: 'Name, email, password and phone are required.'
      });
    }
    if (password.length < 6) {
      return response.status(400).json({
        success: false,
        message: 'Password must contain at least 6 characters.'
      });
    }

    const existingUser = await User.findOne({ email: email?.toLowerCase().trim() });

    if (existingUser) {
      return response.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: passwordHash,
      phone,
      role: 'patient'
    });

    const token = createToken(user);
    response.status(201).json({
      success: true,
      message: 'Registration successful.',
      token,
      user: publicUser(user)
    });
  } catch (error) {
    next(error);
  }
}

export async function login(request, response, next) {
  try {
    const { email, password } = request.body;
    if (!email || !password) {
      return response.status(400).json({
        success: false,
        message: 'Email and password are required.'
      });
    }

    const user = await User.findOne({ email: email?.toLowerCase().trim() }).select('+password');

    if (!user) {
      return response.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      return response.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = createToken(user);
    response.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: publicUser(user)
    });
  } catch (error) {
    next(error);
  }
}
