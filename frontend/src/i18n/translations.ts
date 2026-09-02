export type Language = 'en' | 'si' | 'ta';

export type TranslationKeys = {
  // Common
  app_name: string;
  app_tagline: string;
  loading: string;
  error: string;
  save: string;
  cancel: string;
  back: string;
  next: string;
  search: string;
  no_results: string;
  try_again: string;

  // Navigation
  home: string;
  dashboard: string;
  scan_vehicle: string;
  register_vehicle: string;
  service_history: string;
  settings: string;
  logout: string;
  login: string;
  register: string;

  // Vehicle
  vehicle: string;
  vehicle_info: string;
  registration_number: string;
  make: string;
  model: string;
  year: string;
  current_mileage: string;
  next_service: string;
  next_service_mileage: string;
  next_service_date: string;
  service_history_title: string;
  no_services_yet: string;

  // Service
  add_service: string;
  new_service: string;
  service_type: string;
  service_date: string;
  mileage: string;
  notes: string;
  description: string;
  save_service: string;
  service_saved: string;
  verified_service: string;
  customer_reported: string;
  customer_report: string;
  garage_name: string;
  performed_by: string;

  // Service types
  oil: string;
  filter: string;
  brake: string;
  battery: string;
  ac: string;
  tyre: string;
  engine: string;
  electrical: string;
  inspection: string;
  transmission: string;
  coolant: string;
  suspension: string;
  other: string;

  // Garage
  garage: string;
  garage_dashboard: string;
  vehicles: string;
  services_today: string;
  upcoming_services: string;
  recent_vehicles: string;
  register_garage: string;
  garage_name_label: string;
  owner_name: string;
  phone: string;
  email: string;
  address: string;
  district: string;
  preferred_language: string;
  verified: string;
  pending: string;
  suspended: string;

  // Auth
  email_label: string;
  password: string;
  full_name: string;
  login_title: string;
  register_title: string;
  no_account: string;
  has_account: string;
  login_button: string;
  register_button: string;

  // Landing
  hero_title_1: string;
  hero_title_2: string;
  hero_subtitle: string;
  get_started: string;
  see_how_it_works: string;
  step_1_title: string;
  step_1_desc: string;
  step_2_title: string;
  step_2_desc: string;
  step_3_title: string;
  step_3_desc: string;
  for_garages_title: string;
  for_garages_subtitle: string;
  for_garages_desc: string;
  history_title: string;
  history_subtitle: string;
  trust_title: string;
  trust_desc: string;

  // Admin
  admin_dashboard: string;
  total_vehicles: string;
  total_garages: string;
  total_services: string;
  active_qr: string;
  all: string;
  status: string;
  actions: string;
  verify: string;
  suspend: string;

  // Common phrases
  scan_qr_to_start: string;
  vehicle_not_found: string;
  qr_scan_instruction: string;
  select_service_types: string;
  optional: string;
  correction_request: string;
  report_error: string;
  km: string;
  sticker_print: string;
  language_selector: string;
  sinhala: string;
  tamil: string;
  english: string;

  // Blank stickers (pre-print + activate)
  print_stickers: string;
  generate_stickers: string;
  sticker_count: string;
  activate_sticker: string;
  sticker_not_activated: string;
  sticker_not_activated_message: string;
  activate_to_register: string;
  registration_success: string;
  vehicle_number: string;
  odometer: string;

  // Landing entry points
  scan_qr: string;
  garage_login: string;
  scan_next_vehicle: string;
};

const en: TranslationKeys = {
  app_name: 'AutoPass',
  app_tagline: 'AutoPass - Digital Vehicle Service Passport',
  loading: 'Loading...',
  error: 'Something went wrong',
  save: 'Save',
  cancel: 'Cancel',
  back: 'Back',
  next: 'Next',
  search: 'Search',
  no_results: 'No results found',
  try_again: 'Try again',

  home: 'Home',
  dashboard: 'Dashboard',
  scan_vehicle: 'Scan Vehicle',
  register_vehicle: 'Register Vehicle',
  service_history: 'Service History',
  settings: 'Settings',
  logout: 'Logout',
  login: 'Login',
  register: 'Register',

  vehicle: 'Vehicle',
  vehicle_info: 'Vehicle Information',
  registration_number: 'Registration Number',
  make: 'Make',
  model: 'Model',
  year: 'Year',
  current_mileage: 'Current Mileage',
  next_service: 'Next Service',
  next_service_mileage: 'Next Service Mileage',
  next_service_date: 'Next Service Date',
  service_history_title: 'Service History',
  no_services_yet: 'No service records yet',

  add_service: 'Add Service',
  new_service: 'New Service',
  service_type: 'Service Type',
  service_date: 'Service Date',
  mileage: 'Mileage',
  notes: 'Notes',
  description: 'Description',
  save_service: 'Save Service',
  service_saved: 'Service Recorded Successfully',
  verified_service: 'Verified Garage Service',
  customer_reported: 'Customer Reported',
  customer_report: 'Customer Report',
  garage_name: 'Garage Name',
  performed_by: 'Performed By',

  oil: 'Oil',
  filter: 'Filter',
  brake: 'Brake',
  battery: 'Battery',
  ac: 'AC',
  tyre: 'Tyre',
  engine: 'Engine',
  electrical: 'Electrical',
  inspection: 'Inspection',
  transmission: 'Transmission',
  coolant: 'Coolant',
  suspension: 'Suspension',
  other: 'Other',

  garage: 'Garage',
  garage_dashboard: 'Garage Dashboard',
  vehicles: 'Vehicles',
  services_today: 'Services Today',
  upcoming_services: 'Upcoming Services',
  recent_vehicles: 'Recent Vehicles',
  register_garage: 'Register Garage',
  garage_name_label: 'Garage Name',
  owner_name: 'Owner Name',
  phone: 'Phone',
  email: 'Email',
  address: 'Address',
  district: 'District',
  preferred_language: 'Preferred Language',
  verified: 'Verified',
  pending: 'Pending',
  suspended: 'Suspended',

  email_label: 'Email',
  password: 'Password',
  full_name: 'Full Name',
  login_title: 'Login',
  register_title: 'Register',
  no_account: "Don't have an account?",
  has_account: 'Already have an account?',
  login_button: 'Login',
  register_button: 'Register',

  hero_title_1: 'DIGITAL VEHICLE',
  hero_title_2: 'SERVICE PASSPORT',
  hero_subtitle: 'One QR. One vehicle. One complete service history.',
  get_started: 'Get Started',
  see_how_it_works: 'See How It Works',
  step_1_title: 'GET YOUR QR',
  step_1_desc: 'A unique QR sticker is attached to your vehicle.',
  step_2_title: 'RECORD SERVICE',
  step_2_desc: 'Your garage scans the QR and records the service.',
  step_3_title: 'BUILD YOUR HISTORY',
  step_3_desc: 'Every service stays connected to the same vehicle.',
  for_garages_title: 'FOR SMALL GARAGES',
  for_garages_subtitle: "You don't need complicated software.",
  for_garages_desc: 'Works from your phone. Simple enough for everyday workshop use.',
  history_title: 'YOUR SERVICE HISTORY, WHEREVER YOU GO',
  history_subtitle: 'All your vehicle services connected in one place.',
  trust_title: 'TRUSTED AND TRANSPARENT',
  trust_desc: 'Verified garage records. Customer-reported records clearly marked. Permanent vehicle identity.',

  admin_dashboard: 'Admin Dashboard',
  total_vehicles: 'Total Vehicles',
  total_garages: 'Total Garages',
  total_services: 'Total Services',
  active_qr: 'Active QR Codes',
  all: 'All',
  status: 'Status',
  actions: 'Actions',
  verify: 'Verify',
  suspend: 'Suspend',

  scan_qr_to_start: 'Scan a QR code to get started',
  vehicle_not_found: 'Vehicle not found',
  qr_scan_instruction: 'Point your camera at the QR sticker on the vehicle',
  select_service_types: 'Select Service Types',
  optional: 'Optional',
  correction_request: 'Request Correction',
  report_error: 'Report Error',
  km: 'km',
  sticker_print: 'Print Sticker',
  language_selector: 'Language',
  sinhala: 'සිංහල',
  tamil: 'தமிழ்',
  english: 'English',

  print_stickers: 'Print Blank Stickers',
  generate_stickers: 'Generate Stickers',
  sticker_count: 'Number of Stickers',
  activate_sticker: 'Activate This Sticker',
  sticker_not_activated: 'This sticker is not registered yet',
  sticker_not_activated_message:
    'Take this card to any registered garage to register your vehicle.',
  activate_to_register: 'Register this vehicle',
  registration_success: 'Vehicle registered successfully',
  vehicle_number: 'Vehicle No.',
  odometer: 'Odometer',

  scan_qr: 'Scan QR',
  garage_login: 'Garage Login',
  scan_next_vehicle: 'Scan Next Vehicle',
};

const si: TranslationKeys = {
  app_name: 'AutoPass',
  app_tagline: 'ඩිජිටල් වාහන සේවා පාස්පෝට්',
  loading: 'පූරණය වෙමින්...',
  error: 'යමක් වැරදුණි',
  save: 'සුරකින්න',
  cancel: 'අවලංගු',
  back: 'ආපසු',
  next: 'ඊළඟ',
  search: 'සොයන්න',
  no_results: 'ප්‍රතිඵල හමු නොවීය',
  try_again: 'නැවත උත්සාහ කරන්න',

  home: 'මුල් පිටුව',
  dashboard: 'උපකරණ පුවරුව',
  scan_vehicle: 'වාහනය පරිලෝකනය',
  register_vehicle: 'වාහනය ලියාපදිංචි',
  service_history: 'සේවා ඉතිහාසය',
  settings: 'සැකසුම්',
  logout: 'පිටවීම',
  login: 'පිවිසුම',
  register: 'ලියාපදිංචි',

  vehicle: 'වාහනය',
  vehicle_info: 'වාහන තොරතුරු',
  registration_number: 'ලියාපදිංචි අංකය',
  make: 'නිෂ්පාදකය',
  model: 'ආකෘතිය',
  year: 'වර්ෂය',
  current_mileage: 'වර්තමාන සැතපුම්',
  next_service: 'ඊළඟ සේවාව',
  next_service_mileage: 'ඊළඟ සේවා සැතපුම්',
  next_service_date: 'ඊළඟ සේවා දිනය',
  service_history_title: 'සේවා ඉතිහාසය',
  no_services_yet: 'තවම සේවා වාර්තා නැත',

  add_service: 'සේවාවක් එකතු කරන්න',
  new_service: 'නව සේවාව',
  service_type: 'සේවා වර්ගය',
  service_date: 'සේවා දිනය',
  mileage: 'සැතපුම්',
  notes: 'සටහන්',
  description: 'විස්තරය',
  save_service: 'සේවාව සුරකින්න',
  service_saved: 'සේවාව සාර්ථකව සුරිණි',
  verified_service: 'සත්‍යාපිත ගැරේජ් සේවාව',
  customer_reported: 'පාරිභෝගික වාර්තා කළ',
  customer_report: 'පාරිභෝගික වාර්තාව',
  garage_name: 'ගැරේජ් නම',
  performed_by: 'සිදු කළේ',

  oil: 'තෙල්',
  filter: 'පෙරහන',
  brake: 'බ්‍රේක්',
  battery: 'බැටරි',
  ac: 'AC',
  tyre: 'ටයර්',
  engine: 'මෝටරය',
  electrical: 'විද්‍යුත්',
  inspection: 'පරීක්ෂාව',
  transmission: 'ගමන් විපර්යාසය',
  coolant: 'කූලන්ට්',
  suspension: 'උප-ව්‍යුහය',
  other: 'වෙනත්',

  garage: 'ගැරේජ්',
  garage_dashboard: 'ගැරේජ් උපකරණ පුවරුව',
  vehicles: 'වාහන',
  services_today: 'අද සේවා',
  upcoming_services: 'ඉදිරි සේවා',
  recent_vehicles: 'මෑත වාහන',
  register_garage: 'ගැරේජ් ලියාපදිංචි',
  garage_name_label: 'ගැරේජ් නම',
  owner_name: 'හිමිකරුගේ නම',
  phone: 'දුරකථන',
  email: 'ඊමේල්',
  address: 'ලිපිනය',
  district: 'දිස්ත්‍රික්කය',
  preferred_language: 'කැමති භාෂාව',
  verified: 'සත්‍යාපිත',
  pending: 'බිඳි',
  suspended: 'අත්හිටුවූ',

  email_label: 'ඊමේල්',
  password: 'මුරපදය',
  full_name: 'සම්පූර්ණ නම',
  login_title: 'පිවිසුම',
  register_title: 'ලියාපදිංචි',
  no_account: 'ගිණුමක් නැද්ද?',
  has_account: 'දැනටමත් ගිණුමක් තිබේද?',
  login_button: 'පිවිසෙන්න',
  register_button: 'ලියාපදිංචි',

  hero_title_1: 'ඩිජිටල් වාහන',
  hero_title_2: 'සේවා පාස්පෝට්',
  hero_subtitle: 'QR එකක්. වාහනයක්. සම්පූර්ණ සේවා ඉතිහාසයක්.',
  get_started: 'ආරම්භ කරන්න',
  see_how_it_works: 'ක්‍රියා කරන ආකාරය බලන්න',
  step_1_title: 'QR ලබාගන්න',
  step_1_desc: 'අද්විතීය QR ස්ටිකරයක් ඔබේ වාහනයට යොදනු ලැබේ.',
  step_2_title: 'සේවාව සටහන් කරන්න',
  step_2_desc: 'ඔබේ ගැරේජ් QR පරිලෝකනය කර සේවාව සටහන් කරයි.',
  step_3_title: 'ඉතිහාසය ගොඩනගන්න',
  step_3_desc: 'සෑම සේවාවක්ම එකම වාහනයට සම්බන්ධ වේ.',
  for_garages_title: 'කුඩා ගැරේජ් සඳහා',
  for_garages_subtitle: 'ඔබට සංකීර්ණ මෘදුකාංග අවශ්‍ය නැත.',
  for_garages_desc: 'ඔබේ දුරකථනයෙන් ක්‍රියා කරයි. එදිනෙදා වැඩමුළු භාවිතයට තරම් සරලයි.',
  history_title: 'ඔබේ සේවා ඉතිහාසය, ඕනෑම තැනක',
  history_subtitle: 'ඔබේ සියලු වාහන සේවා එකම තැනක සම්බන්ධ කර ඇත.',
  trust_title: 'විශ්වාසදායක සහ විනිවිද',
  trust_desc: 'සත්‍යාපිත ගැරේජ් වාර්තා. පාරිභෝගික වාර්තා පැහැදිලිව සලකුණු කර ඇත. ස්ථිර වාහන හැඳුනුම්පත.',

  admin_dashboard: 'පරිපාලක උපකරණ පුවරුව',
  total_vehicles: 'මුළු වාහන',
  total_garages: 'මුළු ගැරේජ්',
  total_services: 'මුළු සේවා',
  active_qr: 'සක්‍රීය QR කේත',
  all: 'සියල්ල',
  status: 'තත්ත්වය',
  actions: 'ක්‍රියා',
  verify: 'සත්‍යාපනය',
  suspend: 'අත්හිටුවන්න',

  scan_qr_to_start: 'ආරම්භ කිරීමට QR කේතයක් පරිලෝකනය කරන්න',
  vehicle_not_found: 'වාහනය හමු නොවීය',
  qr_scan_instruction: 'වාහනයේ QR ස්ටිකරය වෙත ඔබේ කැමරාව යොමු කරන්න',
  select_service_types: 'සේවා වර්ග තෝරන්න',
  optional: 'විකල්ප',
  correction_request: 'නිවැරදි කිරීමේ ඉල්ලීම',
  report_error: 'දෝෂයක් වාර්තා කරන්න',
  km: 'කි.මී.',
  sticker_print: 'ස්ටිකරය මුද්‍රණය',
  language_selector: 'භාෂාව',
  sinhala: 'සිංහල',
  tamil: 'தமிழ்',
  english: 'English',

  print_stickers: 'හිස් ස්ටිකර් මුද්‍රණය',
  generate_stickers: 'ස්ටිකර් සාදන්න',
  sticker_count: 'ස්ටිකර් ප්‍රමාණය',
  activate_sticker: 'මෙම ස්ටිකරය සක්‍රිය කරන්න',
  sticker_not_activated: 'මෙම ස්ටිකරය මෙතෙක් ලියාපදිංචි කර නැත',
  sticker_not_activated_message:
    'ඔබේ වාහනය ලියාපදිංචි කිරීමට මෙම කාඩ්පත ලියාපදිංචි ගරාජයකට ගෙන යන්න.',
  activate_to_register: 'මෙම වාහනය ලියාපදිංචි කරන්න',
  registration_success: 'වාහනය සාර්ථකව ලියාපදිංචි කරන ලදී',
  vehicle_number: 'වාහන අංකය',
  odometer: 'ඕඩෝමීටරය',

  scan_qr: 'QR පරිලෝකනය',
  garage_login: 'ගැරේජ් පිවිසුම',
  scan_next_vehicle: 'ඊළඟ වාහනය පරිලෝකනය',
};

const ta: TranslationKeys = {
  app_name: 'AutoPass',
  app_tagline: 'டிஜிட்டல் வாகன சேவை பாஸ்போர்ட்',
  loading: 'ஏற்றுகிறது...',
  error: 'ஏதோ தவறு நடந்தது',
  save: 'சேமி',
  cancel: 'ரத்து',
  back: 'பின்செல்',
  next: 'அடுத்து',
  search: 'தேடு',
  no_results: 'முடிவுகள் இல்லை',
  try_again: 'மீண்டும் முயற்சிக்கவும்',

  home: 'முகப்பு',
  dashboard: 'டாஷ்போர்டு',
  scan_vehicle: 'வாகனம் ஸ்கேன்',
  register_vehicle: 'வாகனம் பதிவு',
  service_history: 'சேவை வரலாறு',
  settings: 'அமைப்புகள்',
  logout: 'வெளியேறு',
  login: 'உள்நுழை',
  register: 'பதிவு செய்',

  vehicle: 'வாகனம்',
  vehicle_info: 'வாகன தகவல்',
  registration_number: 'பதிவு எண்',
  make: 'உற்பத்தியாளர்',
  model: 'மாடல்',
  year: 'ஆண்டு',
  current_mileage: 'தற்போதைய மைலேஜ்',
  next_service: 'அடுத்த சேவை',
  next_service_mileage: 'அடுத்த சேவை மைலேஜ்',
  next_service_date: 'அடுத்த சேவை தேதி',
  service_history_title: 'சேவை வரலாறு',
  no_services_yet: 'இன்னும் சேவை பதிவுகள் இல்லை',

  add_service: 'சேவை சேர்',
  new_service: 'புதிய சேவை',
  service_type: 'சேவை வகை',
  service_date: 'சேவை தேதி',
  mileage: 'மைலேஜ்',
  notes: 'குறிப்புகள்',
  description: 'விளக்கம்',
  save_service: 'சேவையை சேமி',
  service_saved: 'சேவை வெற்றிகரமாக பதிவு செய்யப்பட்டது',
  verified_service: 'சரிபார்க்கப்பட்ட கரேஜ் சேவை',
  customer_reported: 'வாடிக்கையாளர் பதிவு செய்தது',
  customer_report: 'வாடிக்கையாளர் அறிக்கை',
  garage_name: 'கரேஜ் பெயர்',
  performed_by: 'செய்தவர்',

  oil: 'எண்ணெய்',
  filter: 'வடிகட்டி',
  brake: 'பிரேக்',
  battery: 'பேட்டரி',
  ac: 'ஏசி',
  tyre: 'டயர்',
  engine: 'இயந்திரம்',
  electrical: 'மின்',
  inspection: 'சோதனை',
  transmission: 'கியர்',
  coolant: 'குளிரூட்டி',
  suspension: 'தொங்கல்',
  other: 'மற்றவை',

  garage: 'கரேஜ்',
  garage_dashboard: 'கரேஜ் டாஷ்போர்டு',
  vehicles: 'வாகனங்கள்',
  services_today: 'இன்றைய சேவைகள்',
  upcoming_services: 'வரவிருக்கும் சேவைகள்',
  recent_vehicles: 'சமீபத்திய வாகனங்கள்',
  register_garage: 'கரேஜ் பதிவு',
  garage_name_label: 'கரேஜ் பெயர்',
  owner_name: 'உரிமையாளர் பெயர்',
  phone: 'தொலைபேசி',
  email: 'மின்னஞ்சல்',
  address: 'முகவரி',
  district: 'மாவட்டம்',
  preferred_language: 'விருப்பமான மொழி',
  verified: 'சரிபார்க்கப்பட்டது',
  pending: 'நிலுவையில்',
  suspended: 'இடைநிறுத்தப்பட்டது',

  email_label: 'மின்னஞ்சல்',
  password: 'கடவுச்சொல்',
  full_name: 'முழு பெயர்',
  login_title: 'உள்நுழைவு',
  register_title: 'பதிவு',
  no_account: 'கணக்கு இல்லையா?',
  has_account: 'ஏற்கனவே கணக்கு உள்ளதா?',
  login_button: 'உள்நுழை',
  register_button: 'பதிவு செய்',

  hero_title_1: 'டிஜிட்டல் வாகன',
  hero_title_2: 'சேவை பாஸ்போர்ட்',
  hero_subtitle: 'ஒரு QR. ஒரு வாகனம். ஒரு முழுமையான சேவை வரலாறு.',
  get_started: 'தொடங்குங்கள்',
  see_how_it_works: 'எப்படி வேலை செய்கிறது என்று பாருங்கள்',
  step_1_title: 'QR பெறுங்கள்',
  step_1_desc: 'உங்கள் வாகனத்தில் ஒரு தனித்துவமான QR ஸ்டிக்கர் இணைக்கப்படுகிறது.',
  step_2_title: 'சேவையை பதிவு செய்யுங்கள்',
  step_2_desc: 'உங்கள் கரேஜ் QR ஸ்கேன் செய்து சேவையை பதிவு செய்கிறது.',
  step_3_title: 'வரலாற்றை உருவாக்குங்கள்',
  step_3_desc: 'ஒவ்வொரு சேவையும் அதே வாகனத்துடன் இணைக்கப்படுகிறது.',
  for_garages_title: 'சிறிய கரேஜ்களுக்கு',
  for_garages_subtitle: 'உங்களுக்கு சிக்கலான மென்பொருள் தேவையில்லை.',
  for_garages_desc: 'உங்கள் தொலைபேசியில் வேலை செய்கிறது. அன்றாட பட்டறை பயன்பாட்டிற்கு எளிமையானது.',
  history_title: 'உங்கள் சேவை வரலாறு, எங்கும்',
  history_subtitle: 'உங்கள் அனைத்து வாகன சேவைகளும் ஒரே இடத்தில் இணைக்கப்பட்டுள்ளன.',
  trust_title: 'நம்பகமான மற்றும் வெளிப்படையானது',
  trust_desc: 'சரிபார்க்கப்பட்ட கரேஜ் பதிவுகள். வாடிக்கையாளர் பதிவுகள் தெளிவாக குறிக்கப்பட்டுள்ளன. நிலையான வாகன அடையாளம்.',

  admin_dashboard: 'நிர்வாக டாஷ்போர்டு',
  total_vehicles: 'மொத்த வாகனங்கள்',
  total_garages: 'மொத்த கரேஜ்கள்',
  total_services: 'மொத்த சேவைகள்',
  active_qr: 'செயலில் உள்ள QR குறியீடுகள்',
  all: 'அனைத்தும்',
  status: 'நிலை',
  actions: 'செயல்கள்',
  verify: 'சரிபார்',
  suspend: 'இடைநிறுத்து',

  scan_qr_to_start: 'தொடங்க QR குறியீட்டை ஸ்கேன் செய்யுங்கள்',
  vehicle_not_found: 'வாகனம் கிடைக்கவில்லை',
  qr_scan_instruction: 'வாகனத்தின் QR ஸ்டிக்கரில் உங்கள் கேமராவை சுட்டிக்காட்டுங்கள்',
  select_service_types: 'சேவை வகைகளை தேர்ந்தெடுக்கவும்',
  optional: 'விருப்பத்திற்கு',
  correction_request: 'திருத்த கோரிக்கை',
  report_error: 'பிழையை புகாரளி',
  km: 'கி.மீ.',
  sticker_print: 'ஸ்டிக்கர் அச்சிடு',
  language_selector: 'மொழி',
  sinhala: 'සිංහල',
  tamil: 'தமிழ்',
  english: 'English',

  print_stickers: 'வெற்று ஸ்டிக்கர்களை அச்சிடு',
  generate_stickers: 'ஸ்டிக்கர்களை உருவாக்கு',
  sticker_count: 'ஸ்டிக்கர்கள் எண்ணிக்கை',
  activate_sticker: 'இந்த ஸ்டிக்கரை செயல்படுத்து',
  sticker_not_activated: 'இந்த ஸ்டிக்கர் இன்னும் பதிவு செய்யப்படவில்லை',
  sticker_not_activated_message:
    'உங்கள் வாகனத்தை பதிவு செய்ய இந்த அட்டையை பதிவு செய்யப்பட்ட கரேஜிடம் எடுத்துச் செல்லுங்கள்.',
  activate_to_register: 'இந்த வாகனத்தை பதிவு செய்யவும்',
  registration_success: 'வாகனம் வெற்றிகரமாக பதிவு செய்யப்பட்டது',
  vehicle_number: 'வாகன எண்',
  odometer: 'ஒடோமீட்டர்',

  scan_qr: 'QR ஸ்கேன்',
  garage_login: 'கேரேஜ் உள்நுழைவு',
  scan_next_vehicle: 'அடுத்த வாகனத்தை ஸ்கேன்',
};

// Fix missing keys in si and ta
(si as any).total_vehicles = 'මුළු වාහන';
(si as any).total_garages = 'මුළු ගැරේජ්';
(si as any).total_services = 'මුළු සේවා';
(si as any).active_qr = 'සක්‍රීය QR කේත';
(ta as any).total_vehicles = 'மொத்த வாகனங்கள்';
(ta as any).total_garages = 'மொத்த கரேஜ்கள்';
(ta as any).total_services = 'மொத்த சேவைகள்';
(ta as any).active_qr = 'செயலில் உள்ள QR குறியீடுகள்';

const translations: Record<Language, TranslationKeys> = {
  en,
  si: si as TranslationKeys,
  ta: ta as TranslationKeys,
};

export default translations;
