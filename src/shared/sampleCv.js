/**
 * Realistic sample CV used for previews and as a starting reference.
 * @type {import('./types').CVData}
 */
export const sampleCv = {
  personal: {
    fullName: 'Suman Adhikari',
    phone: '+977 98XXXXXXXX',
    email: 'suman.adhikari@example.com',
    address: 'Pokhara, Nepal',
    photo: '',
    dob: '1998-04-15',
    nationality: 'Nepali',
    maritalStatus: 'Single',
    passportNo: 'PA1234567',
  },
  summary:
    'Hardworking and reliable worker with 3+ years of experience in hospitality and customer service. Known for punctuality, teamwork, and a positive attitude. Seeking an opportunity abroad to grow professionally and support my family.',
  education: [
    {
      school: 'Tribhuvan University',
      degree: '+2 (Management)',
      year: '2015 - 2017',
      grade: 'Second Division',
    },
    {
      school: 'Shree Janata Secondary School, Kaski',
      degree: 'SEE',
      year: '2015',
      grade: '3.25 GPA',
    },
  ],
  experience: [
    {
      company: 'Hotel Lakeside Retreat',
      role: 'Front Desk Assistant',
      from: 'Mar 2021',
      to: 'Present',
      bullets: [
        'Greeted guests and handled check-in/check-out for 30+ visitors daily.',
        'Managed phone and online reservations with accurate record keeping.',
        'Resolved guest complaints politely and maintained high satisfaction ratings.',
      ],
    },
    {
      company: 'Pokhara Coffee House',
      role: 'Service Staff',
      from: 'Jan 2019',
      to: 'Feb 2021',
      bullets: [
        'Served food and beverages in a busy cafe environment.',
        'Handled cash and digital payments responsibly.',
        'Trained 2 new staff members on service standards.',
      ],
    },
  ],
  skills: [
    'Customer service',
    'Basic computer (MS Word, Excel)',
    'Cash handling',
    'Teamwork',
    'Time management',
  ],
  languages: ['Nepali (Native)', 'English (Conversational)', 'Hindi (Conversational)'],
  certifications: [
    {
      name: 'Barista Training Certificate',
      issuer: 'Nepal Coffee Academy',
      year: '2020',
    },
  ],
  references: [
    {
      name: 'Ramesh Sharma - Manager, Hotel Lakeside Retreat',
      contact: '+977 98XXXXXXXX',
    },
  ],
  templateId: 'classic',
  accentColor: '#1a47ea',
}
