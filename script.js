const express = require("express");
const cors = require("cors");
const neo4j = require("neo4j-driver");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/Images", express.static(path.join(__dirname,"Images")));

const driver = neo4j.driver(
process.env.NEO4J_URI,
neo4j.auth.basic(
process.env.NEO4J_USER,
process.env.NEO4J_PASSWORD
)
);

app.get("/products", async (req,res)=>{

const session = driver.session();

try{

const result = await session.run(`
MATCH (p:Product)
RETURN p
`);

const products = result.records.map(r=>r.get("p").properties);

res.json(products);

}catch(e){
console.log(e);
res.status(500).send("Server error");
}

await session.close();

});


app.get("/related/:name", async (req,res)=>{

const session = driver.session();

try{

const result = await session.run(
`
MATCH (p:Product {name:$name})-[:RELATED]->(r)
RETURN r
`,
{name:req.params.name}
);

const data = result.records.map(r=>r.get("r").properties);

res.json(data);

}catch(e){
console.log(e);
res.status(500).send("Server error");
}

await session.close();

});


const PORT = process.env.PORT || 3000;

app.listen(PORT,()=>{
console.log("server running");
});