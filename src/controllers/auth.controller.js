import Joi from 'joi';
import User from '../models/User.js';
import { signToken, cookieOptions } from '../utils/jwt.js';

const registerSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

export async function register(req, res) {
  const { error, value } = registerSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.message });
  const existing = await User.findOne({ email: value.email });
  if (existing) return res.status(409).json({ message: 'Email already in use' });
  const user = await User.create(value);
  const token = signToken(user._id);
  res.cookie('token', token, cookieOptions());
  res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, avatarUrl: user.avatarUrl } });
}

export async function login(req, res) {
  const { error, value } = loginSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.message });
  const user = await User.findOne({ email: value.email }).select('+password');
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });
  const valid = await user.matchPassword(value.password);
  if (!valid) return res.status(401).json({ message: 'Invalid credentials' });
  const token = signToken(user._id);
  res.cookie('token', token, cookieOptions());
  res.json({ token, user: { id: user._id, name: user.name, email: user.email, avatarUrl: user.avatarUrl } });
}

export async function me(req, res) {
  const u = req.user;
  res.json({ user: { id: u._id, name: u.name, email: u.email, avatarUrl: u.avatarUrl } });
}

export async function logout(_req, res) {
  res.clearCookie('token', cookieOptions());
  res.json({ ok: true });
}
