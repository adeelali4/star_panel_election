require('dotenv').config();
const { sequelize, Voter, Ward } = require('../models');

// Sample data for generating fake voters
const maleFirstNames = ['Ahmed', 'Ali', 'Hassan', 'Hussain', 'Usman', 'Bilal', 'Imran', 'Faisal', 'Kamran', 'Zahid', 'Saeed', 'Tariq', 'Nadeem', 'Rashid', 'Shahid', 'Khalid', 'Asif', 'Arif', 'Salman', 'Farhan'];
const femaleFirstNames = ['Fatima', 'Ayesha', 'Zainab', 'Maryam', 'Khadija', 'Sana', 'Hina', 'Nadia', 'Rabia', 'Saima', 'Amna', 'Bushra', 'Farah', 'Hira', 'Iqra', 'Javeria', 'Kinza', 'Laiba', 'Maira', 'Nimra'];
const lastNames = ['Khan', 'Ahmed', 'Ali', 'Hussain', 'Shah', 'Malik', 'Iqbal', 'Baig', 'Mirza', 'Qureshi', 'Siddiqui', 'Shaikh', 'Chaudhry', 'Butt', 'Akhtar', 'Aslam', 'Aziz', 'Rafiq', 'Raza', 'Riaz'];
const areas = ['Model Town', 'Gulberg', 'Johar Town', 'DHA', 'Bahria Town', 'Garden Town', 'Faisal Town', 'Cavalry Ground', 'Cantt', 'Shadman', 'Township', 'Iqbal Town', 'Allama Iqbal Town', 'Samanabad', 'Wapda Town'];

// Generate random CNIC (13 digits)
function generateCNIC() {
  let cnic = '3';
  for (let i = 0; i < 12; i++) {
    cnic += Math.floor(Math.random() * 10);
  }
  return cnic;
}

// Generate random serial number
function generateSerialNumber() {
  return Math.floor(100000 + Math.random() * 900000);
}

// Generate random address
function generateAddress(area) {
  const houseNo = Math.floor(1 + Math.random() * 999);
  const street = Math.floor(1 + Math.random() * 50);
  return `House ${houseNo}, Street ${street}, ${area}`;
}

// Generate OM number
function generateOMNumber() {
  return `OM-${Math.floor(10000 + Math.random() * 90000)}`;
}

async function seedVoters() {
  try {
    console.log('Starting voter seeding...');

    // Get all wards
    const wards = await Ward.findAll({
      where: { status: 'active' }
    });

    if (wards.length === 0) {
      console.log('No wards found. Please run initializeProject.js first.');
      process.exit(1);
    }

    console.log(`Found ${wards.length} wards`);

    const voters = [];
    const usedCNICs = new Set();

    // Generate voters for each ward
    for (const ward of wards) {
      console.log(`Generating voters for ${ward.wardName} (${ward.code})...`);
      
      // Determine gender based on ward code (ends with M or F)
      const gender = ward.code.endsWith('M') ? 'Male' : 'Female';
      const firstNames = gender === 'Male' ? maleFirstNames : femaleFirstNames;
      
      // Generate 50-100 voters per ward
      const votersPerWard = Math.floor(50 + Math.random() * 51);
      
      for (let i = 0; i < votersPerWard; i++) {
        // Generate unique CNIC
        let cnic;
        do {
          cnic = generateCNIC();
        } while (usedCNICs.has(cnic));
        usedCNICs.add(cnic);

        const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
        const area = areas[Math.floor(Math.random() * areas.length)];
        
        // 30% chance of being a potential voter
        const isPotentialVoter = Math.random() < 0.3;

        voters.push({
          name: `${firstName} ${lastName}`,
          gender: gender,
          area: area,
          address: generateAddress(area),
          omNumber: generateOMNumber(),
          wardId: ward.id,
          cnic: cnic,
          serialNumber: generateSerialNumber(),
          isPotentialVoter: isPotentialVoter,
          status: 'active'
        });
      }
      
      console.log(`Generated ${votersPerWard} voters for ${ward.wardName}`);
    }

    console.log(`\nInserting ${voters.length} voters into database...`);
    
    // Insert voters in batches to avoid overwhelming the database
    const batchSize = 100;
    for (let i = 0; i < voters.length; i += batchSize) {
      const batch = voters.slice(i, i + batchSize);
      await Voter.bulkCreate(batch);
      console.log(`Inserted batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(voters.length / batchSize)}`);
    }

    console.log('\n========================================');
    console.log('Voter seeding completed successfully!');
    console.log('========================================');
    console.log(`Total voters created: ${voters.length}`);
    console.log(`Potential voters: ${voters.filter(v => v.isPotentialVoter).length}`);
    console.log(`Regular voters: ${voters.filter(v => !v.isPotentialVoter).length}`);
    console.log('========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding voters:', error);
    process.exit(1);
  }
}

// Run seeding
seedVoters();
