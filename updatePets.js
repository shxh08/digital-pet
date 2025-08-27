const Database = require('better-sqlite3');
const ms = require('ms');
const db = new Database('pet.db');

const pets = db.prepare("SELECT * FROM pets").all();

const updateStmt = db.prepare(
  "UPDATE pets SET hunger=?, happiness=? WHERE id=?"
);

pets.forEach(pet => {
  console.log(`🐾 ${pet.name}`);
  console.log(`   Hunger: ${pet.hunger}`);
  console.log(`   Happiness: ${pet.happiness}`);
  console.log(`   Last Fed: ${pet.last_fed ? ms(Date.now() - pet.last_fed, { long: true }) + ' ago' : 'never'}`);
  console.log(`   Last Played: ${pet.last_played ? ms(Date.now() - pet.last_played, { long: true }) + ' ago' : 'never'}`);
  console.log('---');

  let newHunger = pet.hunger;
  let newHappiness = pet.happiness;

  // If it's been more than 1 hour since last fed, increase hunger
  if (pet.last_fed && Date.now() - pet.last_fed > ms('1h')) {
    newHunger = Math.min(pet.hunger + 10, 100);
  }

  // If it's been more than 2 hours since last played, decrease happiness
  if (pet.last_played && Date.now() - pet.last_played > ms('2h')) {
    newHappiness = Math.max(pet.happiness - 10, 0);
  }

  // Only update if something changed
  if (newHunger !== pet.hunger || newHappiness !== pet.happiness) {
    updateStmt.run(newHunger, newHappiness, pet.id);
  }
});
