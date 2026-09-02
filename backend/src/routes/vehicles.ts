import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { getSupabase } from '../db/client.js';
import { authenticate, authorize, optionalAuth } from '../middleware/auth.js';
import { generateUniquePublicId, createAuditLog } from '../utils/helpers.js';

const router = Router();

const createVehicleSchema = z.object({
  registration_number: z.string().min(3),
  make: z.string().min(1),
  model: z.string().min(1),
  year: z.number().int().min(1950).max(2030),
  current_mileage: z.number().int().min(0),
});

// Get vehicle by public ID (public endpoint). Resolves both vehicle public_ids
// and qr_tag public_ids (blank pre-printed stickers).
router.get('/by-public/:publicId', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { publicId: rawPublicId } = req.params;
    const publicId = String(rawPublicId).toUpperCase();
    const supabase = getSupabase();

    const { data: vehicle, error: vehicleError } = await supabase
      .from('vehicles')
      .select('*')
      .eq('public_id', publicId)
      .single();

    if (vehicleError || !vehicle) {
      // Not a vehicle public_id -- try resolving via a qr_tag public_id (sticker id)
      const { data: tag } = await supabase
        .from('qr_tags')
        .select('*')
        .eq('public_id', publicId)
        .single();

      if (!tag) {
        res.status(404).json({ error: 'Vehicle not found' });
        return;
      }

      // Blank sticker that hasn't been activated yet
      if (!tag.vehicle_id) {
        res.json({ kind: 'UNASSIGNED', qr_tag: tag });
        return;
      }

      const { data: tagVehicle, error: tagVehicleError } = await supabase
        .from('vehicles')
        .select('*')
        .eq('id', tag.vehicle_id)
        .single();

      if (tagVehicleError || !tagVehicle) {
        res.status(404).json({ error: 'Vehicle not found' });
        return;
      }

      const payload = await buildVehiclePayload(tagVehicle.id);
      if (!payload) {
        res.status(404).json({ error: 'Vehicle not found' });
        return;
      }
      res.json({ kind: 'vehicle', ...payload });
      return;
    }

    const payload = await buildVehiclePayload(vehicle.id);
    if (!payload) {
      res.status(404).json({ error: 'Vehicle not found' });
      return;
    }
    res.json({ kind: 'vehicle', ...payload });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

async function buildVehiclePayload(vehicleId: string) {
  const supabase = getSupabase();

  const { data: vehicle } = await supabase.from('vehicles').select('*').eq('id', vehicleId).single();
  if (!vehicle) return null;

  // Get QR tag
  const { data: qrTag } = await supabase
    .from('qr_tags')
    .select('*')
    .eq('vehicle_id', vehicle.id)
    .eq('status', 'ACTIVE')
    .single();

  // Get service history
  const { data: serviceRecords } = await supabase
    .from('service_records')
    .select('*')
    .eq('vehicle_id', vehicle.id)
    .order('service_date', { ascending: false });

  // Get garage names for service records
  const garageIds = [...new Set((serviceRecords || []).map(r => r.garage_id).filter(Boolean))];
  let garageMap: Record<string, string> = {};
  if (garageIds.length > 0) {
    const { data: garages } = await supabase
      .from('garages')
      .select('id, name')
      .in('id', garageIds);
    if (garages) {
      garages.forEach(g => { garageMap[g.id] = g.name; });
    }
  }

  // Get primary owner info (for the registration display, not private data)
  const { data: ownerLink } = await supabase
    .from('vehicle_owners')
    .select('user_id')
    .eq('vehicle_id', vehicle.id)
    .eq('is_primary', true)
    .single();

  return {
    vehicle,
    qr_tag: qrTag || null,
    service_history: (serviceRecords || []).map(r => ({
      ...r,
      garage_name: r.garage_id ? garageMap[r.garage_id] || null : null,
    })),
    primary_owner_id: ownerLink?.user_id || null,
  };
}

// Create vehicle (garage only)
router.post('/', authenticate, authorize('ADMIN', 'GARAGE_OWNER', 'GARAGE_STAFF'), async (req: Request, res: Response) => {
  try {
    const body = createVehicleSchema.parse(req.body);
    const supabase = getSupabase();

    // Check if registration already exists
    const { data: existing } = await supabase
      .from('vehicles')
      .select('id')
      .ilike('registration_number', body.registration_number)
      .single();

    if (existing) {
      res.status(409).json({ error: 'This vehicle is already registered' });
      return;
    }

    const publicId = await generateUniquePublicId();

    // Create vehicle
    const { data: vehicle, error: vehicleError } = await supabase
      .from('vehicles')
      .insert({
        public_id: publicId,
        registration_number: body.registration_number.toUpperCase(),
        make: body.make,
        model: body.model,
        year: body.year,
        current_mileage: body.current_mileage,
      })
      .select()
      .single();

    if (vehicleError) {
      res.status(400).json({ error: 'Could not register vehicle. Please try again.' });
      return;
    }

    // Create QR tag (tag public_id matches the vehicle so old sticker URLs keep working)
    const { data: qrTag } = await supabase
      .from('qr_tags')
      .insert({
        vehicle_id: vehicle.id,
        public_id: publicId,
        status: 'ACTIVE',
      })
      .select()
      .single();

    // Create reminder
    await supabase.from('reminders').insert({
      vehicle_id: vehicle.id,
      garage_id: req.user!.garage_id || null,
    });

    await createAuditLog(req.user!.id, 'CREATE_VEHICLE', 'vehicle', vehicle.id, {
      registration: body.registration_number,
    });

    res.status(201).json({ vehicle, qr_tag: qrTag });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid input', details: error.errors });
      return;
    }
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Search vehicles
router.get('/search', authenticate, async (req: Request, res: Response) => {
  try {
    const { q } = req.query;
    if (!q || typeof q !== 'string') {
      res.status(400).json({ error: 'Search query required' });
      return;
    }

    const supabase = getSupabase();
    const { data: vehicles } = await supabase
      .from('vehicles')
      .select('*')
      .or(`registration_number.ilike.%${q}%,public_id.ilike.%${q}%`)
      .limit(20);

    res.json({ vehicles: vehicles || [] });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Get vehicle by ID
router.get('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const supabase = getSupabase();

    const { data: vehicle, error } = await supabase
      .from('vehicles')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !vehicle) {
      res.status(404).json({ error: 'Vehicle not found' });
      return;
    }

    // Get QR tag
    const { data: qrTag } = await supabase
      .from('qr_tags')
      .select('*')
      .eq('vehicle_id', vehicle.id)
      .eq('status', 'ACTIVE')
      .single();

    // Get latest service
    const { data: latestService } = await supabase
      .from('service_records')
      .select('next_service_mileage, next_service_date')
      .eq('vehicle_id', vehicle.id)
      .order('service_date', { ascending: false })
      .limit(1)
      .single();

    res.json({ vehicle, qr_tag: qrTag, next_service: latestService });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Update vehicle mileage
router.patch('/:id/mileage', authenticate, authorize('ADMIN', 'GARAGE_OWNER', 'GARAGE_STAFF'), async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { mileage } = z.object({ mileage: z.number().int().min(0) }).parse(req.body);
    const supabase = getSupabase();

    const { error } = await supabase
      .from('vehicles')
      .update({ current_mileage: mileage, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      res.status(400).json({ error: 'Could not update mileage' });
      return;
    }

    res.json({ message: 'Mileage updated' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid input' });
      return;
    }
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Get vehicles for a garage
router.get('/garage/:garageId', authenticate, async (req: Request, res: Response) => {
  try {
    const { garageId } = req.params;
    const supabase = getSupabase();

    // Get vehicles serviced by this garage
    const { data: serviceRecords } = await supabase
      .from('service_records')
      .select('vehicle_id')
      .eq('garage_id', garageId);

    const vehicleIds = [...new Set((serviceRecords || []).map(r => r.vehicle_id))];

    if (vehicleIds.length === 0) {
      res.json({ vehicles: [] });
      return;
    }

    const { data: vehicles } = await supabase
      .from('vehicles')
      .select('*')
      .in('id', vehicleIds)
      .order('updated_at', { ascending: false });

    res.json({ vehicles: vehicles || [] });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

export default router;
