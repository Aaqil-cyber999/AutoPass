import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { getSupabase } from '../db/client.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

// Register a new garage
router.post('/register', authenticate, async (req: Request, res: Response) => {
  try {
    const body = z.object({
      name: z.string().min(2),
      owner_name: z.string().min(1),
      phone: z.string().min(10),
      email: z.string().email().optional(),
      address: z.string().optional(),
      district: z.string().optional(),
      preferred_language: z.enum(['en', 'si', 'ta']).default('en'),
    }).parse(req.body);

    const supabase = getSupabase();

    // Create garage
    const { data: garage, error: garageError } = await supabase
      .from('garages')
      .insert({
        name: body.name,
        owner_name: body.owner_name,
        phone: body.phone,
        email: body.email,
        address: body.address,
        district: body.district,
        preferred_language: body.preferred_language,
        status: 'PENDING',
      })
      .select()
      .single();

    if (garageError) {
      res.status(400).json({ error: 'Could not register garage. Please try again.' });
      return;
    }

    // Link user as garage owner
    const { error: linkError } = await supabase
      .from('garage_users')
      .insert({
        garage_id: garage.id,
        user_id: req.user!.id,
        role: 'GARAGE_OWNER',
      });

    if (linkError) {
      console.error('Link error:', linkError);
    }

    // Update user role
    await supabase
      .from('users')
      .update({ role: 'GARAGE_OWNER' })
      .eq('id', req.user!.id);

    res.status(201).json({ garage });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid input', details: error.errors });
      return;
    }
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Get garage details
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const supabase = getSupabase();

    const { data: garage, error } = await supabase
      .from('garages')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !garage) {
      res.status(404).json({ error: 'Garage not found' });
      return;
    }

    res.json({ garage });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Get current user's garage
router.get('/my/garage', authenticate, async (req: Request, res: Response) => {
  try {
    const supabase = getSupabase();

    const { data: garageUser } = await supabase
      .from('garage_users')
      .select('garage_id, role')
      .eq('user_id', req.user!.id)
      .single();

    if (!garageUser) {
      res.status(404).json({ error: 'No garage found for this user' });
      return;
    }

    const { data: garage } = await supabase
      .from('garages')
      .select('*')
      .eq('id', garageUser.garage_id)
      .single();

    res.json({ garage, role: garageUser.role });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Update garage info
router.patch('/:id', authenticate, authorize('ADMIN', 'GARAGE_OWNER'), async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const body = z.object({
      name: z.string().min(2).optional(),
      phone: z.string().min(10).optional(),
      email: z.string().email().optional(),
      address: z.string().optional(),
      district: z.string().optional(),
      preferred_language: z.enum(['en', 'si', 'ta']).optional(),
    }).parse(req.body);

    const supabase = getSupabase();
    const { error } = await supabase
      .from('garages')
      .update({ ...body, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      res.status(400).json({ error: 'Could not update garage' });
      return;
    }

    res.json({ message: 'Garage updated' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid input', details: error.errors });
      return;
    }
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Get garage dashboard stats
router.get('/:id/stats', authenticate, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const supabase = getSupabase();

    // Total unique vehicles serviced
    const { data: serviceRecords } = await supabase
      .from('service_records')
      .select('vehicle_id')
      .eq('garage_id', id);
    const totalVehicles = new Set((serviceRecords || []).map(r => r.vehicle_id)).size;

    // Services today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const { count: servicesToday } = await supabase
      .from('service_records')
      .select('*', { count: 'exact', head: true })
      .eq('garage_id', id)
      .gte('service_date', today.toISOString());

    // Upcoming services
    const { count: upcomingServices } = await supabase
      .from('reminders')
      .select('*', { count: 'exact', head: true })
      .eq('garage_id', id)
      .or('next_service_mileage.gt.0,next_service_date.gt.now()');

    // Recent vehicles (latest 5)
    const vehicleIds = [...new Set((serviceRecords || []).map(r => r.vehicle_id))];
    let recentVehicles: any[] = [];
    if (vehicleIds.length > 0) {
      const { data: vehicles } = await supabase
        .from('vehicles')
        .select('id, public_id, registration_number, make, model')
        .in('id', vehicleIds.slice(0, 20))
        .order('updated_at', { ascending: false })
        .limit(5);
      recentVehicles = vehicles || [];
    }

    res.json({
      total_vehicles: totalVehicles,
      services_today: servicesToday || 0,
      upcoming_services: upcomingServices || 0,
      recent_vehicles: recentVehicles,
    });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

export default router;
