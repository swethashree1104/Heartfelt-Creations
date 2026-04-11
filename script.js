function loadProducts(){

  fetch("http://localhost:3000/products")
    .then(res => res.json())
    .then(data => {

      const container = document.querySelector(".gallery");
      container.innerHTML = "";

      data.forEach(product => {

        container.innerHTML += `
          <div class="product-card" onclick="loadRecommendations('${product.name}')">

            <img src="${product.image}"
                 class="product-image">

            <h3>${product.name}</h3>
            <p>₹${product.price}</p>

            <button onclick="event.stopPropagation(); addToCart('${product.name}', ${product.price}, '${product.image}')">
              Add to Cart
            </button>

          </div>
        `;

      });

    });
}



function loadRecommendations(product){

  fetch(`http://localhost:3000/related/${product}`)
    .then(res => res.json())
    .then(data => {

      let box = document.getElementById("recommendations");
      box.innerHTML = "";

      data.forEach(item => {

        box.innerHTML += `
          <div class="product-card">

            <img src="${item.image}"
                 class="product-image">

            <h3>${item.name}</h3>
            <p>₹${item.price}</p>

          </div>
        `;

      });

    });
}



function addToCart(name, price, image){
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart.push({name, price, image});
  localStorage.setItem("cart", JSON.stringify(cart));
  alert("Added to cart");
}



function searchProducts(){
  let input = document.getElementById("searchBar").value.toLowerCase();
  let items = document.querySelectorAll(".product-card");

  items.forEach(item => {
    item.style.display =
      item.innerText.toLowerCase().includes(input) ? "block" : "none";
  });
}