import { getSupabase } from './client.js';
import { buildDemoData } from './seed_data.js';

/**
 * Seed flow:
 * 1. Register the demo accounts through the app first (email + any 6-char password):
 *    - admin@vsp.lk          (role ADMIN)
 *    - abc.garage@example.com (role GARAGE_OWNER)
 *    - kandy.garage@example.com
 *    - city.motors@example.com
 *    - lanka.auto@example.com
 *    - owner1@example.com     (role CUSTOMER)
 *    - owner2@example.com
 *    - owner3@example.com
 * 2. Run `npm run db:seed` in the backend folder.
 *
 * The seed links garages/vehicles to those auth users by email.
 */
export async function seedDemoData() {
  const supabase = getSupabase();

  console.log('Seeding demo data...');

  // Check if data already exists
  const { data: existingGarages } = await supabase.from('garages').select('id').limit(1);
  if (existingGarages && existingGarages.length > 0) {
    console.log('Demo data already exists. Skipping seed.');
    console.log('To re-seed, delete rows from: service_records, qr_tags, vehicle_owners, vehicles, garage_users, garages.');
    return;
  }

  // Look up demo auth users by email
  const demoEmails = [
    'admin@vsp.lk',
    'abc.garage@example.com',
    'kandy.garage@example.com',
    'city.motors@example.com',
    'lanka.auto@example.com',
    'owner1@example.com',
    'owner2@example.com',
    'owner3@example.com',
  ];

  const { data: authUsers } = await supabase.auth.admin.listUsers();
  const userByEmail: Record<string, string> = {};
  (authUsers?.users || []).forEach((u) => {
    if (u.email) userByEmail[u.email.toLowerCase()] = u.id;
  });

  const missing = demoEmails.filter((e) => !userByEmail[e.toLowerCase()]);
  if (missing.length > 0) {
    console.log('Warning: these demo accounts are not registered yet — registering them is required for full seed.');
    console.log('  Missing:', missing.join(', '));
  }

  const demo = buildDemoData(userByEmail);

  // Insert garages
  for (const garage of demo.garages) {
    const { error } = await supabase.from('garages').upsert(garage, { onConflict: 'id' });
    if (error) console.log('Garage seed error:', error.message);
  }
  console.log(`Seeded ${demo.garages.length} garages.`);

  // Link garage owners
  for (const link of demo.garageUserLinks) {
    if (!link.user_id) continue;
    const { error } = await supabase.from('garage_users').upsert(link, { onConflict: 'garage_id,user_id' });
    if (error) console.log('Garage user link error:', error.message);
  }
  console.log('Linked garage owners.');

  // Insert vehicles + QR tags + ownership
  for (const v of demo.vehicles) {
    const { error } = await supabase.from('vehicles').upsert({
      id: v.id,
      public_id: v.public_id,
      registration_number: v.registration_number,
      make: v.make,
      model: v.model,
      year: v.year,
      current_mileage: v.current_mileage,
    }, { onConflict: 'id' });
    if (error) console.log('Vehicle seed error:', error.message);

    await supabase.from('qr_tags').insert({
      id: v.qrTagId,
      vehicle_id: v.id,
      status: 'ACTIVE',
    });

    // Reminder
    await supabase.from('reminders').insert({
      vehicle_id: v.id,
      garage_id: v.garage_id,
      next_service_mileage: v.next_service_mileage ?? null,
    });

    // Ownership link
    if (v.ownerId) {
      const { error: ownerErr } = await supabase
        .from('vehicle_owners')
        .insert({ vehicle_id: v.id, user_id: v.ownerId, is_primary: true });
      if (ownerErr) console.log('Owner seed error:', ownerErr.message);
    }
  }
  console.log(`Seeded ${demo.vehicles.length} vehicles with QR tags.`);

  // Insert service records
  for (const record of demo.serviceRecords) {
    if (!record.created_by_user_id) {
      console.log('Skipping service record without creator:', record.service_date);
      continue;
    }
    const { error } = await supabase.from('service_records').insert(record);
    if (error) console.log('Service record seed error:', error.message);
  }
  console.log(`Seeded ${demo.serviceRecords.length} service records.`);

  console.log('Demo data seeded successfully!');
}

if (process.argv[1]?.includes('seed')) {
  seedDemoData().catch(console.error);
}