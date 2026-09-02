import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { getSupabase } from '../db/client.js';
import { authenticate, authorize, optionalAuth } from '../middleware/auth.js';
import { createAuditLog } from '../utils/helpers.js';

const router = Router();

const createServiceSchema = z.object({
  mileage: z.number().int().min(0),
  service_items: z.array(z.string()).min(1),
  description: z.string().optional(),
  notes: z.string().optional(),
  next_service_mileage: z.number().int().min(0).optional(),
  next_service_date: z.string().optional(),
});

const customerServiceSchema = z.object({
  mileage: z.number().int().min(0),
  service_items: z.array(z.string()).min(1),
  description: z.string().optional(),
  notes: z.string().optional(),
  garage_name: z.string().optional(),
  service_date: z.string().optional(),
});

// Get service history for vehicle (public)
router.get('/vehicle/:vehicleId', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { vehicleId } = req.params;
    const supabase = getSupabase();

    const { data: records, error } = await supabase
      .from('service_records')
      .select('*')
      .eq('vehicle_id', vehicleId)
      .order('service_date', { ascending: false });

    if (error) {
      res.status(400).json({ error: 'Could not fetch service history' });
      return;
    }

    // Get garage names
    const garageIds = [...new Set((records || []).map(r => r.garage_id).filter(Boolean))];
    let garageMap: Record<string, { name: string; status: string }> = {};
    if (garageIds.length > 0) {
      const { data: garages } = await supabase
        .from('garages')
        .select('id, name, status')
        .in('id', garageIds);
      if (garages) {
        garages.forEach(g => { garageMap[g.id] = { name: g.name, status: g.status }; });
      }
    }

    res.json({
      records: (records || []).map(r => ({
        ...r,
        garage_name: r.garage_id ? garageMap[r.garage_id]?.name || null : null,
        garage_verified: r.garage_id ? garageMap[r.garage_id]?.status === 'VERIFIED' : false,
      })),
    });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Create verified service record (garage only)
router.post('/vehicle/:vehicleId', authenticate, authorize('ADMIN', 'GARAGE_OWNER', 'GARAGE_STAFF'), async (req: Request, res: Response) => {
  try {
    const { vehicleId } = req.params;
    const body = createServiceSchema.parse(req.body);
    const supabase = getSupabase();

    // Verify vehicle exists
    const { data: vehicle, error: vehicleError } = await supabase
      .from('vehicles')
      .select('*')
      .eq('id', vehicleId)
      .single();

    if (vehicleError || !vehicle) {
      res.status(404).json({ error: 'Vehicle not found' });
      return;
    }

    const vehicleData = vehicle as { id: string; current_mileage: number };

    // Get garage_id from user
    let garageId = req.user!.garage_id;
    if (!garageId) {
      const { data: garageUser } = await supabase
        .from('garage_users')
        .select('garage_id')
        .eq('user_id', req.user!.id)
        .single();
      garageId = garageUser?.garage_id;
    }

    if (!garageId) {
      res.status(400).json({ error: 'No garage associated with this account' });
      return;
    }

    // Verify garage is verified
    const { data: garage } = await supabase
      .from('garages')
      .select('status, name')
      .eq('id', garageId)
      .single();

    const verificationStatus = garage?.status === 'VERIFIED' ? 'VERIFIED_GARAGE' : 'PENDING';

    // Create service record
    const { data: record, error: recordError } = await supabase
      .from('service_records')
      .insert({
        vehicle_id: vehicleId,
        garage_id: garageId,
        created_by_user_id: req.user!.id,
        service_date: new Date().toISOString(),
        mileage: body.mileage,
        service_items: JSON.stringify(body.service_items),
        description: body.description,
        notes: body.notes,
        next_service_mileage: body.next_service_mileage,
        next_service_date: body.next_service_date,
        verification_status: verificationStatus,
      })
      .select()
      .single();

    if (recordError) {
      res.status(400).json({ error: 'Could not save service record' });
      return;
    }

    // Update vehicle mileage
    if (body.mileage > vehicleData.current_mileage) {
      await supabase
        .from('vehicles')
        .update({ current_mileage: body.mileage, updated_at: new Date().toISOString() })
        .eq('id', vehicleId);
    }

    // Update reminder
    if (body.next_service_mileage || body.next_service_date) {
      await supabase
        .from('reminders')
        .update({
          next_service_mileage: body.next_service_mileage || null,
          next_service_date: body.next_service_date || null,
        })
        .eq('vehicle_id', vehicleId)
        .eq('garage_id', garageId);
    }

    await createAuditLog(req.user!.id, 'CREATE_SERVICE', 'service_record', record.id, {
      vehicle_id: vehicleId,
      verification_status: verificationStatus,
    });

    res.status(201).json({
      record: {
        ...record,
        garage_name: garage?.name || null,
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

// Create customer-reported service
router.post('/vehicle/:vehicleId/customer', authenticate, async (req: Request, res: Response) => {
  try {
    const { vehicleId } = req.params;
    const body = customerServiceSchema.parse(req.body);
    const supabase = getSupabase();

    // Verify vehicle exists
    const { data: vehicle, error: vehicleError } = await supabase
      .from('vehicles')
      .select('*')
      .eq('id', vehicleId)
      .single();

    if (vehicleError || !vehicle) {
      res.status(404).json({ error: 'Vehicle not found' });
      return;
    }

    const vehicleData2 = vehicle as { current_mileage: number };

    const { data: record, error: recordError } = await supabase
      .from('service_records')
      .insert({
        vehicle_id: vehicleId,
        garage_id: null,
        created_by_user_id: req.user!.id,
        service_date: body.service_date || new Date().toISOString(),
        mileage: body.mileage,
        service_items: JSON.stringify(body.service_items),
        description: body.description,
        notes: body.notes,
        verification_status: 'CUSTOMER_REPORTED',
      })
      .select()
      .single();

    if (recordError) {
      res.status(400).json({ error: 'Could not save service record' });
      return;
    }

    // Update vehicle mileage
    if (body.mileage > vehicleData2.current_mileage) {
      await supabase
        .from('vehicles')
        .update({ current_mileage: body.mileage, updated_at: new Date().toISOString() })
        .eq('id', vehicleId);
    }

    await createAuditLog(req.user!.id, 'CREATE_CUSTOMER_SERVICE', 'service_record', record.id, {
      vehicle_id: vehicleId,
      garage_name: body.garage_name,
    });

    res.status(201).json({
      record: {
        ...record,
        garage_name: body.garage_name || null,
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

// Request correction on a service record
router.post('/:id/correction-request', authenticate, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { reason } = z.object({ reason: z.string().min(1) }).parse(req.body);
    const supabase = getSupabase();

    const { data: record } = await supabase
      .from('service_records')
      .select('id')
      .eq('id', id)
      .single();

    if (!record) {
      res.status(404).json({ error: 'Service record not found' });
      return;
    }

    const { error } = await supabase.from('service_correction_requests').insert({
      service_record_id: id,
      requested_by_user_id: req.user!.id,
      reason,
    });

    if (error) {
      res.status(400).json({ error: 'Could not submit correction request' });
      return;
    }

    res.status(201).json({ message: 'Correction request submitted' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid input' });
      return;
    }
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Get garage stats
router.get('/garage/:garageId/stats', authenticate, async (req: Request, res: Response) => {
  try {
    const { garageId } = req.params;
    const supabase = getSupabase();

    // Total vehicles serviced
    const { data: uniqueVehicles } = await supabase
      .from('service_records')
      .select('vehicle_id')
      .eq('garage_id', garageId);
    const totalVehicles = new Set((uniqueVehicles || []).map(r => r.vehicle_id)).size;

    // Services today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const { count: servicesToday } = await supabase
      .from('service_records')
      .select('*', { count: 'exact', head: true })
      .eq('garage_id', garageId)
      .gte('service_date', today.toISOString());

    // Upcoming services (vehicles with next_service_mileage or next_service_date)
    const { data: reminders } = await supabase
      .from('reminders')
      .select('*')
      .eq('garage_id', garageId)
      .or('next_service_mileage.gt.0,next_service_date.gt.now()');

    res.json({
      total_vehicles: totalVehicles,
      services_today: servicesToday || 0,
      upcoming_services: (reminders || []).length,
    });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

export default router;
