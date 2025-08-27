const Database = require('better-sqlite3');
const db = new Database('pet.db');

const action = process.argv[2]; // e.g. add, feed, play, list, delete, rename
const args = process.argv.slice(3); // remaining arguments

switch (action) {
  case 'add': {
    const petName = args[0]

    const now = Date.now()
    const stmt = db.prepare(
      'INSERT INTO pets (name, hunger, happiness, last_fed, last_played) VALUES (?,?,?,?,?)'
    )
    stmt.run(petName, 0, 100, now, now)

    console.log(`Added ${petName} to the pet list!`)
    break
  }

  case 'feed': {
    const petName = args[0]

    const stmt = db.prepare('SELECT name FROM pets WHERE name=?')
    const pet = stmt.get(petName)

    if (!pet) {
      console.log("Pet doesn't exist")
    } else {
      const setHungerStmt = db.prepare('UPDATE pets SET hunger=0,last_fed=? WHERE name=?')
      setHungerStmt.run(Date.now(), petName)
      console.log('Pet was fed')
    }

    break
  }

  case 'play': {
    const petName = args[0]

    const stmt = db.prepare("SELECT name,happiness FROM pets WHERE name=?")
    const result = stmt.get(petName)

    if (result) {
      const updateStmt = db.prepare("UPDATE pets SET happiness=?,last_played=? WHERE name=?")
      const happinessNew = Math.min(result.happiness + 20, 100)
      updateStmt.run(happinessNew, Date.now(), petName)
      console.log("Pet enjoyed playing")
    }

    break
  }

  case 'list': {
    const stmt = db.prepare('SELECT * FROM pets')
    const result = stmt.all()
    result.forEach((pet) => {
      console.log(`${pet.name} - Hunger: ${pet.hunger}, Happiness: ${pet.happiness}`)
    })
    break
  }

  case 'delete': {
    const petName = args[0]

    const stmt = db.prepare("SELECT name FROM pets WHERE name=?")
    const result = stmt.get(petName)

    if (result) {
      const deleteStmt = db.prepare("DELETE FROM pets WHERE name=?")
      deleteStmt.run(petName)
      console.log("Pet removed")
    } else {
      console.log("Pet not found")
    }
    break
  }

  case 'rename': {
    const oldName = args[0]
    const newName = args[1]

    const stmt = db.prepare("SELECT name FROM pets WHERE name=?")
    const result = stmt.get(oldName)

    if (result) {
      const updateStmt = db.prepare("UPDATE pets SET name=? WHERE name=?")
      updateStmt.run(newName, oldName)
      console.log(`Renamed ${oldName} to ${newName}`)
    } else {
      console.log("Pet not found")
    }
    break
  }

  default:
    console.log("Usage:");
    console.log("  node pet.js add <name>");
    console.log("  node pet.js feed <name>");
    console.log("  node pet.js play <name>");
    console.log("  node pet.js list");
    console.log("  node pet.js delete <name>");
    console.log("  node pet.js rename <oldName> <newName>");
}
