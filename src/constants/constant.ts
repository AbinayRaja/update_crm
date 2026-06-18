import { color } from '@rneui/base';
import { Color } from '../styles';


export const VERSION = 'App Version: 1.17.0'
export const ACTION_SHEET_DATA = [
  'All',
  'New User',
  'Existing User',
  'Awaiting Payment',
  'BTAwaitingSolution',
  'BT Completed',
  'Bot Followup',
  'Bot Treatment',
  'BotUnderInvestigation',
  'Bot-Direct Treatment',
  'Bot-DT Followup',
  'Bot-DTUnderInvestigation',
  'Bot-DT Completed',
  'Case Canceled',
  'Case Closed',
  'Consultation',
  'Consultation Completed',
  'Consultation Querying',
  'Consultation Timeout',
  'DT Completed',
  'DT English',
  'DT Followup',
  'Direct Treatment',
  'DTUnderInvestigation',
  'Feedback Requested',
  'Image Received',
  'Image Requested',
  'NewFarm',
  'NewFarm Completed',
  'NewFarm Querying',
  'NewFarm Timeout',
  'Mobile App',
  'Open',
  'Status Requested',
  'Type Requested',
  'Advertisement',
  'Dairy Farm Visit',
];

export const USER_ACTION_SHEET = ['All', 'New User', 'Existing User'];
export const FOLLOWUP_ACTION_SHEET_DATA = [
  'All',
  'Completed',
  'Total',
  'Over due',
];

export const RESOURCE_ACTION_SHEET_DATA = [
  'All',
  'Online Resource',
  'Online Resource Completed',
  'Case Closed',
];

export const FEEDBACK_ACTION_SHEET_DATA = [
  'All',
  'Feedback',
  'Feedback Completed',
  'Case Closed',
];

export const DEAL_ACTION_SHEET_DATA = ['All', 'Open', 'Closed'];

export const RTU_ACTION_SHEET_DATA = [
  'All',
  'RTU',
  'RTU Followup',
  'Address Requested',
  'RTU Completed',
  'Case Closed',
];

export const AUTH_HEADER_KEYS: string[] = ['authorization'];

export const WEB_SOCKET_URL: string = 'ws://yourfarm-api.herokuapp.com';

export const AUDIO_CONSTANT_DATA: any = {
  playBackTimeHigh: 3,
  playBackTimeLow: 2,
  track: 'local-track',
  sampleRate: 22050,
  channels: 1,
  audioQuality: 'Low',
  audioEncoding: 'ogg',
  audioEncodingBitRate: 32000,
};

export const MESSAGES: any = {
  fileSizeValidation: 'File size should not be greater than 4MB',
  microPhoneTitle: 'Microphone Permission',
  microPhonePermission: 'App needs access to your microphone',
  caseClosed: 'Case Closed',
  consultationCompleted: 'Consultation Completed',
  confirmationAlert: 'Confirmation',
  assignToProfessor: 'Do you want to assign this case to ',
  solutionProvide: 'Do you want to mark this case as solution provided?',
  solution: 'Solution',
  paymentLink: 'Cannot send payment link',
  rtuClosed: 'Rtu closed already',
};

export const CASE_TYPE: any = {
  Consultation: 'CT',
  NewFarm: 'NF',
  'Consultation Completed': 'CT',
  'NewFarm Completed': 'NF',
  BotUnderInvestigation: 'BT',
  DTUnderInvestigation: 'DT',
  'Direct Treatment': 'DT',
  'Bot Followup': 'BT',
  'DT Followup': 'DT',
  'Bot Treatment': 'BT',
  'Feedback Requested': 'BT',
  'BT Completed': 'BT',
  'DT Completed': 'DT',
  'Status Requested': 'DT',
  BTAwaitingSolution: 'BT',
  'Case Canceled': 'CC',
  'Consultation Querying': 'CT',
  'NewFarm Querying': 'NF',
  'Consultation Timeout': 'CT',
  'NewFarm Timeout': 'NF',
  'Case Closed': 'CC',
  'Online Resource': 'OR',
  'Feedback Asked': 'FA',
  'DT English': 'DE',
  'Case Requested': 'CR',
  'Online Resource Completed': 'OC',
  'Feedback Completed': 'FC',
  Feedback: 'FB',
  Treatment: 'TM',
  'Awaiting Payment': 'AP',
  'Image Received': 'IM',
  'Image Requested': 'IR',
  'Treatment and Consultation': 'TC',
  RTU: 'RTU',
  Advertisement: 'AT',
};
export const USER_AVATAR_TYPE: any = {
  'New User': { text: 'NU', color: Color.direct_treatment },
  'Existing User': { text: 'EU', color: Color.caseCancel },
};

export const AVATAR_TYPE: any = {
  'Mobile App': { text: 'MA', color: Color.type_requested },
  'Type Requested': { text: 'TR', color: Color.type_requested },
  Open: { text: 'OP', color: Color.open },
  Consultation: { text: 'CT', color: Color.consultation },
  NewFarm: { text: 'NF', color: Color.new_farm },
  'Consultation Completed': { text: 'CT', color: Color.consultation },
  'NewFarm Completed': { text: 'NF', color: Color.new_farm },
  BotUnderInvestigation: { text: 'BT', color: Color.bot_treatment },
  DTUnderInvestigation: { text: 'DT', color: Color.direct_treatment },
  'Direct Treatment': { text: 'DT', color: Color.direct_treatment },
  'Bot Followup': { text: 'BT', color: Color.bot_treatment },
  'DT Followup': { text: 'DT', color: Color.direct_treatment },
  'Bot Treatment': { text: 'BT', color: Color.bot_treatment },
  'General Enquiry': { text: 'GE', color: Color.type_requested },
  'Bot Status Requested': { text: 'BST', color: Color.bot_treatment },
  'Bot-Direct Treatment': { text: 'BDT', color: Color.bot_treatment },
  'Bot-DT Followup': { text: 'BDF', color: Color.bot_treatment },
  'Bot-DTUnderInvestigation': { text: 'BDI', color: Color.bot_treatment },
  'Bot-DT Completed': { text: 'BDC', color: Color.bot_treatment },
  //
  'Image Requested': { text: 'IR', color: Color.image_requested },
  'Feedback Requested': { text: 'BT', color: Color.bot_treatment },
  'BT Completed': { text: 'BT', color: Color.bot_treatment },
  'DT Completed': { text: 'DT', color: Color.direct_treatment },
  'Status Requested': { text: 'DT', color: Color.direct_treatment },
  BTAwaitingSolution: { text: 'BT', color: Color.bot_treatment },
  'Case Canceled': { text: 'CC', color: Color.caseCancel },
  'Consultation Querying': { text: 'CT', color: Color.consultation },
  'NewFarm Querying': { text: 'NF', color: Color.new_farm },
  'Consultation Timeout': { text: 'CT', color: Color.consultation },
  'NewFarm Timeout': { text: 'NF', color: Color.new_farm },
  'Case Closed': { text: 'CC', color: Color.caseCancel },
  'Online Resource': { text: 'OR', color: Color.primary },
  'Feedback Asked': { text: 'FA', color: Color.primary },
  'DT English': { text: 'DE', color: Color.dt_english },
  'Case Requested': { text: 'CR', color: Color.bot_treatment },
  'Online Resource Completed': { text: 'OC', color: Color.new_farm },
  'Feedback Completed': { text: 'FC', color: Color.new_farm },
  Feedback: { text: 'FB', color: Color.consultation },
  Treatment: { text: 'TM', color: Color.primary },
  'Awaiting Payment': { text: 'AP', color: Color.primary },
  'Image Received': { text: 'IM', color: Color.image_requested },
  'Treatment and Consultation': { text: 'TC', color: Color.image_requested },
  RTU: { text: 'TC', color: Color.image_requested },
  Advertisement: { text: 'AT', color: Color.direct_treatment },
  Deals: { text: 'DL', color: Color.deals },
};

export const RTU_CASE_TYPE: any = {
  RTU: 'RT',
  'RTU Followup': 'RF',
  'Address Requested': 'AR',
  'Case Closed': 'CC',
  'RTU Completed': 'RC',
};

export const RTU_AVATAR_TYPE: any = {
  'RTU Followup': { text: 'RF', color: Color.primary },
  'Address Requested': { text: 'AR', color: Color.new_farm },
  'Case Closed': { text: 'CC', color: Color.image_requested },
  RTU: { text: 'RT', color: Color.consultation },
  'RTU Completed': { text: 'RC', Color: Color.new_farm },
  'Feedback Requested': { text: 'FR', Color: Color.new_farm },
};

export const PAYMENT_TYPE: any = {
  'Treatment and Consultation': { text: 'TC', color: Color.type_requested },
  'DT English': { text: 'DE', color: Color.open },
  Consultation: { text: 'CT', color: Color.consultation },
  NewFarm: { text: 'NF', color: Color.new_farm },
  Referral: { text: 'RF', color: Color.bot_treatment },
  Treatment: { text: 'TT', color: Color.primary },
};

export const PAYMENT_MESSAGE: any = {
  'Treatment and Consultation': 'Treatment/Consultation',
  'DT English': 'DT English',
  Consultation: 'Consultation',
  NewFarm: 'NewFarm',
  Referral: 'Whatsapp Referral',
  Treatment: 'Treatment',
};

export const PROFESSOR_ICON_URL =
  'https://s3.amazonaws.com/www.nidhinkumar.com/cattlefarm/avatar/doctor.png';

export const ADMIN_ICON_URL =
  'https://s3.amazonaws.com/www.nidhinkumar.com/cattlefarm/avatar/admin.png';

export const RECORD_OPTIONS = {
  sampleRate: 22050,
  channels: 1,
  audioQuality: 'Low',
  audioEncoding: 'aac',
  audioEncodingBitRate: 32000,
};

export const MOMENT_LOCALE = {
  future: 'in %s',
  past: '%s ago',
  s: 'secs',
  ss: '%d secs',
  m: 'a min',
  mm: '%d mins',
  h: 'hour',
  hh: '%d hours',
  d: 'a day',
  dd: '%d days',
  w: 'a week',
  M: 'a month',
  MM: '%d months',
  y: 'a year',
  yy: '%d years',
};

export const RTU_USER_MOBNO = ['9942624708', '9788364546'];

export const RTU_DELIVERY_MESSAGE =
  '*வணக்கம்*, தாங்கள்  *யுவர்பார்மில் ஆர்டர்* செய்த  *கால்நடைக்கான  மூலிகை மருத்துவ கலவை* அனுப்பிவைக்கப்பட்டுள்ளது. மேலும் விபரங்களுக்கு கீழ்க்கண்ட இணைய இணைப்பை கிளிக் செய்யவும் 👉 ';

export const COURIER_TRACKING_URL =
  'http://www.erpstcourier.com/awb_tracking2.php?keyword=';
export const FEEDBACK_TIMER = 1380;

export const DOSAGE_REMINDER: any = {
  Cow: [
    {
      time: 360,
      no_of_times: 2,
      message:
        'வணக்கம். பாதிக்கப்பட்ட கால்நடைக்கு மருத்துவ குறிப்பில் கூறியவாறு மருத்துவத்தை செய்வதற்கான நினைவூட்டல். தங்கள் கால்நடை விரைவில் குணமடைய யுவர்பார்மின் வாழ்த்துக்கள். வாழ்க பண்ணையாளர்கள்....... வளர்க கால்நடை நலம் ...........நன்றி',
    },
    {
      time: 1320,
      no_of_times: 1,
      message:
        'வணக்கம். பாதிக்கப்பட்ட கால்நடைக்கு மருத்துவ குறிப்பில் கூறியவாறு மருத்துவத்தை செய்வதற்கான நினைவூட்டல். தங்கள் கால்நடை விரைவில் குணமடைய யுவர்பார்மின் வாழ்த்துக்கள். வாழ்க பண்ணையாளர்கள்....... வளர்க கால்நடை நலம் ...........நன்றி',
    },
  ],
  Buffalo: [
    {
      time: 360,
      no_of_times: 2,
      message:
        'வணக்கம். பாதிக்கப்பட்ட கால்நடைக்கு மருத்துவ குறிப்பில் கூறியவாறு மருத்துவத்தை செய்வதற்கான நினைவூட்டல். தங்கள் கால்நடை விரைவில் குணமடைய யுவர்பார்மின் வாழ்த்துக்கள். வாழ்க பண்ணையாளர்கள்....... வளர்க கால்நடை நலம் ...........நன்றி',
    },
    {
      time: 1320,
      no_of_times: 1,
      message:
        'வணக்கம். பாதிக்கப்பட்ட கால்நடைக்கு மருத்துவ குறிப்பில் கூறியவாறு மருத்துவத்தை செய்வதற்கான நினைவூட்டல். தங்கள் கால்நடை விரைவில் குணமடைய யுவர்பார்மின் வாழ்த்துக்கள். வாழ்க பண்ணையாளர்கள்....... வளர்க கால்நடை நலம் ...........நன்றி',
    },
  ],
  Goat: [
    {
      time: 360,
      no_of_times: 2,
      message:
        'வணக்கம். பாதிக்கப்பட்ட கால்நடைக்கு மருத்துவ குறிப்பில் கூறியவாறு மருத்துவத்தை செய்வதற்கான நினைவூட்டல். தங்கள் கால்நடை விரைவில் குணமடைய யுவர்பார்மின் வாழ்த்துக்கள். வாழ்க பண்ணையாளர்கள்....... வளர்க கால்நடை நலம் ...........நன்றி',
    },
    {
      time: 1320,
      no_of_times: 1,
      message:
        'வணக்கம். பாதிக்கப்பட்ட கால்நடைக்கு மருத்துவ குறிப்பில் கூறியவாறு மருத்துவத்தை செய்வதற்கான நினைவூட்டல். தங்கள் கால்நடை விரைவில் குணமடைய யுவர்பார்மின் வாழ்த்துக்கள். வாழ்க பண்ணையாளர்கள்....... வளர்க கால்நடை நலம் ...........நன்றி',
    },
  ],
  Sheep: [
    {
      time: 360,
      no_of_times: 2,
      message:
        'வணக்கம். பாதிக்கப்பட்ட கால்நடைக்கு மருத்துவ குறிப்பில் கூறியவாறு மருத்துவத்தை செய்வதற்கான நினைவூட்டல். தங்கள் கால்நடை விரைவில் குணமடைய யுவர்பார்மின் வாழ்த்துக்கள். வாழ்க பண்ணையாளர்கள்....... வளர்க கால்நடை நலம் ...........நன்றி',
    },
    {
      time: 1320,
      no_of_times: 1,
      message:
        'வணக்கம். பாதிக்கப்பட்ட கால்நடைக்கு மருத்துவ குறிப்பில் கூறியவாறு மருத்துவத்தை செய்வதற்கான நினைவூட்டல். தங்கள் கால்நடை விரைவில் குணமடைய யுவர்பார்மின் வாழ்த்துக்கள். வாழ்க பண்ணையாளர்கள்....... வளர்க கால்நடை நலம் ...........நன்றி',
    },
  ],
  Poultry: [
    {
      time: 360,
      no_of_times: 2,
      message:
        'வணக்கம். பாதிக்கப்பட்ட கோழிக்கு மருத்துவ குறிப்பில் கூறியவாறு மருத்துவத்தை செய்வதற்கான நினைவூட்டல். தங்கள் கோழி விரைவில் குணமடைய யுவர்பார்மின் வாழ்த்துக்கள். வாழ்க பண்ணையாளர்கள்....... வளர்க கால்நடை நலம் ...........நன்றி',
    },
    {
      time: 1320,
      no_of_times: 1,
      message:
        'வணக்கம். பாதிக்கப்பட்ட கோழிக்கு மருத்துவ குறிப்பில் கூறியவாறு மருத்துவத்தை செய்வதற்கான நினைவூட்டல். தங்கள் கோழி விரைவில் குணமடைய யுவர்பார்மின் வாழ்த்துக்கள். வாழ்க பண்ணையாளர்கள்....... வளர்க கால்நடை நலம் ...........நன்றி',
    },
  ],
  Pet: [
    {
      time: 360,
      no_of_times: 2,
      message:
        'வணக்கம். பாதிக்கப்பட்ட செல்லப்பிராணிக்கு மருத்துவ குறிப்பில் கூறியவாறு மருத்துவத்தை செய்வதற்கான நினைவூட்டல். தங்கள் செல்லப்பிராணி விரைவில் குணமடைய யுவர்பார்மின் வாழ்த்துக்கள். நன்றி',
    },
    {
      time: 1320,
      no_of_times: 1,
      message:
        'வணக்கம். பாதிக்கப்பட்ட செல்லப்பிராணிக்கு மருத்துவ குறிப்பில் கூறியவாறு மருத்துவத்தை செய்வதற்கான நினைவூட்டல். தங்கள் செல்லப்பிராணி விரைவில் குணமடைய யுவர்பார்மின் வாழ்த்துக்கள். நன்றி',
    },
  ],
};
export const NUM_CALVINGS = [
  { label: 'Heifer', value: '0' },
  { label: '1', value: '1' },
  { label: '2', value: '2' },
  { label: '3', value: '3' },
  { label: '4', value: '4' },
  { label: '5', value: '5' },
  { label: '6', value: '6' },
  { label: '7', value: '7' },
  { label: '8', value: '8' },
  { label: '9', value: '9' },
  { label: '10', value: '10' },
  { label: 'More than 10', value: 'more_than_10' },
];
export const PREGNANCY_STATUS = [
  { label: 'Less than 15 days', value: 1 },
  { label: 'Less than one month', value: 2 },
  { label: 'More than one month', value: 3 },
  { label: 'Pregnant', value: 'pregnant' },
  { label: 'Near term pregnancy', value: 4 },
  { label: 'Gave birth few hours back', value: 5 },
];
export const SEX = [
  { label: 'Female', value: 1 },
  { label: 'Bull', value: 2 },
  { label: 'Bullock', value: 3 },
  { label: 'Male Calf', value: 4 },
  { label: 'Female Calf', value: 5 },
];
export const CATTLE_BREED_TYPES = [
  { label: 'Cross bred Jersey', value: 1 },
  { label: 'Cross Bred HF', value: 2 },
  { label: 'Kangayam', value: 3 },
  { label: 'Umblachery', value: 4 },
  { label: 'Bargur', value: 5 },
  { label: 'Pulikulam', value: 6 },
  { label: 'Native breed', value: 7 },
];
export const BREED_TYPES = [
  { label: 'Desi breed', value: 1 },
  { label: 'Broiler', value: 2 },
  { label: 'Layer', value: 3 },
  { label: 'Backyard ', value: 4 },
];

export const SHEEP_BREED_TYPES = [
  { label: 'Kilakarsal', value: 1 },
  { label: 'Native breed', value: 2 },
  { label: 'Ramnad White', value: 3 },
  { label: 'Madras Red', value: 4 },
  { label: 'Vembu', value: 5 },
  { label: 'Mecheri', value: 6 },
  { label: 'Coimbatore', value: 7 },
  { label: 'Trichy Black', value: 8 },
  { label: 'Nilgiri', value: 9 },
  { label: 'Others', value: 10 },
];

export const FEED_INTAKE = [
  { label: 'No feed intake', value: 1 },
  { label: 'Half feed', value: 2 },
  { label: 'Taking Feed Normal', value: 3 },
  { label: 'Not observed by farmer', value: 4 },
];
export const WATER_INTAKE = [
  { label: 'Normal', value: 1 },
  { label: 'Not Drinking Water', value: 2 },
  { label: 'Below Normal', value: 3 },
  { label: 'Not observed by farmer', value: 4 },
];
export const DUNG = [
  { label: 'Normal consistancy', value: 1 },
  { label: 'Semi solid', value: 2 },
  { label: 'Watery', value: 3 },
  { label: 'Blood in the dung', value: 4 },
  { label: 'Not passing dung', value: 5 },
  { label: 'Less quantity of dung', value: 6 },
  { label: 'Not observed by the farmer', value: 7 },
];
export const URINE = [
  { label: 'Normal', value: 1 },
  { label: 'Little', value: 2 },
  { label: 'Tail raised with frequent urination', value: 3 },
  { label: 'Change in the colour', value: 4 },
  { label: 'Not observed by farmer', value: 5 },
];
export const POSTURE = [
  { label: 'Normal', value: 1 },
  { label: 'Not able to stand', value: 2 },
];
export const STATUS_CASE = [
  { label: 'Completely Recovered from the illness', value: 1 },
  { label: 'Noticed improvement and continuing the treatment', value: 2 },
  { label: 'Discontinued the treatment', value: 3 },
  { label: 'Treatment going on', value: 4 },
  { label: 'Switched over to other treatment', value: 5 },
];

export const IOS = 'ios';
export const DIRECT_CALL = 'Direct Call';
export const NEWUSER = 'New User';
export const EXISTING_USER = 'Existing User';
export const WHATSAPP_BOT = 'WhatsApp Bot';
export const MOBILE_APP_BOT = 'Mobile App Bot';
export const SELECT_ALL = 'All';
export const PROSPECTS = 'Prospects';
export const NEW_CUSTOMERS = 'New Customers';
export const CUSTOMERS = 'Customers';
export const LEADS = 'Leads';
export const CASES = 'Cases';
export const ADD_FOLLOWUP = 'Add Followup'




export const ASSIGNED = 'Assigned';
export const COMPLETED = 'Completed';
export const NEWUSERS = 'New Users';
export const CONSULTATION = 'Consultation';
export const CONSULTATION1 = 'Consultation:';

export const TOTAL_CASES = 'Cases';
export const MOBILE_BOT = 'Mobile Bot';
export const TOTAL_ORDERS = 'Total orders';
export const REVENUE = 'Revenue (₹)';
export const GENERAL_ENQUIRY = 'General Enquiry';
export const DAIRY_FARM_VISIT = 'Dairy Farm Visit';
export const ERROR = 'Something went wrong';
export const TREATMENT_GOING = 'Treatment going on';
export const ERROR_PRODUCTS = 'Error fetching products:';
export const ERROR_CATTLE_TYPES = 'Error fetching Cattle Types:';
export const SELECT_CASE_TYPE = 'Select Case Type';
export const DUPLICATE_MEDICINE = 'Duplicate,This medicine is already selected';
export const WHATSAPP_NUMBER = 'Whatsapp Number';
export const ADD_COMMENTS = 'Add comments';
export const DISEASED_ANIMAL_MILK_PRODUCTION = 'Diseased Animal Milk Production (Litres)';
export const REGULAR_TREATMENT_COST = 'Regular Treatment cost (₹)'
export const SEX_LABEL = 'Sex';
export const FEED_INTAKE_LABEL = 'Feed Intake';
export const WATER_INTAKE_LABEL = 'Water Intake';
export const DUNG_LABEL = 'Dung';
export const URINE_LABEL = 'Urine';
export const POSTURE_LABEL = 'Posture of the animal';
export const NUMBER_OF_CALVING_LABEL = 'Number of Calving';
export const CALVING_HISTORY_LABEL = 'Calving History';
export const NAME = 'Name';
export const PINCODE = 'Pincode';
export const LOCATION = 'Location';
export const STATE = 'Select State';
export const SELECT_CRO = 'Select Cro';


export const GENDER = ['Male', 'Female', 'Others'];
export const AGE = 'Age';
export const DAIRY_INDUSTRY = 'Select Dairy Industries';
export const LAND_SIZE = 'Land Size (in acres)';
export const COW = 'Cow';
export const COW_CALF = 'Cow Calf';
export const COW_HEIFER = 'Cow Heifer';
export const MILCHING_COWS = 'Milching Cows';
export const DRY_COWS = 'Dry Cows';
export const BUFFALO = 'Buffalo';
export const BUFFALO_CALF = 'Buffalo Calf';
export const GOATS = 'Goats';
export const SHEEPS = 'Sheeps';
export const POULTRY = 'Poultry';
export const PETS = 'Pets';
export const CATTLE_TYPE = 'Select cattle type';
export const SOURCE = 'Select Source';
export const DEAL = 'DEAL';
export const YEARS = 'Years';
export const MONTHS = 'Months';
export const WEEKS = 'Weeks';
export const DAYS = 'Days';
export const CSV_HEADERS = {
  DEALS_HEADER:
    'total_deals, open_deals, closed_deals, deal_total_revenue, leads, prospects, customers, total_products, new_customers\n',

  LEADS_HEADER:
    'Total_Leads,Open_Leads,Closed_Leads,Leads_Mobile_Bot,Leads_Whatsapp_Bot,' +
    'Leads_FRT,Total_Conversion_Rate,Total_Prospects,Total_Customers,' +
    'New_Customers_from_Leads,Lead_to_Prospect_Conversion_Rate,' +
    'Prospect_to_Customer_Conversion_Rate,Lead_to_Customer_Conversion_Rate,' +
    'Prospect_to_New_Customer_Conversion_Rate,Lead_to_New_Customer_Conversion_Rate\n',

  LEADS_SOURCE_HEADER:
    'Source,Total_Leads,Open,Closed,Avg_FRT(Min),Lead_to_All_Customers(%),' +
    'Total_Prospects,Lead_to_Prospect(%),Prospect_to_All_Customers(%),' +
    'Total_New_Customers,Lead_to_New_Customer(%),Prospect_to_New_Customer(%),' +
    'Total_Customers,Lead_to_Customer(%),Prospect_to_Customer(%)\n',
  ORDERS_HEADER:
    'In_cart, Total_orders, orders_Revenue, Herb/FeedSup_orders, Herb/FeedSup_Revenue, Feeds_order, Feeds_Revenue, Total_users, New_users, Existing users\n',
  CASES_HEADER:
    'Consult_Assigned, Consult_Completed, Consult_Paid, Consult_Revenue, DT_Assigned, DT_Followup, DT_Paid, DT_Revenue, BT_Assigned, BT_Followup, Total, Direct Call, Regular\n',

};



export const ROLE_PROFESSOR = 'Professor';
export const ROLE_ADMIN = 'Admin';
export const ROLE_SM = 'SM';
export const ROLE_FSO = 'FSO';
export const ROLE_CRM = 'CRM';
export const ROLE_CRO = 'Cro';

export const CUSTOM = "Custom"
export const DATE_TODAY = 'Today';
export const DATE_YESTERDAY = 'Yesterday';
export const DATE_THIS_WEEK = 'This Week';
export const DATE_THIS_MONTH = 'This Month';
export const DATE_CUSTOM = 'Custom';

export const TYPE_FARM_VISITS = 'farmVisits';
export const TYPE_DEALS = 'Deals';
export const TYPE_ACTIVITIES = 'Activities';
export const TYPE_CASE = 'case';
export const TYPE_ORDER = 'order';
export const TYPE_DEAL = 'deal';
export const TOTAL_FOLLOWUPS = "Total Followups";
export const FOLLOWUP_TYPE = "Followup Type";
export const FOLLOWUP_TIME = "Followup Time";
export const MARK_AS_COMPLETE = " Mark As Complete";
export const CREATED_ON = "Created On";


export const LABEL_TOTAL_FARM_VISITS = 'Total Farm Visits';

export const LABEL_NEW_FARM_VISITS = 'New Farmers';
export const LABEL_EXISTING_FARM_VISITS = 'Existing Farmers';
export const LABEL_DOCTOR_CONSULTATIONS = 'Doctor Consultations';
export const LABEL_TOTAL_REVENUE = 'Total Revenue';
export const LABEL_TOTAL_DEALS = 'Total Deals';
export const LABEL_NEW_CUSTOMERS = 'New Customers';
export const LABEL_CUSTOMERS = 'Customers';
export const LABEL_TOTAL_PRODUCTS = 'Total Products';
export const LABEL_FOLLOWUPS = 'Followups';
export const LABEL_TOTAL_FOLLOWUPS = 'Total Followups';
export const LABEL_OVER_DUE = 'Over Due';
export const LABEL_COMPLETED = 'Completed';
export const LABEL_TOTAL = 'Total';
export const LABEL_VET_CAMPS = 'Vet Camps';
export const LABEL_TRAININGS = 'Trainings';
export const LABEL_CLINICAL_TRIALS = 'Clinical Trials';
export const LABEL_CLUSTER_ACTIVITIES = 'Cluster Activities';
export const BTN_LOGOUT = 'logout';
export const BTN_DASHBOARD_REPORT = 'DashboardReport';
export const BTN_CUSTOM = 'custom';
export const WELCOME = 'Welcome';
export const SELECT_STATE = 'Select State';
export const SELECT_SALESPERSON = 'Select Salesperson';
export const FROM_DATE = 'From Date';
export const TO_DATE = 'To Date';
export const CONVERSION_RATE = 'Conversion Rate';
export const NEW_USER = 'New User';
export const ATTENDED = 'Attended:';
export const PENDING = 'Pending:';
export const HMR = 'HMR Followup:';
export const AVG_FRT_MINS = 'Avg FRT (mins):';
export const INBOUND = 'Inbound';
export const OUTBOUND = 'Outbound';
export const NEW_USERS = 'New Users';
export const EXISTING_USERS = 'Existing Users';
export const CONSULTATIONS = 'Consultations';
export const FARM_VISITS = 'Farm Visits';
export const NEW_FARMERS = 'New Farmers';
export const EXISTING_FARMERS = 'Existing Farmers';
export const DOCTOR_CONSULTATIONS = 'Doctor Consultations';
export const TOTAL_REVENUE = 'Total Revenue';
export const DEALS = 'Deals';
export const TOTAL_PRODUCTS = 'Total Products';
export const FOLLOW_UPS = 'Follow Ups';
export const OVER_DUE = 'Over Due';
export const CLUSTER_ACTIVITIES = 'Cluster Activities';
export const VETERINARY_CAMPS = 'Veterinary Camps';
export const FARMERS_TRAININGS = 'Farmers Trainings';
export const CLINICAL_TRIALS = 'Clinical Trials';

export const FILTER_ALL = 'All';
export const FILTER_OPEN = 'Open';
export const FILTER_CLOSED = 'Closed';
export const SOURCE_MOBILE_APP = 'MobileApp';
export const SOURCE_WHATSAPP = 'WhatsApp';
export const SOURCE_DIRECT_CALL = 'Direct Call';
export const OPEN = 'Open';
export const CLOSED = 'Closed';
export const AVG_FRT_MIN = 'Avg FRT (Min)';
export const LEAD_TO_ALL_CUSTOMERS_PERCENT = 'Lead to All Customers (%)';
export const BTN_MONTH = 'month';
export const BTN_WEEK = 'week';
export const BTN_TODAY = 'today';
export const BTN_YESTERDAY = 'yesterday';

export const DATE_FORMAT = 'YYYY-MM-DD';
export const DATE_FORMAT1 = 'DD-MM-YYYY';
export const DATE_AND_TIME = "DD-MM-YYYY HH:mm"
export const NO_LEADS = "No Leads available"
export const MSG_FAILED_INITIAL_DATA = 'Failed to load initial data';
export const MSG_DOWNLOAD_FAILED =
  'Download Failed, please try again later';
export const MSG_PERMISSION_NOT_GRANTED =
  'Permission not granted';

export const FILE_DASHBOARD_DEAL_REPORT =
  'Dashboard_Deal_Report';

export const CSV_DEAL_HEADER =
  'total_deals, open_deals, closed_deals, deal_total_revenue, leads, prospects, customers,total_products,new_customers\n';

export const STATUS_GRANTED = 'granted';
export const FARM_VISIT_CASE_TYPE = 'Farm Visit';

export const ICON_LOGOUT = 'logout';
export const ICON_DATE_RANGE = 'date-range';
export const ICON_DOWNLOAD = 'download';
export const ICON_CHEVRON_UP = 'chevron-up';
export const ICON_CHEVRON_DOWN = 'chevron-down';

export const PLACEHOLDER_FROM_DATE = 'From Date';
export const PLACEHOLDER_TO_DATE = 'To Date';

export const WELCOME_TEXT = 'Welcome';
export const NEVER = 'never';
export const LABEL_SELECTED_ALL_STATES = 'Selected All States';
export const LABEL_SELECTED_ALL_CRO = 'Selected All Cro';
export const LABEL_SELECTED_ALL_FSO = 'Selected All FSO';

// AddFieldForm Constants
export const SELECT_CLUSTER = 'Select Cluster';
export const SELECT_FIELD_ACTIVITY = 'Select Field Activity';
export const SELECT_DISTRICT = 'Select District';
export const SELECT_DAIRY_INDUSTRIES = 'Select Dairy Industries';
export const SELECT_CATTLE_TYPE = 'Select Cattle type';

// Labels
export const VILLAGE_NAME = 'Village Name';
export const ACTIVITY_DATE = 'Activity Date';
export const DOCTOR_NAME = 'Doctor Name';
export const EXPERT_DOCTOR_NAME = 'Expert/Doctor Name';
export const FARMERS_BENEFITED = 'Number of Farmers Benefited';
export const FARMERS_ATTENDED = 'Number of Farmers Attended';
export const ANIMALS_BENEFITED = 'Number of Animals Benefited';
export const ANIMALS_DEWORMED = 'Number of Animals Dewormed';
export const PREGNANCY_DIAGNOSIS = 'Number of Pregnancy diagnosis';
export const ARTIFICIAL_INSEMINATION = 'Number Of Artificial Insemination';
export const DISEASES_TREATED = 'Select Diseases Treated';
export const DISEASES_TREATED_TRIAL = 'Diseases treated';
export const SPECIFY_OTHER_DISEASES = 'Specify Other Diseases';
export const PRODUCT_SAMPLES = 'Product Samples';
export const DAYS_TREATED = 'Number of Days Treated';
export const OUTCOME = 'Outcome of the trial';
export const MILK_PRODUCTION = 'Diseased Animal Milk Production(Litres)';
export const TREATMENT_COST = 'Conventional treatment cost(₹)';
export const TOPIC_COVERED = 'Topic Covered';

export const PHOTOS_VET_CAMP = 'Photos of the Veterinary Camp';
export const PHOTOS_FARMERS_TRAINING = 'Photos of the Farmers Training';
export const PHOTOS_TREATED_ANIMAL = 'Photos of the treated animal';

export const UPLOAD = 'Upload';
export const SUBMIT = 'Submit';
export const SUBMITTING = 'Submitting...';

export const FILL_REQUIRED_FIELDS = 'Please Fill the required Fields';
export const FORM_SUBMITTED = 'Form submitted successfully';
export const CAMERA_CANCELLED = 'Camera operation cancelled';
export const GALLERY_CANCELLED = 'Gallery operation cancelled';
export const MAX_IMAGES = 'Maximum of 5 images allowed';
export const FAILED_SELECT_IMAGES = 'Failed to select images';
export const FAILED_CONVERT_WEBP = 'Failed to convert image to WebP';
export const FAILED_UPLOAD_SERVER = 'Failed to upload image to server';
export const FAILED_UPLOAD_IMAGES = 'Failed to upload images';

export const CAMERA_PERMISSION_TITLE = 'Permission Denied';
export const CAMERA_PERMISSION_MSG = 'Camera access is required.';
export const UPLOAD_PHOTO_TITLE = 'Upload Photo';
export const UPLOAD_PHOTO_MSG = 'Choose an option';
export const CAMERA = 'Camera';
export const GALLERY = 'Gallery';
export const CANCEL = 'Cancel';

export const ACTIVITY_VET_CAMP = 'Veterinary Camp';
export const ACTIVITY_DAIRY_TRAINING = 'Dairy Farmers Training';
export const ACTIVITY_CLINICAL_TRIAL = 'Clinical Trial';

export const UNEXPECTED_DISEASE_STRUCTURE =
  'Unexpected response structure for diseases';

export const VETERINARY_CAMP = {
  label: 'Veterinary Camp',
  value: 'vetCamp',
};

export const DAIRY_FARMERS_TRAININGS = {
  label: 'Dairy Farmers Training',
  value: 'dairyTraining',
};

export const CLINICAL_TRIAL = {
  label: 'Clinical Trial',
  value: 'clinicalTrial',
};
export const LOCAL_FILTERS = ['All', 'Completed', 'Over Due'];
export const FILTER_FOLLOWUPS = 'Filter Followups';
export const CASE_STATUS = 'Case Status Followup';
export const STATUS = 'status';
export const FILTER_STATUS = 'Filter by Status';
export const FILTER_TYPE = 'Filter by Followup Type';
export const NO_FOLLOWUP = 'No follow-ups available';





