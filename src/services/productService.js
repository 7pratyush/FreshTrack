export const getProductFromBarcode = async (barcode) => {
  try {
    const response = await fetch(`https://world.openfoodfacts.org/api/v0/product/${barcode}.json`);
    const data = await response.json();

    if (data.status === 1) {
      return {
        name: data.product.product_name || data.product.product_name_en || data.product.generic_name || "Unnamed Product",
        image: data.product.image_url, 
        found: true
      };
    } else {
      console.log("Product not found in Open Food Facts.");
      return { name: "Unknown Product", found: false };
    }
  } catch (error) {
    console.error("Product Lookup Error:", error);
    return { name: "Network Error", found: false };
  }
};