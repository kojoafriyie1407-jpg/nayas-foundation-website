// Run: node prisma/seed-vercel.js
// This seeds the production PostgreSQL database via Vercel Postgres
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seed() {
  console.log('Seeding database...');

  const existingStats = await prisma.siteStat.count();
  if (existingStats === 0) {
    await prisma.siteStat.createMany({
      data: [
        { label: 'peopleAffected', value: 5000 },
        { label: 'yearsRunning', value: 5 }
      ]
    });
    console.log('  ✓ Site stats created');
  } else {
    console.log('  - Stats already exist, skipping');
  }

  const existingProjects = await prisma.project.count();
  if (existingProjects === 0) {
    await prisma.project.createMany({
      data: [
        { title: 'Heart Screening Outreach', description: 'Free heart screening for over 800 residents in rural communities across the Greater Accra Region.', year: 2026 },
        { title: 'Cardio Health Education', description: 'Educational workshops in 15 schools teaching over 2,000 students about heart health and prevention.', year: 2025 },
        { title: 'Community Clinic Support', description: 'Provided medical equipment and supplies to 3 local clinics serving underserved populations.', year: 2025 },
        { title: 'Emergency Heart Fund', description: 'Financial assistance for 50 patients who could not afford life-saving heart surgeries.', year: 2024 },
        { title: 'Women\'s Heart Health', description: 'A targeted program addressing heart disease risks specific to women in low-income communities.', year: 2024 },
        { title: 'Rural Telemedicine', description: 'Launched a telemedicine pilot connecting rural patients with cardiologists via mobile phones.', year: 2023 }
      ]
    });
    console.log('  ✓ Projects created');
  } else {
    console.log('  - Projects already exist, skipping');
  }

  const existingGallery = await prisma.galleryItem.count();
  if (existingGallery === 0) {
    await prisma.galleryItem.createMany({
      data: [
        { imageUrl: '/images/gallery/accra-outreach.jpg', location: 'Accra, Ghana', year: 2026, caption: 'Community heart screening at Korle-Bu Teaching Hospital outreach program' },
        { imageUrl: '/images/gallery/kumasi-school.jpg', location: 'Kumasi, Ghana', year: 2025, caption: 'Cardio health awareness workshop at a local school in Ashanti Region' },
        { imageUrl: '/images/gallery/tamale-market.jpg', location: 'Tamale, Ghana', year: 2025, caption: 'Free blood pressure and ECG screenings for market women in Northern Region' },
        { imageUrl: '/images/gallery/cape-coast-seminar.jpg', location: 'Cape Coast, Ghana', year: 2024, caption: 'Heart health education seminar for community health volunteers' },
        { imageUrl: '/images/gallery/takoradi-fishing.jpg', location: 'Takoradi, Ghana', year: 2024, caption: 'Medical outreach and heart screenings to rural fishing communities in Western Region' },
        { imageUrl: '/images/gallery/ho-hospital.jpg', location: 'Ho, Ghana', year: 2023, caption: 'Partnership with Volta Regional Hospital for free cardio check-ups' },
        { imageUrl: '/images/gallery/bolgatanga-clinic.jpg', location: 'Bolgatanga, Ghana', year: 2023, caption: 'Mobile clinic visit to remote communities in Upper East Region' },
        { imageUrl: '/images/gallery/sunyani-talk.jpg', location: 'Sunyani, Ghana', year: 2022, caption: 'Heart disease prevention talk at Bono Regional health fair' }
      ]
    });
    console.log('  ✓ Gallery items created');
  } else {
    console.log('  - Gallery items already exist, skipping');
  }

  console.log('\nDatabase seeded successfully!');
  await prisma.$disconnect();
}

seed().catch(e => { console.error(e); prisma.$disconnect(); process.exit(1); });
