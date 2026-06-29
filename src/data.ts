import { Review, DentalService } from "./types";

export const CLINIC_SERVICES: DentalService[] = [
  {
    id: "implants",
    name: "Advanced Dental Implants",
    description: "Permanent, secure, and natural-looking tooth replacements. Specialized state-of-the-art titanium implant placement for restoring beautiful smiles.",
    originalPrice: 25000,
    discountedPrice: 21250, // 15% discount
    duration: "60 mins per stage",
    iconName: "ShieldCheck",
    benefits: ["Restores full chewing power", "Prevents bone loss", "Feels like natural teeth", "Lifetime durability"]
  },
  {
    id: "rct",
    name: "Ethical Root Canal Treatment",
    description: "Highly gentle, smooth, and painless treatment to save infected or decaying teeth. Performed with advanced rotary instruments for precision.",
    originalPrice: 4500,
    discountedPrice: 3825,
    duration: "45 mins",
    iconName: "Sparkles",
    benefits: ["Completely painless procedure", "Eliminates tooth infection", "Saves your natural tooth", "Quick clinical recovery"]
  },
  {
    id: "crowns",
    name: "Premium Zirconia Crowns",
    description: "Ultra-strong, metal-free, and natural-looking dental crowns. Digitally designed using CAD/CAM systems to offer flawless cosmetic results.",
    originalPrice: 8500,
    discountedPrice: 7225,
    duration: "30 mins fitting",
    iconName: "Crown",
    benefits: ["Zero metal content (hypoallergenic)", "Flawless shade matching", "Incredibly tough & wear-resistant", "Perfect aesthetic edge fit"]
  },
  {
    id: "cleaning",
    name: "Painless Ultrasonic Scale & Polish",
    description: "Gentle removal of tartar, plaque, and tough stains using modern ultrasonic scaling technology, followed by deep clinical polishing.",
    originalPrice: 1500,
    discountedPrice: 1275,
    duration: "30 mins",
    iconName: "Activity",
    benefits: ["Reverses early gingivitis", "Freshens breath instantly", "Removes tea/coffee stains", "Painless water-spray technology"]
  },
  {
    id: "exam",
    name: "Full Digital Scan & Consultation",
    description: "Includes high-definition intraoral camera photos and advanced digital X-ray diagnostics to explain the root causes of all dental conditions.",
    originalPrice: 500,
    discountedPrice: 425,
    duration: "20 mins",
    iconName: "Camera",
    benefits: ["Low-radiation instant X-rays", "Live screen dental photos", "Ethical visual explanation", "Transparent treatment planning"]
  },
  {
    id: "kids",
    name: "Gentle Pediatric Dental Care",
    description: "Empathetic, fun, and warm dental care tailored for children. In-clinic child safety features, nursing room, and friendly clinical approach.",
    originalPrice: 1200,
    discountedPrice: 1020,
    duration: "30 mins",
    iconName: "HeartHandshake",
    benefits: ["Child-friendly language", "Nursing room for mothers", "Painless cavity prevention", "Positive dental association"]
  }
];

export const CLINIC_REVIEWS: Review[] = [
  {
    id: "rev1",
    author: "Sunil Dokhale",
    timeAgo: "10 months ago",
    rating: 5,
    text: "Dr. Snehlata ma’am is one of the most caring and skilled dentists I have ever met. She listens patiently, explains every step of the treatment, and makes sure you are completely comfortable. The clinic is clean, well-equipped. My treatment was painless and the results exceeded my expectations. Highly recommend Dr. Snehlata ma’am for anyone looking for expert and gentle dental care.",
    tag: "Patient & Caring"
  },
  {
    id: "rev2",
    author: "Shrikant Vishwase",
    timeAgo: "1 year ago",
    rating: 5,
    text: "I had a wonderful experience with Dr. Snehlata. She is not only highly skilled and knowledgeable but also incredibly gentle and patient, which made me feel completely at ease throughout the treatment. She took the time to explain every step of the procedure and answered all my questions with care. The clinic is clean, well-equipped, and runs very efficiently. I highly recommend Dr. Snehlata to anyone looking for excellent dental care.",
    tag: "Highly Skilled"
  },
  {
    id: "rev3",
    author: "Vikrant Pardeshi",
    timeAgo: "1 year ago",
    rating: 5,
    text: "Very nice dental clinic to get your dental treatment done ethically. I visited Dr Snehalata for my toothache. She properly examined me and explained all the problems. She also took some photos with her special camera and a digital x-ray. She advised a root canal treatment and a strong zirconia crown for my tooth. Treatment was smooth, painless and absolutely fantastic. Thank you doctor. Hats off. 👍🏻👍🏻👍🏻",
    tag: "Ethical & Modern Tech"
  },
  {
    id: "rev4",
    author: "Prajakta Gholap",
    timeAgo: "1 year ago",
    rating: 5,
    text: "Dr. snehlata have a real talent for making dental work comfortable and painless. Dr provided root of cause so we can also take decision for treatment. doctor made me feel so comfortable and relax during my visit. After treatment I feel better for my teeth. recommended for best treatment.",
    tag: "Root-Cause Analysis"
  },
  {
    id: "rev5",
    author: "Atul Pohankar",
    timeAgo: "1 year ago",
    rating: 5,
    text: "I had a fantastic experience at Dr. Snehalata’s dental clinic. The staff was friendly and welcoming, and the dentist was professional and gentle. They took the time to explain everything they were doing and made sure I was comfortable throughout the appointment. The office was modern and clean, and they had all the latest technology. I highly recommend Dr. Snehalata’s dental clinic to anyone looking for a great dentist! 5 stars",
    tag: "Modern & Clean"
  },
  {
    id: "rev6",
    author: "Dipak Injar",
    timeAgo: "11 months ago",
    rating: 5,
    text: "Impressed with the cleanliness and modern equipment at the clinic. Everything was handled professionally, and I felt safe throughout my treatment. The digital X-rays and pain-free cleaning were a game-changer!",
    tag: "Digital Cleaning"
  }
];

export const CLINIC_FACTS = {
  name: "Dr. SNEHALATA'S DENTAL CLINIC AND IMPLANT CENTRE",
  contact: "07709717951",
  address: "Dr. Snehalata's Dental Clinic, Destination Ostia, H1, Alandi - Moshi Rd, Dudulgaon, Moshi, Pimpri-Chinchwad, Maharashtra 412105",
  rating: 5.0,
  ratingCount: 65,
  timings: "10am to 1pm & 5pm to 9.30pm",
  accessibility: [
    "Wheelchair-accessible seating",
    "Wheelchair-accessible restroom & toilet",
    "On-site visual handicap assistance"
  ],
  amenities: [
    "Clean diagnostic restroom",
    "Dedicated Mother & Nursing room",
    "On-site safe vehicle parking"
  ],
  payments: "UPI, Google Pay, PhonePe & NFC mobile card payments"
};
