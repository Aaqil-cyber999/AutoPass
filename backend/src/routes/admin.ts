import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { getSupabase } from '../db/client.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

// All admin routes require ADMIN role
router.use(authenticate, authorize('ADMIN'));

// Admin stats
router.get('/stats', async (_req: Request, res: Response) => {
  try {
    const supabase = getSupabase();

    const [vehicles, garages, services, qrTags] = await Promise.all([
      supabase.from('vehicles').select('*', { count: 'exact', head: true }),
      supabase.from('garages').select('status'),
      supabase.from('service_records').select('verification_status'),
      supabase.from('qr_tags').select('status'),
    ]);

    const totalVehicles = vehicles.count || 0;
    const garagesList = garages.data || [];
    const verifiedGarages = garagesList.filter(g => g.status === 'VERIFIED').length;
    const servicesList = services.data || [];
    const customerReported = servicesList.filter(s => s.verification_status === 'CUSTOMER_REPORTED').length;
    const qrList = qrTags.data || [];
    const activeQr = qrList.filter(q => q.status === 'ACTIVE').length;

    res.json({
      total_vehicles: totalVehicles,
      total_garages: garagesList.length,
      total_services: servicesList.length,
      active_qr_codes: activeQr,
      verified_garages: verifiedGarages,
      customer_reported_records: customerReported,
    });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// List garages
router.get('/garages', async (req: Request, res: Response) => {
  try {
    const supabase = getSupabase();
    const { page = 1, limit = 20, status, search } = req.query;

    let query = supabase
      .from('garages')
      .select('*')
      .order('created_at', { ascending: false });

    if (status && typeof status === 'string') {
      query = query.eq('status', status);
    }

    if (search && typeof search === 'string') {
      query = query.or(`name.ilike.%${search}%,district.ilike.%${search}%`);
    }

    const offset = (Number(page) - 1) * Number(limit);
    query = query.range(offset, offset + Number(limit) - 1);

    const { data: garages, count } = await query;

    // Get vehicle and service counts per garage
    const garageIds = (garages || []).map(g => g.id);
    const [vehicleCounts, serviceCounts] = await Promise.all([
      supabase.from('service_records').select('garage_id, vehicle_id').in('garage_id', garageIds),
      supabase.from('service_records').select('garage_id').in('garage_id', garageIds),
    ]);

    const vehicleCountMap: Record<string, Set<string>> = {};
    const serviceCountMap: Record<string, number> = {};
    (vehicleCounts.data || []).forEach(r => {
      if (!vehicleCountMap[r.garage_id]) vehicleCountMap[r.garage_id] = new Set();
      vehicleCountMap[r.garage_id].add(r.vehicle_id);
    });
    (serviceCounts.data || []).forEach(r => {
      serviceCountMap[r.garage_id] = (serviceCountMap[r.garage_id] || 0) + 1;
    });

    res.json({
      garages: (garages || []).map(g => ({
        ...g,
        vehicle_count: vehicleCountMap[g.id]?.size || 0,
        service_count: serviceCountMap[g.id] || 0,
      })),
      total: count,
    });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Update garage status
router.patch('/garages/:id/status', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = z.object({ status: z.enum(['VERIFIED', 'SUSPENDED', 'PENDING']) }).parse(req.body);
    const supabase = getSupabase();

    const { error } = await supabase
      .from('garages')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      res.status(400).json({ error: 'Could not update garage status' });
      return;
    }

    res.json({ message: `Garage status updated to ${status}` });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid input' });
      return;
    }
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// List vehicles
router.get('/vehicles', async (req: Request, res: Response) => {
  try {
    const supabase = getSupabase();
    const { page = 1, limit = 20, search } = req.query;

    let query = supabase
      .from('vehicles')
      .select('*')
      .order('created_at', { ascending: false });

    if (search && typeof search === 'string') {
      query = query.or(`registration_number.ilike.%${search}%,make.ilike.%${search}%,model.ilike.%${search}%`);
    }

    const offset = (Number(page) - 1) * Number(limit);
    query = query.range(offset, offset + Number(limit) - 1);

    const { data: vehicles, count } = await query;

    // Get QR status for each vehicle
    const vehicleIds = (vehicles || []).map(v => v.id);
    const { data: qrTags } = await supabase
      .from('qr_tags')
      .select('vehicle_id, status')
      .in('vehicle_id', vehicleIds);

    const qrMap: Record<string, string> = {};
    (qrTags || []).forEach(q => {
      if (q.status === 'ACTIVE') qrMap[q.vehicle_id] = q.status;
      if (!qrMap[q.vehicle_id]) qrMap[q.vehicle_id] = q.status;
    });

    res.json({
      vehicles: (vehicles || []).map(v => ({
        ...v,
        qr_status: qrMap[v.id] || 'NONE',
      })),
      total: count,
    });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// List service records
router.get('/services', async (req: Request, res: Response) => {
  try {
    const supabase = getSupabase();
    const { page = 1, limit = 20, vehicle_id, garage_id, verification_status } = req.query;

    let query = supabase
      .from('service_records')
      .select('*')
      .order('created_at', { ascending: false });

    if (vehicle_id && typeof vehicle_id === 'string') {
      query = query.eq('vehicle_id', vehicle_id);
    }
    if (garage_id && typeof garage_id === 'string') {
      query = query.eq('garage_id', garage_id);
    }
    if (verification_status && typeof verification_status === 'string') {
      query = query.eq('verification_status', verification_status);
    }

    const offset = (Number(page) - 1) * Number(limit);
    query = query.range(offset, offset + Number(limit) - 1);

    const { data: records, count } = await query;

    // Get vehicle and garage info
    const vehicleIds = [...new Set((records || []).map(r => r.vehicle_id))];
    const garageIds = [...new Set((records || []).map(r => r.garage_id).filter(Boolean))];

    const [vehicles, garages] = await Promise.all([
      supabase.from('vehicles').select('id, registration_number, make, model').in('id', vehicleIds),
      supabase.from('garages').select('id, name').in('id', garageIds as string[]),
    ]);

    const vehicleMap: Record<string, any> = {};
    const garageMap: Record<string, string> = {};
    (vehicles.data || []).forEach(v => { vehicleMap[v.id] = v; });
    (garages.data || []).forEach(g => { garageMap[g.id] = g.name; });

    res.json({
      records: (records || []).map(r => ({
        ...r,
        vehicle: vehicleMap[r.vehicle_id] || null,
        garage_name: r.garage_id ? garageMap[r.garage_id] || null : null,
      })),
      total: count,
    });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Get correction requests
router.get('/corrections', async (req: Request, res: Response) => {
  try {
    const supabase = getSupabase();
    const { status = 'PENDING' } = req.query;

    const { data: requests } = await supabase
      .from('service_correction_requests')
      .select('*')
      .eq('status', status)
      .order('created_at', { ascending: false });

    res.json({ requests: requests || [] });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Resolve correction request
router.patch('/corrections/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = z.object({ status: z.enum(['APPROVED', 'REJECTED']) }).parse(req.body);
    const supabase = getSupabase();

    const { error } = await supabase
      .from('service_correction_requests')
      .update({
        status,
        resolved_by: req.user!.id,
        resolved_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (error) {
      res.status(400).json({ error: 'Could not update correction request' });
      return;
    }

    res.json({ message: `Correction request ${status.toLowerCase()}` });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid input' });
      return;
    }
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

export default router;
