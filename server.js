const express = require('express');
const path = require('path');
const fs = require('fs');
const { PrismaClient } = require('@prisma/client');

if (!process.env.DATABASE_URL) {
  const dbPath = process.env.VERCEL === '1'
    ? '/tmp/nayas.db'
    : path.join(__dirname, 'prisma', 'dev.db');
  process.env.DATABASE_URL = `file:${dbPath}`;
}

const prisma = new PrismaClient();

async function seedDatabase() {
  try {
    const count = await prisma.siteStat.count();
    if (count > 0) return;
    await prisma.siteStat.createMany({
      data: [
        { label: 'peopleAffected', value: 5000 },
        { label: 'yearsRunning', value: 5 }
      ]
    });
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
    console.log('Database auto-seeded successfully');
  } catch (e) {
    console.log('Seed skipped (DB may already exist):', e.message);
  }
}

seedDatabase();

const app = express();
const PORT = process.env.PORT || 3000;

const rootDir = __dirname;
const isVercel = process.env.VERCEL === '1';

app.use(express.static(path.join(rootDir, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.set('view engine', 'ejs');
app.set('views', path.join(rootDir, 'views'));

app.get('/', async (req, res) => {
  try {
    const stats = await prisma.siteStat.findMany();
    const projects = await prisma.project.findMany({ orderBy: { year: 'desc' } });
    const statMap = {};
    stats.forEach(s => { statMap[s.label] = s.value; });
    res.render('index', {
      peopleAffected: statMap['peopleAffected'] || 0,
      yearsRunning: statMap['yearsRunning'] || 0,
      projects
    });
  } catch (e) {
    res.render('index', { peopleAffected: 0, yearsRunning: 0, projects: [] });
  }
});

app.get('/gallery', async (req, res) => {
  try {
    const stats = await prisma.siteStat.findMany();
    const galleryItems = await prisma.galleryItem.findMany({ orderBy: { year: 'desc' } });
    const statMap = {};
    stats.forEach(s => { statMap[s.label] = s.value; });
    res.render('gallery', {
      peopleAffected: statMap['peopleAffected'] || 0,
      yearsRunning: statMap['yearsRunning'] || 0,
      galleryItems
    });
  } catch (e) {
    res.render('gallery', { peopleAffected: 0, yearsRunning: 0, galleryItems: [] });
  }
});

app.get('/visioneer', async (req, res) => {
  try {
    const stats = await prisma.siteStat.findMany();
    const statMap = {};
    stats.forEach(s => { statMap[s.label] = s.value; });
    res.render('visioneer', {
      peopleAffected: statMap['peopleAffected'] || 0,
      yearsRunning: statMap['yearsRunning'] || 0
    });
  } catch (e) {
    res.render('visioneer', { peopleAffected: 0, yearsRunning: 0 });
  }
});

app.get('/donate', async (req, res) => {
  try {
    const stats = await prisma.siteStat.findMany();
    const statMap = {};
    stats.forEach(s => { statMap[s.label] = s.value; });
    res.render('donate', {
      peopleAffected: statMap['peopleAffected'] || 0,
      yearsRunning: statMap['yearsRunning'] || 0
    });
  } catch (e) {
    res.render('donate', { peopleAffected: 0, yearsRunning: 0 });
  }
});

app.post('/api/donate', async (req, res) => {
  try {
    const { donorName, amount, method, reference, message } = req.body;
    await prisma.donation.create({
      data: { donorName, amount: parseFloat(amount), method, reference, message }
    });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Nayas Foundation running on http://localhost:${PORT}`);
  });
}

module.exports = app;
