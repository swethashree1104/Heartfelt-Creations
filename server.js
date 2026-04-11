const express = require("express");
const neo4j = require("neo4j-driver");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());

/* serve static files */
app.use(express.static(__dirname));

/* serve images */
app.use("/Images", express.static(path.join(__dirname, "Images")));

/* neo4j connection */
const driver = neo4j.driver(
  "neo4j+s://neo4j.databases.neo4j.io",
  neo4j.auth.basic("neo4j", "Swetha11")
);

/* default page */
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "product.html"));
});

/* products */
app.get("/products", async (req, res) => {
  const session = driver.session();

  try {
    const result = await session.run(
      "MATCH (p:Product) RETURN p.name AS name, p.image AS image, p.price AS price"
    );

    const data = result.records.map(r => ({
      name: r.get("name"),
      image: "https://heartfelt-backend.onrender.com/" + r.get("image"),
      price: r.get("price").toNumber()
    }));

    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }

  await session.close();
});

/* related */
app.get("/related/:name", async (req, res) => {
  const session = driver.session();

  try {
    const result = await session.run(
      `MATCH (p:Product {name:$name})-[:SIMILAR]->(r)
       RETURN r.name AS name, r.image AS image, r.price AS price`,
      { name: req.params.name }
    );

    const data = result.records.map(r => ({
      name: r.get("name"),
      image: "https://heartfelt-backend.onrender.com/" + r.get("image"),
      price: r.get("price").toNumber()
    }));

    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }

  await session.close();
});

app.listen(3000, () => {
  console.log("Server running http://localhost:3000");
});