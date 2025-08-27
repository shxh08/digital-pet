const Database=require('better-sqlite3')

const db=new Database('pet.db')

db.exec(`
    CREATE TABLE IF NOT EXISTS pets(
        id INTEGER PRIMARY KEY,
        name TEXT,
        hunger INTEGER DEFAULT 0,
        happiness INTEGER DEFAULT 100,
        last_fed INTEGER,
        last_played INTEGER
    )
    
    `)

    db.close()