// The starting master list, transcribed from your paper template.
// This only matters the very first time the app runs — after that,
// your live list lives in Firestore and this file is never read again.
// Category order here is also the order everything displays in.

export const DEFAULT_CATEGORIES = [
  { name: "Fruits", items: ["Apples", "Bananas", "Oranges", "Berries", "Grapes"] },
  { name: "Produce", items: ["Broccoli", "Carrots", "Cucumbers", "Lettuce", "Salad greens", "Onions", "Peppers", "Potatoes", "Tomatoes"] },
  { name: "Meat & Fish", items: ["Ground beef", "Beef", "Poultry", "Pork", "Bacon", "Sausages", "Fish"] },
  { name: "Deli", items: ["Lunch meat", "Deli cheese", "Salad (potato, slaw)"] },
  { name: "Dairy", items: ["Milk", "Cheese", "Eggs", "Butter", "Yogurt", "Cream cheese", "Sour cream"] },
  { name: "Frozen Food", items: ["Meals", "Pizza", "Burritos", "Vegetables", "Fruit", "Ice cream", "Popsicles"] },
  { name: "Canned Goods", items: ["Beans", "Corn", "Soup", "Fruit", "Diced/chopped tomatoes", "Tomato sauce", "Tuna fish"] },
  { name: "Pasta & Rice", items: ["Spaghetti", "Macaroni", "Lasagna", "Brown rice", "White rice"] },
  { name: "Breads", items: ["Sandwich bread", "Bagels", "Tortillas", "Crusty loaf", "Pita"] },
  { name: "Baking", items: ["Granulated sugar", "Confectioner's sugar", "Flour", "Yeast"] },
  { name: "Breakfast", items: ["Cold cereal", "Oats / oatmeal"] },
  { name: "Spices", items: ["Salt", "Pepper", "Cumin", "Paprika", "Garlic salt", "Taco seasoning"] },
  { name: "Condiments", items: ["Ketchup", "Mustard", "Jam/jelly", "Mayo", "Peanut butter", "Hot sauce"] },
  { name: "Sauces", items: ["BBQ sauce", "Olive oil", "Vinegar", "Salad dressing", "Salsa"] },
  { name: "Vegetarian", items: ["Non-dairy milk", "Tofu", "Veganaise", "Fake meat", "Hummus"] },
  { name: "Snacks", items: ["Pretzels", "Chips", "Crackers", "Candy", "Nuts", "Bars"] },
  { name: "Beverages", items: ["Bubble water", "Coffee", "Tea", "Beer", "Wine"] },
  { name: "Toiletries", items: ["Soap", "Shampoo", "Conditioner", "Deodorant", "Lotion", "Toothpaste", "Toothbrush", "Razors", "Fem. hygiene"] },
  { name: "Pet Items", items: ["Cat food", "Cat litter", "Dog food", "Meds"] },
  { name: "Paper", items: ["Toilet paper", "Paper towels", "Napkins", "Plates", "Foil", "Plastic wrap", "Parchment / waxed paper"] },
  { name: "Household", items: ["Garbage bags", "Dish soap", "Auto dish detergent", "Hand soap", "Cleaner", "Wipes", "Bleach", "Laundry soap", "Compost bags"] },
  { name: "Other", items: [] },
];
