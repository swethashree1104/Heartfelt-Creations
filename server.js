const express = require("express");
const cors = require("cors");
const neo4j = require("neo4j-driver");
const path = require("path");

const app = express();
app.use(cors());

app.use(express.static(__dirname));
app.use("/Images", express.static(path.join(__dirname,"Images")));

const driver = neo4j.driver(
"bolt://localhost:7687",
neo4j.auth.basic("neo4j","Swetha11")
);

app.get("/products", async (req,res)=>{

const session = driver.session();

try{

const result = await session.run(`
MATCH (p:Product)
RETURN p
`);

const products = result.records.map(r=>{
const p = r.get("p").properties;

return {
name:p.name,
price:p.price,
image:p.image
};
});

res.json(products);

}catch(err){
console.log(err);
res.status(500).send("Server error");
}
finally{
await session.close();
}

});

app.get("/related/:name", async (req,res)=>{

const session = driver.session();
const name = req.params.name;

try{

const result = await session.run(`
MATCH (p:Product)
WHERE p.name <> $name
RETURN p
LIMIT 4
`,{name});

const data = result.records.map(r=>{
const p = r.get("p").properties;

return {
name:p.name,
price:p.price,
image:p.image
};
});

res.json(data);

}catch(err){
console.log(err);
res.status(500).send("error");
}
finally{
await session.close();
}

});

app.listen(3000,()=>console.log("Server running"));