import { Router, Request, Response } from 'express';
import { z } from 'zod';
import QRCode from 'qrcode';
import { getSupabase } from '../db/client.js';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  createAuditLog,
  generateUniquePublicId,
  generateUniqueQrTagPublicId,
} from '../utils/helpers.js';

const router = Router();

async function qrDataUrlFor(publicId: string): Promise<string> {
  const baseUrl = process.env.BASE_URL || 'http://localhost:5173';
  const qrUrl = `${baseUrl}/vehicle/${publicId}`;
  return QRCode.toDataURL(qrUrl, {
    width: 400,
    margin: 2,
    color: {
      dark: '#1a1a1a',
      light: '#ffffff',
    },
  });
}

// Generate QR for a tag by its own public_id (blank pre-printed sticker)
router.get('/tag/:publicId/qr', async (req: Request, res: Response) => {
  try {
    const publicId = String(req.params.publicId).toUpperCase();
    const supabase = getSupabase();

    const { data: tag } = await supabase
      .from('qr_tags')
      .select('id')
      .eq('public_id', publicId)
      .single();

    if (!tag) {
      res.status(404).json({ error: 'Sticker not found' });
      return;
    }

    const qrDataUrl = await qrDataUrlFor(publicId);
    res.json({ qr_url: qrDataUrl, public_id: publicId });
  } catch (error) {
    res.status(500).json({ error: 'Could not generate QR code' });
  }
});

// Generate a batch of blank (UNASSIGNED) stickers with unique QR ids -- the
// "pre-printed SIM" stock that shops activate later by scanning.
router.post(
  '/batch',
  authenticate,
  authorize('ADMIN', 'GARAGE_OWNER', 'GARAGE_STAFF'),
  async (req: Request, res: Response) => {
    try {
      const { count } = z.object({ count: z.number().int().min(1).max(200) }).parse(req.body);
      const supabase = getSupabase();

      const ids: string[] = [];
      for (let i = 0; i < count; i++) {
        ids.push(await generateUniqueQrTagPublicId());
      }

      const { data: tags, error } = await supabase
        .from('qr_tags')
        .insert(ids.map((public_id) => ({ public_id, status: 'UNASSIGNED' })))
        .select();

      if (error) {
        res.status(400).json({ error: 'Could not generate stickers' });
        return;
      }

      const stickers = await Promise.all(
        (tags || []).map(async (tag) => ({
          ...tag,
          qr_url: await qrDataUrlFor(tag.public_id),
        }))
      );

      await createAuditLog(req.user!.id, 'GENERATE_QR_BATCH', 'qr_tag', tags?.[0]?.id || req.user!.id, {
        count,
      });

      res.status(201).json({ stickers });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: 'Invalid input' });
        return;
      }
      res.status(500).json({ error: 'Something went wrong. Please try again.' });
    }
  }
);

// Activate a blank sticker: bind it to a vehicle (creating one from reg number + model + odometer)
router.post(
  '/activate/:publicId',
  authenticate,
  authorize('ADMIN', 'GARAGE_OWNER', 'GARAGE_STAFF'),
  async (req: Request, res: Response) => {
    const activateSchema = z.object({
      registration_number: z.string().min(2).max(20),
      model: z.string().min(1),
      make: z.string().min(1).optional(),
      year: z.number().int().min(1950).max(2030).optional(),
      current_mileage: z.number().int().min(0).default(0),
    });

    try {
      const publicId = String(req.params.publicId).toUpperCase();
      const body = activateSchema.parse(req.body);
      const supabase = getSupabase();

      const { data: tag } = await supabase
        .from('qr_tags')
        .select('*')
        .eq('public_id', publicId)
        .single();

      if (!tag) {
        res.status(404).json({ error: 'Sticker not found' });
        return;
      }

      // Sticker already bound to a vehicle -- return it (idempotent re-scan)
      if (tag.vehicle_id) {
        const { data: existingVehicle } = await supabase
          .from('vehicles')
          .select('*')
          .eq('id', tag.vehicle_id)
          .single();
        res.json({ vehicle: existingVehicle, qr_tag: tag, already_activated: true });
        return;
      }

      // Find or create the vehicle by registration number
      const { data: found } = await supabase
        .from('vehicles')
        .select('*')
        .ilike('registration_number', body.registration_number)
        .single();

      let vehicle = found;
      if (!found) {
const { data: created, error: createError } = await supabase
            .from('vehicles')
            .insert({
              public_id: await generateUniquePublicId(),
              registration_number: body.registration_number.toUpperCase(),
              model: body.model,
              make: body.make || null,
              year: body.year || null,
              current_mileage: body.current_mileage,
            })
            .select()
            .single();
        if (createError) {
          res.status(400).json({ error: 'Could not register vehicle. Please try again.' });
          return;
        }
        vehicle = created;
      }

      // A vehicle should have only one active sticker: if it already has an active
      // tag (from an old sticker), deactivate it so this new sticker becomes THE one.
      await supabase
        .from('qr_tags')
        .update({ status: 'DEACTIVATED', updated_at: new Date().toISOString() })
        .eq('vehicle_id', vehicle.id)
        .eq('status', 'ACTIVE');

      const { data: activatedTag, error: updateError } = await supabase
        .from('qr_tags')
        .update({
          vehicle_id: vehicle.id,
          status: 'ACTIVE',
          updated_at: new Date().toISOString(),
        })
        .eq('id', tag.id)
        .select()
        .single();

      console.log('[activate-debug]', JSON.stringify({
        publicId,
        tagId: tag.id,
        vehicleId: vehicle.id,
        registration: vehicle.registration_number,
        updateError: updateError ? { code: updateError.code, message: updateError.message, details: updateError.details } : null,
      }));

      if (updateError) {
        res.status(400).json({
          error: `Could not activate sticker: ${updateError.message}`,
        });
        return;
      }

      // Ensure a reminder row exists for this vehicle
      const { data: existingReminder } = await supabase
        .from('reminders')
        .select('id')
        .eq('vehicle_id', vehicle.id)
        .single();
      if (!existingReminder) {
        await supabase.from('reminders').insert({
          vehicle_id: vehicle.id,
          garage_id: req.user!.garage_id || null,
        });
      }

      await createAuditLog(req.user!.id, 'ACTIVATE_QR', 'qr_tag', activatedTag.id, {
        vehicle_id: vehicle.id,
        registration_number: vehicle.registration_number,
      });

      res.status(201).json({ vehicle, qr_tag: activatedTag });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: 'Invalid input', details: error.errors });
        return;
      }
      res.status(500).json({ error: 'Something went wrong. Please try again.' });
    }
  }
);

// Generate QR code image for a vehicle
router.get('/:vehicleId/qr', async (req: Request, res: Response) => {
  try {
    const { vehicleId } = req.params;
    const supabase = getSupabase();

    const { data: vehicle } = await supabase
      .from('vehicles')
      .select('public_id')
      .eq('id', vehicleId)
      .single();

    if (!vehicle) {
      res.status(404).json({ error: 'Vehicle not found' });
      return;
    }

    const baseUrl = process.env.BASE_URL || 'http://localhost:5173';
    const qrUrl = `${baseUrl}/vehicle/${vehicle.public_id}`;

    const qrDataUrl = await QRCode.toDataURL(qrUrl, {
      width: 400,
      margin: 2,
      color: {
        dark: '#1a1a1a',
        light: '#ffffff',
      },
    });

    res.json({ qr_url: qrDataUrl, vehicle_url: qrUrl, public_id: vehicle.public_id });
  } catch (error) {
    res.status(500).json({ error: 'Could not generate QR code' });
  }
});

// Generate QR as SVG
router.get('/:vehicleId/qr/svg', async (req: Request, res: Response) => {
  try {
    const { vehicleId } = req.params;
    const supabase = getSupabase();

    const { data: vehicle } = await supabase
      .from('vehicles')
      .select('public_id')
      .eq('id', vehicleId)
      .single();

    if (!vehicle) {
      res.status(404).json({ error: 'Vehicle not found' });
      return;
    }

    const baseUrl = process.env.BASE_URL || 'http://localhost:5173';
    const qrUrl = `${baseUrl}/vehicle/${vehicle.public_id}`;

    const svg = await QRCode.toString(qrUrl, {
      type: 'svg',
      width: 300,
      margin: 2,
    });

    res.setHeader('Content-Type', 'image/svg+xml');
    res.send(svg);
  } catch (error) {
    res.status(500).json({ error: 'Could not generate QR code' });
  }
});

// Get QR tag info for a vehicle
router.get('/:vehicleId/tag', authenticate, async (req: Request, res: Response) => {
  try {
    const { vehicleId } = req.params;
    const supabase = getSupabase();

    const { data: qrTag } = await supabase
      .from('qr_tags')
      .select('*')
      .eq('vehicle_id', vehicleId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (!qrTag) {
      res.status(404).json({ error: 'No QR tag found for this vehicle' });
      return;
    }

    res.json({ qr_tag: qrTag });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Deactivate QR and create new one
router.post('/:vehicleId/replace', authenticate, authorize('ADMIN', 'GARAGE_OWNER'), async (req: Request, res: Response) => {
  try {
    const { vehicleId } = req.params;
    const supabase = getSupabase();

    // Deactivate current QR
    await supabase
      .from('qr_tags')
      .update({ status: 'DEACTIVATED', updated_at: new Date().toISOString() })
      .eq('vehicle_id', vehicleId)
      .eq('status', 'ACTIVE');

    // Create new QR
    const { data: newTag, error } = await supabase
      .from('qr_tags')
      .insert({
        vehicle_id: vehicleId,
        status: 'ACTIVE',
      })
      .select()
      .single();

    if (error) {
      res.status(400).json({ error: 'Could not create new QR tag' });
      return;
    }

    await createAuditLog(req.user!.id, 'REPLACE_QR', 'qr_tag', newTag.id, { vehicle_id: vehicleId });

    res.json({ qr_tag: newTag });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

export default router;
