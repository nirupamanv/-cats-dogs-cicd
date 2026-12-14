const express = require("express");
const { MongoClient } = require("mongodb");

const app = express();
const PORT = 3000;
const client = new MongoClient(
  process.env.MONGO_URL || "mongodb://localhost:27017"
);

app.get("/", async (req, res) => {
  try {
    await client.connect();
    const db = client.db("catsdogs");
    const cats = await db.collection("votes").countDocuments({ pet: "cat" });
    const dogs = await db.collection("votes").countDocuments({ pet: "dog" });

    res.send(`
      <h1>Cats vs Dogs Voting</h1>
      <h1>Welcome to Cats vs Dogs Voting</h1>
      <h2>Cats: ${cats} | Dogs: ${dogs}</h2>
      <form method="post" action="/vote/cat">
        <button>Vote Cat</button>
      </form>
      <form method="post" action="/vote/dog">
        <button>Vote Dog</button>
      </form>
    `);
  } catch (error) {
    res.status(503).send("Database unavailable");
  }
});

app.use(express.urlencoded({ extended: true }));

app.post("/vote/:pet", async (req, res) => {
  if (!["cat", "dog"].includes(req.params.pet)) {
    return res.sendStatus(400);
  }

  try {
    await client.connect();
    await client.db("catsdogs").collection("votes")
      .insertOne({ pet: req.params.pet });
    res.redirect("/");
  } catch (error) {
    res.status(503).send("Database unavailable");
  }
});

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));