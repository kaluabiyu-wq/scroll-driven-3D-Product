/**
 * Owner-editable launch content.
 * Replace every placeholder with approved, verified product information before launch.
 * No performance, compatibility, certification, warranty or customer claims are inferred here.
 */
export type LaunchContent = {
  specs: { label: string; value: string; placeholder: boolean }[];
  features: { title: string; description: string }[];
  inTheBox: string[];
  faq: { question: string; answer: string }[];
  testimonials: { quote: string; author: string; placeholder: true }[];
};

const placeholder = 'Add verified information';
const sharedFaq = [
  { question: 'When will this product be available?', answer: 'Availability details will be added by the product team.' },
  { question: 'What is included with the product?', answer: 'Please refer to the confirmed in-the-box list above. Replace this answer with approved package details.' },
  { question: 'What are the warranty and support terms?', answer: 'Add the approved warranty and support information before launch.' },
];

const makeContent = (name: string): LaunchContent => ({
  specs: [
    { label: 'Product', value: name, placeholder: false },
    { label: 'Technical details', value: placeholder, placeholder: true },
    { label: 'Dimensions & weight', value: placeholder, placeholder: true },
    { label: 'Compatibility', value: placeholder, placeholder: true },
  ],
  features: [
    { title: 'Designed with intent', description: 'Replace with a verified description of the product design.' },
    { title: 'Everyday functionality', description: 'Add an owner-approved explanation of the product’s intended use.' },
    { title: 'Materials & finish', description: 'Add confirmed materials and finish information.' },
    { title: 'Technical performance', description: 'Add measured, verified performance details.' },
  ],
  inTheBox: ['Add confirmed package item', 'Add confirmed accessory', 'Add documentation / support item'],
  faq: sharedFaq,
  testimonials: [
    { quote: 'Replace with an approved customer review. Do not publish this placeholder as a real testimonial.', author: 'Placeholder customer', placeholder: true },
    { quote: 'Add a second verified review with permission to publish.', author: 'Placeholder customer', placeholder: true },
  ],
});

export const launchContent: Record<string, LaunchContent> = {
  'halo-h1': makeContent('Headphones'),
  'aero-earbuds': makeContent('Earbuds'),
  'sonora-speaker': makeContent('Speaker'),
  'power-bank': makeContent('Power Bank'),
  'usb-charger': makeContent('USB Charger'),
  'pulse-watch': makeContent('Smartwatch'),
  'usb-drive': makeContent('USB Drive'),
  'usb-cables': makeContent('USB Cables'),
};

export const getLaunchContent = (productId: string) => launchContent[productId] ?? launchContent['halo-h1'];
