const Database = require('better-sqlite3')
const ms = require('ms')

const db = new Database('pet.db')
const stmt = db.prepare("SELECT * FROM pets")
const pets = stmt.all()

if (pets.length === 0) {
  console.log("No pets found. Add one first!")
  process.exit(0)
}

const updateStmt = db.prepare("UPDATE pets SET hunger = ?, happiness = ? WHERE id = ?")

pets.forEach(pet => {
  // Calculate how long since last actions
  const now = Date.now()
  const hoursSinceFed = pet.last_fed ? (now - pet.last_fed) / (1000 * 60 * 60) : Infinity
  const hoursSincePlayed = pet.last_played ? (now - pet.last_played) / (1000 * 60 * 60) : Infinity

  // Adjust stats if ignored
  let hunger = pet.hunger
  let happiness = pet.happiness

  if (hoursSinceFed > 4) {
    hunger = Math.min(hunger + 10, 100)  // gets hungrier
  }

  if (hoursSincePlayed > 6) {
    happiness = Math.max(happiness - 5, 0) // gets sadder
  }

  // Save updates
  updateStmt.run(hunger, happiness, pet.id)

  // Print stats
  console.log(`🐾 ${pet.name}`)
  console.log(`   Hunger: ${hunger}`)
  console.log(`   Happiness: ${happiness}`)
  console.log(`   Last Fed: ${pet.last_fed ? ms(now - pet.last_fed, { long: true }) + ' ago' : 'never'}`)
  console.log(`   Last Played: ${pet.last_played ? ms(now - pet.last_played, { long: true }) + ' ago' : 'never'}`)
  console.log('---')
})
