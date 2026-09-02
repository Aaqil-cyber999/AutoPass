import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';
import { getSupabase } from '../db/client.js';
import { generateToken } from '../middleware/auth.js';
import { createAuditLog } from '../utils/helpers.js';

const router = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  full_name: z.string().min(1),
  phone: z.string().optional(),
  role: z.enum(['GARAGE_OWNER', 'CUSTOMER']).default('CUSTOMER'),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// Register
router.post('/register', async (req: Request, res: Response) => {
  try {
    const body = registerSchema.parse(req.body);
    const supabase = getSupabase();

    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: body.email,
      password: body.password,
      email_confirm: true,
    });

    if (authError) {
      if (authError.message.includes('already')) {
        res.status(409).json({ error: 'An account with this email already exists' });
      } else {
        res.status(400).json({ error: 'Could not create account. Please try again.' });
      }
      return;
    }

    // Create user profile
    const { error: profileError } = await supabase.from('users').insert({
      id: authData.user.id,
      email: body.email,
      full_name: body.full_name,
      phone: body.phone,
      role: body.role,
    });

    if (profileError) {
      res.status(400).json({ error: 'Could not create profile. Please try again.' });
      return;
    }

    const token = generateToken({
      id: authData.user.id,
      email: body.email,
      role: body.role,
    });

    await createAuditLog(authData.user.id, 'REGISTER', 'user', authData.user.id);

    res.status(201).json({
      token,
      user: {
        id: authData.user.id,
        email: body.email,
        full_name: body.full_name,
        role: body.role,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid input', details: error.errors });
      return;
    }
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const body = loginSchema.parse(req.body);

    // Dedicated client so the shared service-role client's auth token is never
    // overwritten by the signed-in user's JWT (which would flip it to user RLS).
    const authClient = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: authData, error: authError } = await authClient.auth.signInWithPassword({
      email: body.email,
      password: body.password,
    });

    if (authError) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    // Get user profile
    const supabase = getSupabase();
    const { data: userProfile } = await supabase
      .from('users')
      .select('*')
      .eq('id', authData.user.id)
      .single();

    if (!userProfile) {
      res.status(404).json({ error: 'User profile not found' });
      return;
    }

    // Get garage_id if garage user
    let garageId: string | undefined;
    if (userProfile.role === 'GARAGE_OWNER' || userProfile.role === 'GARAGE_STAFF') {
      const { data: garageUser } = await supabase
        .from('garage_users')
        .select('garage_id')
        .eq('user_id', authData.user.id)
        .single();
      garageId = garageUser?.garage_id;
    }

    const token = generateToken({
      id: authData.user.id,
      email: authData.user.email!,
      role: userProfile.role,
      garage_id: garageId,
    });

    res.json({
      token,
      user: {
        id: userProfile.id,
        email: userProfile.email,
        full_name: userProfile.full_name,
        role: userProfile.role,
        garage_id: garageId,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid input', details: error.errors });
      return;
    }
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Get current user
router.get('/me', async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }

  try {
    const jwt = await import('jsonwebtoken');
    const token = authHeader.split(' ')[1];
    const decoded = jwt.default.verify(token, process.env.JWT_SECRET!) as any;
    const supabase = getSupabase();

    const { data: userProfile } = await supabase
      .from('users')
      .select('*')
      .eq('id', decoded.id)
      .single();

    if (!userProfile) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    let garageId: string | undefined;
    if (userProfile.role === 'GARAGE_OWNER' || userProfile.role === 'GARAGE_STAFF') {
      const { data: garageUser } = await supabase
        .from('garage_users')
        .select('garage_id')
        .eq('user_id', userProfile.id)
        .single();
      garageId = garageUser?.garage_id;
    }

    res.json({
      user: {
        id: userProfile.id,
        email: userProfile.email,
        full_name: userProfile.full_name,
        role: userProfile.role,
        phone: userProfile.phone,
        preferred_language: userProfile.preferred_language,
        garage_id: garageId,
      },
    });
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
});

export default router;
